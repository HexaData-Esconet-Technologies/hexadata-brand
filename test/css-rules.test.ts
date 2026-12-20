import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_PALETTE, FORBIDDEN_PAIRS, FOUNDATIONS, SEMANTIC, contrastRatio } from '../src/core/index.ts';

/** Static lint of the hand-written CSS: it may only use brand variables, and every text/background pair it declares must pass in BOTH themes. */
const read = (f: string): string => readFileSync(new URL(`../src/css/${f}`, import.meta.url), 'utf8');
const handwritten = { 'base.css': read('base.css'), 'components.css': read('components.css') };
const tokensCss = read('hexadata.css');

const kebab = (s: string): string => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const roleByCssName = new Map(Object.keys(SEMANTIC.light).map((r) => [`--hd-${kebab(r)}`, r as keyof typeof SEMANTIC.light]));
const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');

test('hand-written CSS contains no raw colours, URLs or imports', () => {
  for (const [name, raw] of Object.entries(handwritten)) {
    const css = strip(raw);
    assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), `${name}: raw hex colour`);
    assert.ok(!/\b(?:hsl|hsla|rgba|oklch|lab|lch)\(/.test(css), `${name}: non-variable colour function`);
    for (const m of css.matchAll(/\brgb\(([^)]*)\)/g))
      assert.match(m[1]!, /^var\(--hd-[a-z-]+-rgb$/, `${name}: rgb() must use a palette -rgb variable (${m[0]})`);
    assert.ok(!/url\(|@import|https?:\/\//.test(css), `${name}: no URLs or @import`);
  }
});

test('every --hd-* variable used by the hand-written CSS is defined by the tokens (or has a local fallback)', () => {
  const all = tokensCss + Object.values(handwritten).join(' ');
  const defined = new Set([...all.matchAll(/(--hd-[a-z0-9-]+)\s*:/g)].map((m) => m[1]!));
  for (const [name, raw] of Object.entries(handwritten)) {
    for (const m of strip(raw).matchAll(/var\((--hd-[a-z0-9-]+)(,)?/g)) {
      if (m[2] === ',') continue; // local override hook with a fallback, e.g. var(--hd-stack-gap, ...)
      assert.ok(defined.has(m[1]!), `${name}: ${m[1]} is not defined in hexadata.css`);
    }
  }
});

test('every background/colour pair declared in one rule meets 4.5:1 in light AND dark', () => {
  let checked = 0;
  for (const [name, raw] of Object.entries(handwritten)) {
    for (const m of strip(raw).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const body = m[2]!;
      const bg = /(?:^|[;\s])background(?:-color)?:\s*var\((--hd-[a-z-]+)\)/.exec(body)?.[1];
      const fg = /(?:^|[;\s])color:\s*var\((--hd-[a-z-]+)\)/.exec(body)?.[1];
      const bgRole = bg ? roleByCssName.get(bg) : undefined;
      const fgRole = fg ? roleByCssName.get(fg) : undefined;
      if (!bgRole || !fgRole) continue;
      for (const mode of ['light', 'dark'] as const) {
        const r = contrastRatio(DEFAULT_PALETTE[SEMANTIC[mode][fgRole]], DEFAULT_PALETTE[SEMANTIC[mode][bgRole]]);
        assert.ok(r >= 4.5, `${name} "${m[1]!.trim()}": ${fg} on ${bg} is ${r.toFixed(2)}:1 in ${mode} mode`);
      }
      checked++;
    }
  }
  assert.ok(checked >= 20, `expected to check many pairs, checked ${checked}`);
});

/** Declarations of the first rule whose selector matches exactly (after whitespace normalisation). */
const ruleBody = (css: string, selector: string): string => {
  const norm = (s: string): string => s.replace(/\s+/g, ' ').trim();
  for (const m of strip(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (norm(m[1]!) === norm(selector)) return m[2]!;
  throw new Error(`rule not found: ${selector}`);
};
const declarations = (body: string): Map<string, string> =>
  new Map([...body.matchAll(/(--?[a-z0-9-]+|[a-z-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
type PaletteKey = keyof typeof DEFAULT_PALETTE;
const paletteByCss = new Map(Object.keys(DEFAULT_PALETTE).map((k) => [`--hd-${kebab(k)}`, k as PaletteKey]));
/** A band's role set as role -> palette key, checking that every -rgb role follows its colour role. */
const roleSet = (body: string): Map<string, PaletteKey> => {
  const d = declarations(body);
  const roles = new Map<string, PaletteKey>();
  for (const [name, value] of d) {
    if (!name.startsWith('--hd-') || name.endsWith('-rgb')) continue;
    const key = paletteByCss.get(/^var\((--hd-[a-z-]+)\)$/.exec(value)?.[1] ?? '');
    assert.ok(key, `${name}: ${value} is not a palette colour`);
    roles.set(name, key);
    assert.equal(d.get(`${name}-rgb`), `var(--hd-${kebab(key)}-rgb)`, `${name}-rgb must follow ${name}`);
  }
  return roles;
};
const ratio = (fg: PaletteKey, bg: PaletteKey): number => contrastRatio(DEFAULT_PALETTE[fg], DEFAULT_PALETTE[bg]);

test('bands: every role pair holds on the deep-blue band (light) and the cerulean call to action (dark)', () => {
  const css = handwritten['components.css'];
  const light = roleSet(ruleBody(css, '.hd-band, .hd-band-cta'));
  const ctaDark = roleSet(ruleBody(css, ":root[data-theme='dark'] .hd-band-cta"));
  assert.equal(light.get('--hd-bg'), 'deepBlue');
  assert.equal(ctaDark.get('--hd-bg'), 'vividCerulean');
  for (const [name, set] of [
    ['light band', light],
    ['dark call to action', ctaDark],
  ] as const) {
    const r = (fg: string, bg: string): number => ratio(set.get(fg)!, set.get(bg)!);
    // Text (4.5:1): body, headings, muted, links, text on the alternate surface (the band itself when combined with
    // .hd-surface-alt, and a panel inside it), button labels at rest and on hover, the tooltip.
    for (const [fg, bg] of [
      ['--hd-fg', '--hd-bg'],
      ['--hd-fg-strong', '--hd-bg'],
      ['--hd-fg-muted', '--hd-bg'],
      ['--hd-accent', '--hd-bg'],
      ['--hd-fg-on-alt', '--hd-bg'],
      ['--hd-fg-on-alt', '--hd-bg-alt'],
      ['--hd-fg', '--hd-bg-alt'],
      ['--hd-on-accent-fill', '--hd-accent-fill'],
      ['--hd-bg', '--hd-fg'],
    ] as const)
      assert.ok(r(fg, bg) >= 4.5, `${name}: ${fg} on ${bg} is ${r(fg, bg).toFixed(2)}:1`);
    // The primary button's hover text: white on the light band's midnight, obsidian on the dark call to action's white.
    const hoverText: PaletteKey = name === 'dark call to action' ? 'obsidian' : 'white';
    assert.ok(ratio(hoverText, set.get('--hd-accent-fill-hover')!) >= 4.5, `${name}: ${hoverText} on the hover fill`);
    // Non-text (3:1): hairlines, card edges, the focus ring and the selected-tab indicator, on the band and on a panel.
    for (const [fg, bg] of [
      ['--hd-border-subtle', '--hd-bg'],
      ['--hd-border-strong', '--hd-bg'],
      ['--hd-border-strong', '--hd-bg-alt'],
      ['--hd-indicator', '--hd-bg'],
      ['--hd-accent-fill', '--hd-bg'],
    ] as const)
      assert.ok(r(fg, bg) >= 3, `${name}: ${fg} on ${bg} is ${r(fg, bg).toFixed(2)}:1`);
    // The forbidden pairs of the brand stay forbidden on a band.
    for (const fg of ['--hd-fg', '--hd-fg-muted', '--hd-accent', '--hd-fg-on-alt'])
      assert.ok(
        !FORBIDDEN_PAIRS.some((p) => p.min === 4.5 && p.fg === set.get(fg) && p.bg === set.get('--hd-bg')),
        `${name}: ${fg} is a forbidden text pair`,
      );
  }
  // The automatic (prefers-color-scheme) and the forced (data-theme) dark rules are the same.
  const bands = strip(css.split('/* ---------- Bands')[1] ?? '');
  const media = /@media \(prefers-color-scheme: dark\) \{([\s\S]*?)\n {2}\}\r?\n/.exec(bands)?.[1];
  assert.ok(media, 'the bands need a prefers-color-scheme: dark block');
  assert.deepEqual(roleSet(ruleBody(media, ":root:not([data-theme='light']) .hd-band-cta")), ctaDark);
  // In dark, .hd-band changes nothing: every role it sets in light is inherited from the page, and it paints the alternate surface.
  for (const sel of [":root[data-theme='dark'] .hd-band", ":root:not([data-theme='light']) .hd-band"]) {
    const d = declarations(ruleBody(sel.startsWith(':root:not') ? media : css, sel));
    for (const role of light.keys()) {
      assert.equal(d.get(role), 'inherit', `${sel}: ${role}`);
      assert.equal(d.get(`${role}-rgb`), 'inherit', `${sel}: ${role}-rgb`);
    }
    assert.equal(d.get('background-color'), 'var(--hd-bg-alt)');
    assert.equal(d.get('color'), 'var(--hd-fg-on-alt)');
  }
});

test('plate and table scroll cue: brand roles only, hard edges', () => {
  const css = handwritten['components.css'];
  const plate = declarations(ruleBody(css, '.hd-plate'));
  assert.equal(plate.get('background-color'), 'var(--hd-white)');
  assert.equal(plate.get('border'), '1px solid var(--hd-border-subtle)');
  assert.equal(plate.get('border-radius'), 'var(--hd-radius-md)');
  assert.equal(plate.get('box-shadow'), 'inset 0 0 0 4px var(--hd-white)');
  assert.match(strip(css), /\.hd-table-scroll \{\s*overflow-x: auto;/);
  assert.match(strip(css), /@supports \(animation-timeline: scroll\(self inline\)\)/);
});

test('Devanagari: medium headings, no tracking or case transform, keyed on the language (never a blanket !important)', () => {
  const all = strip(Object.values(handwritten).join('\n'));
  const heading = declarations(ruleBody(handwritten['base.css'], ':is(h1, h2, h3, h4, h5, h6):is(:lang(hi), :lang(mr))'));
  assert.equal(heading.get('font-weight'), 'var(--hd-font-weight-medium)');
  const tracked = declarations(
    ruleBody(handwritten['components.css'], '.hd-eyebrow:is(:lang(hi), :lang(mr)), .hd-badge:is(:lang(hi), :lang(mr))'),
  );
  assert.equal(tracked.get('letter-spacing'), 'normal');
  assert.equal(tracked.get('text-transform'), 'none');
  assert.ok(!/!important/.test(all), 'no !important in the hand-written CSS');
  // Every component that tracks or upper-cases its text is covered by the Devanagari rule.
  for (const m of all.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (/letter-spacing: 0|text-transform: uppercase/.test(m[2]!))
      for (const cls of m[1]!.match(/\.hd-[a-z0-9-]+/g) ?? [])
        assert.match(all, new RegExp(`\\${cls}:is\\(:lang\\(hi\\), :lang\\(mr\\)\\)`), `${cls} needs a Devanagari rule`);
});

test('foundations: spacing matches the Tailwind 0.25rem base; durations are valid <time> values; reduced motion is honoured', () => {
  assert.equal(FOUNDATIONS.space['4'], '1rem');
  assert.equal(FOUNDATIONS.space['0'], '0');
  for (const v of Object.values(FOUNDATIONS.duration)) assert.match(v, /^\d+ms$/);
  assert.match(tokensCss, /prefers-reduced-motion: reduce[\s\S]*--hd-duration-base: 0ms/);
  assert.ok(Object.keys(FOUNDATIONS.shadow).length >= 3);
});

test('every .hd-* class the React components emit is defined by the brand CSS', () => {
  const react = ['components.tsx', 'ui.tsx', 'icons.tsx', 'HexaLogo.tsx']
    .map((f) => readFileSync(new URL(`../src/react/${f}`, import.meta.url), 'utf8'))
    .join('\n');
  const used = new Set<string>();
  for (const m of react.matchAll(/['"`]([^'"`]*\bhd-[a-z0-9_-]+[^'"`]*)['"`]/g))
    for (const c of m[1]!.matchAll(/\b(hd-[a-z0-9_-]+)(\$\{)?/g)) if (!c[2]) used.add(c[1]!); // skips template stems such as hd-logo--${size}
  const css = Object.values(handwritten).join('\n');
  // Defined by the website-surfaces work (docs/WEBSITE-SURFACES-PROPOSAL.md) that lands in the same release.
  const surfaces = new Set(['hd-band', 'hd-band-cta']);
  const missing = [...used].filter((c) => !new RegExp(`\\.${c}(?![a-z0-9_-])`).test(css) && !surfaces.has(c));
  assert.deepEqual(missing, []);
  assert.ok(used.has('hd-link-card') && used.has('hd-page-hero__split') && used.has('hd-theme-toggle__sun'));
});

test('UI primitives: motion stops under reduced motion and the pull shadow uses the brand midnight only', () => {
  const css = strip(handwritten['components.css']);
  const reduced = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n {2}\}/g)].map((m) => m[1]).join('\n');
  assert.match(reduced, /\.hd-link-card \{\s*transition: none;/);
  assert.match(reduced, /\.hd-link-card:is\(:hover, :focus-visible\) \{\s*transform: none;/);
  assert.match(css, /\.hd-link-card:is\(:hover, :focus-visible\) \{[^}]*box-shadow: 0 4px 5px rgb\(var\(--hd-midnight-rgb\) \/ 0\.11\)/);
  assert.match(css, /\.hd-theme-toggle__sun \{\s*display: none;/);
});
