import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { HexaProvider, HexaTagline, useHexaBrand } from '../src/react/index.ts';
import { resolveNativeTheme, HexaNativeProvider, useHexaNativeTheme } from '../src/native/index.tsx';
import { DEFAULT_MANIFEST, DEFAULT_PALETTE, DEFAULT_TAGLINES } from '../src/core/index.ts';

test('HexaTagline renders the primary tagline by default, secondary on request', () => {
  assert.equal(renderToString(<HexaTagline />), `<p>${DEFAULT_TAGLINES.primary}</p>`);
  assert.equal(renderToString(<HexaTagline variant="secondary" />), `<p>${DEFAULT_TAGLINES.secondary}</p>`);
});

test('HexaTagline works without a provider and passes props through once', () => {
  const html = renderToString(<HexaTagline className="hero" id="t" />);
  assert.equal(html, `<p class="hero" id="t">${DEFAULT_TAGLINES.primary}</p>`);
});

test('HexaProvider without `remote` renders the baked-in brand and does nothing else (SSR-identical)', () => {
  const Probe = () => <span>{useHexaBrand().tokens.palette.cyan}</span>;
  assert.equal(
    renderToString(
      <HexaProvider>
        <Probe />
      </HexaProvider>,
    ),
    `<span>${DEFAULT_PALETTE.cyan}</span>`,
  );
});

test('taglines are escaped by React (markup is text)', () => {
  // The manifest layer allows markup-looking text as data; the renderer must escape it.
  const html = renderToString(<p>{'<img src=x onerror=alert(1)>'}</p>);
  assert.ok(!html.includes('<img'));
});

test('react entry source never uses dangerouslySetInnerHTML or storage', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['../src/react/HexaProvider.tsx', '../src/react/HexaTagline.tsx', '../src/native/index.tsx', '../src/core/remote.ts']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.ok(
      !/dangerouslySetInnerHTML|localStorage|sessionStorage|AsyncStorage|document\.cookie|indexedDB|eval\(|new Function/.test(src),
      f,
    );
  }
});

test('native theme resolution is mode-aware and uses semantic roles', () => {
  const light = resolveNativeTheme(DEFAULT_MANIFEST, 'light');
  const dark = resolveNativeTheme(DEFAULT_MANIFEST, 'dark');
  assert.equal(light.colors.bg, DEFAULT_PALETTE.white);
  assert.equal(light.colors.fg, DEFAULT_PALETTE.obsidian);
  assert.equal(dark.colors.bg, DEFAULT_PALETTE.obsidian);
  assert.equal(dark.colors.fg, DEFAULT_PALETTE.white);
  assert.equal(dark.colors.fgMuted, DEFAULT_PALETTE.grey);
});

test('native provider + hook render with defaults and no remote', () => {
  const Probe = () => <>{useHexaNativeTheme('dark').colors.bg}</>;
  assert.equal(
    renderToString(
      <HexaNativeProvider>
        <Probe />
      </HexaNativeProvider>,
    ),
    DEFAULT_PALETTE.obsidian,
  );
});

test('component wrappers emit the .hd-* classes and accessible defaults (SSR)', async () => {
  const { Alert, Badge, Button, ButtonLink, Card, Spinner, TextField } = await import('../src/react/index.ts');
  assert.equal(renderToString(<Button>Go</Button>), '<button type="button" class="hd-btn">Go</button>');
  assert.equal(
    renderToString(
      <Button variant="danger" size="sm" block>
        x
      </Button>,
    ),
    '<button type="button" class="hd-btn hd-btn--danger hd-btn--sm hd-btn--block">x</button>',
  );
  assert.match(renderToString(<ButtonLink href="/a">A</ButtonLink>), /^<a class="hd-btn" href="\/a">A<\/a>$/);
  assert.match(renderToString(<Alert tone="danger">e</Alert>), /role="alert" class="hd-alert hd-alert--danger"/);
  assert.match(renderToString(<Alert tone="success">ok</Alert>), /role="status"/);
  assert.equal(renderToString(<Badge tone="accent">b</Badge>), '<span class="hd-badge hd-badge--accent">b</span>');
  assert.match(renderToString(<Card alt>c</Card>), /class="hd-card hd-card--alt"/);
  assert.match(renderToString(<Spinner label="Loading" />), /role="status"[^>]*><span class="hd-sr-only">Loading<\/span>/);
  const f = renderToString(<TextField label="Email" help="We never share it" error="Required" />);
  assert.match(f, /aria-invalid="true"/);
  assert.match(f, /aria-describedby="[^"]+-help [^"]+-error"/);
  assert.match(f, /<label class="hd-label" for=/);
});

test('native theme exposes foundations in dp', () => {
  const t = resolveNativeTheme(DEFAULT_MANIFEST, 'light');
  assert.equal(t.space['4'], 16);
  assert.equal(t.radius['md'], 4);
  assert.equal(t.fontSize['base'], 16);
  assert.equal(t.duration['base'], 200);
  assert.equal(t.colors.accentFill, DEFAULT_PALETTE.deepBlue);
});

test('HexaLogo renders both artworks, hosted base by default, overridable base, mono fallback on light', async () => {
  const { HexaLogo } = await import('../src/react/index.ts');
  const { BRAND_ORIGIN } = await import('../src/core/index.ts');
  const html = renderToString(<HexaLogo />);
  assert.ok(html.includes(`src="${BRAND_ORIGIN}/v2/logo/horizontal-primary-on-light.png?v=`), 'hosted base + content-hash cache buster');
  assert.match(html, /\?v=[0-9a-f]{12}"/);
  assert.match(html, /hd-logo__img--on-dark/);
  assert.match(html, /data-on="auto"/);
  const self = renderToString(<HexaLogo form="icon" base="/brand/logo" iconSize={512} format="webp" alt="" />);
  assert.ok(self.includes('src="/brand/logo/icon-on-light-512.webp?v='));
  const mono = renderToString(<HexaLogo tone="mono" />);
  assert.ok(mono.includes('horizontal-primary-on-light.png')); // no mono artwork for light surfaces
  assert.ok(mono.includes('horizontal-mono.png'));
});

test('UI primitives emit their .hd-* classes and ARIA wiring (SSR)', async () => {
  const { SectionHead, LinkCard, CardCta, SeeAllLink, Dialog, Tabs, Skeleton, SkeletonText, LoadingStatus, CtaBand, PageHero } =
    await import('../src/react/index.ts');
  assert.equal(
    renderToString(<SectionHead kicker="K" title="T" lead="L" id="h" />),
    '<div class="hd-section-head"><p class="hd-eyebrow">K</p><h2 id="h">T</h2><p class="hd-lead">L</p></div>',
  );
  assert.match(
    renderToString(<SectionHead title="T" align="center" />),
    /^<div class="hd-section-head hd-section-head--center"><h2>T<\/h2><\/div>$/,
  );

  const card = renderToString(
    <LinkCard href="/x" external horizontal className="p-0">
      <CardCta>More</CardCta>
    </LinkCard>,
  );
  assert.match(
    card,
    /^<a target="_blank" rel="noopener noreferrer" class="hd-card hd-card--interactive hd-link-card hd-link-card--horizontal p-0" href="\/x">/,
  );
  assert.match(card, /<span class="hd-card-cta">More<svg width="16" height="16" viewBox="0 0 24 24"[^>]*aria-hidden="true"/);
  // A router's link component can render the link; it receives the anchor props.
  const RouterLink = ({ href, ...p }: import('react').AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a data-router="" href={`/en${href}`} {...p} />
  );
  assert.match(
    renderToString(
      <SeeAllLink as={RouterLink} href="/all">
        All
      </SeeAllLink>,
    ),
    /^<a data-router="" href="\/en\/all" class="hd-link hd-see-all">All<svg/,
  );

  const dialog = renderToString(
    <Dialog open={false} onClose={() => {}} labelledBy="t">
      <h2 id="t">Hi</h2>
    </Dialog>,
  );
  assert.equal(dialog, '<dialog class="hd-dialog" aria-labelledby="t"><h2 id="t">Hi</h2></dialog>');

  const tabs = renderToString(
    <Tabs
      label="Views"
      defaultIndex={1}
      listClassName="extra"
      tabs={[
        { id: 'a', label: 'A', panel: 'pa' },
        { id: 'b', label: 'B', panel: 'pb' },
      ]}
    />,
  );
  assert.match(tabs, /<div role="tablist" aria-label="Views" class="hd-tabs extra">/);
  assert.equal([...tabs.matchAll(/role="tab"/g)].length, 2);
  assert.match(tabs, /role="tab" id="([^"]+)-tab-0" aria-selected="false" aria-controls="\1-panel-0" tabindex="-1"/);
  assert.match(tabs, /role="tab" id="([^"]+)-tab-1" aria-selected="true" aria-controls="\1-panel-1" tabindex="0"/);
  assert.match(tabs, /role="tabpanel" id="[^"]+-panel-0" aria-labelledby="[^"]+-tab-0" hidden="" class="hd-tab-panel">pa/);
  assert.match(tabs, /role="tabpanel" id="[^"]+-panel-1" aria-labelledby="[^"]+-tab-1" class="hd-tab-panel">pb/);

  assert.equal(renderToString(<Skeleton className="h-4" />), '<div aria-hidden="true" class="hd-skeleton h-4"></div>');
  assert.equal(
    renderToString(<SkeletonText lines={2} />),
    '<div aria-hidden="true" class="hd-skeleton-text"><div class="hd-skeleton"></div><div class="hd-skeleton"></div></div>',
  );
  assert.equal(renderToString(<LoadingStatus label="Loading…" />), '<p role="status" class="hd-sr-only">Loading…</p>');

  const band = renderToString(
    <CtaBand id="cta" title="Talk to us" lead="Lead" actions={<a href="/c">Go</a>} decoration={<i data-deco="" />} />,
  );
  assert.equal(
    band,
    '<section aria-labelledby="cta" class="hd-section hd-surface-alt hd-band-cta hd-cta-band"><i data-deco=""></i><div class="hd-container"><h2 id="cta" class="hd-cta-band__title">Talk to us</h2><p class="hd-lead hd-cta-band__lead">Lead</p><div class="hd-cluster hd-cta-band__actions"><a href="/c">Go</a></div></div></section>',
  );

  const hero = renderToString(<PageHero eyebrow="E" title="H" lead="L" chips={['A', 'B']} actions={<a href="/">Go</a>} />);
  assert.match(
    hero,
    /^<section class="hd-surface-alt hd-band hd-section hd-page-hero"><div class="hd-container"><p class="hd-eyebrow">E<\/p><h1 class="hd-page-hero__title">H<\/h1><p class="hd-lead">L<\/p>/,
  );
  assert.match(
    hero,
    /<div class="hd-page-hero__actions"><a href="\/">Go<\/a><\/div><ul class="hd-cluster hd-page-hero__chips"><li class="hd-badge">A<\/li><li class="hd-badge">B<\/li><\/ul>/,
  );
  const split = renderToString(<PageHero title="H" aside={<aside>card</aside>} />);
  assert.match(
    split,
    /<div class="hd-container hd-page-hero__split"><div class="hd-page-hero__copy"><h1>H<\/h1><\/div><aside>card<\/aside><\/div>/,
  );
});

test('Icon: every glyph renders, decorative by default, named when titled, website sizes kept', async () => {
  const { Icon, ICON_NAMES } = await import('../src/react/index.ts');
  assert.equal(ICON_NAMES.length, 16);
  assert.deepEqual([...ICON_NAMES], [...ICON_NAMES].sort());
  for (const name of ICON_NAMES) {
    const svg = renderToString(<Icon name={name} />);
    assert.match(svg, /^<svg width="(14|16|20)" height="\1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"/, name);
    assert.match(svg, /focusable="false" aria-hidden="true"/, name);
    assert.ok(/<(path|circle)/.test(svg), name);
  }
  assert.match(renderToString(<Icon name="chevron-down" />), /width="16"/);
  assert.match(renderToString(<Icon name="external" />), /width="14"/);
  assert.match(renderToString(<Icon name="search" size={24} className="x" />), /width="24" height="24"[^>]*class="x"/);
  const named = renderToString(<Icon name="close" title="Close" />);
  assert.match(named, /role="img" aria-label="Close"/);
  assert.ok(!named.includes('aria-hidden'));
});

test('ThemeToggle, Spinner and the extra fields: SSR output is stable and accessible', async () => {
  const { ThemeToggle, Spinner, TextAreaField, SelectField } = await import('../src/react/index.ts');
  const icon = renderToString(<ThemeToggle appearance="icon" label="Dark mode" />);
  assert.match(icon, /^<button type="button" class="hd-btn hd-btn--ghost hd-btn--icon" aria-pressed="false" aria-label="Dark mode">/);
  assert.match(icon, /<path class="hd-theme-toggle__moon"[^>]*><\/path><g class="hd-theme-toggle__sun">/);
  // Same markup every render (no client-only branch): safe to hydrate.
  assert.equal(icon, renderToString(<ThemeToggle appearance="icon" label="Dark mode" />));
  assert.equal(
    renderToString(<ThemeToggle label="Dark" />),
    '<button type="button" class="hd-btn hd-btn--secondary hd-btn--sm" aria-pressed="false">Dark</button>',
  );
  assert.equal(renderToString(<Spinner />), '<span aria-hidden="true" class="hd-spinner"></span>');
  const ta = renderToString(<TextAreaField label="Message" error="Too short" rows={4} />);
  assert.match(ta, /<textarea id="([^"]+)" class="hd-textarea" aria-invalid="true" aria-describedby="\1-error" rows="4"><\/textarea>/);
  const sel = renderToString(
    <SelectField label="City" placeholder="Select…" help="Nearest office">
      <option value="d">Delhi</option>
    </SelectField>,
  );
  assert.match(
    sel,
    /<select id="([^"]+)" class="hd-select" aria-describedby="\1-help"><option value="">Select…<\/option><option value="d">Delhi<\/option><\/select>/,
  );
  assert.match(sel, /<label class="hd-label" for="[^"]+">City<\/label>/);
});

test('react UI sources stay framework-free: no next/*, next-intl, storage, inline styles or injected HTML', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const dir = new URL('../src/react/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const src = readFileSync(new URL(f, dir), 'utf8');
    assert.ok(!/from ['"](next|next-intl)(\/|['"])/.test(src), `${f}: framework import`);
    assert.ok(
      !/localStorage|sessionStorage|document\.cookie|indexedDB|fetch\(|dangerouslySetInnerHTML/.test(src),
      `${f}: storage/network/HTML`,
    );
    assert.ok(!/\sstyle=\{/.test(src), `${f}: inline style`);
  }
});
