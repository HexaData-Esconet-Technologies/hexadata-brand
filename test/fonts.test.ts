import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
// @ts-expect-error plain .mjs helper without declarations
import * as fontsLib from '../scripts/lib/fonts.mjs';
import { FONTS } from '../src/core/index.ts';

const { BRAND_FONTS, SCRIPT_FONTS, SUBSETS, computeOverrides, fallbackFaceCss, fontFaceCss, scriptFacesCss, shapeError } = fontsLib;

test('brand font list agrees with tokens (family names and 400-700 range)', () => {
  const byKey = Object.fromEntries((BRAND_FONTS as { key: string; family: string; weights: string }[]).map((f) => [f.key, f]));
  for (const k of ['display', 'body', 'mono'] as const) {
    assert.equal(byKey[k]!.family, FONTS[k].family);
    assert.equal(byKey[k]!.weights, '400 700');
  }
});

test('@font-face is same-origin, swap, woff2, and carries a unicode-range', () => {
  const css: string = fontFaceCss({
    family: 'Space Grotesk',
    weights: '400 700',
    file: 'space-grotesk-latin-wght-normal.woff2',
    subset: 'latin',
  });
  assert.match(css, /font-display: swap;/);
  assert.match(css, /src: url\("\.\/fonts\/space-grotesk-latin-wght-normal\.woff2"\) format\("woff2"\);/);
  assert.ok(css.includes(`unicode-range: ${SUBSETS.latin};`));
  assert.ok(!/https?:\/\//.test(css));
});

test('script fonts: Noto Sans Devanagari covers Devanagari only, is scaled 110% and joins every brand family', () => {
  const fonts = SCRIPT_FONTS as { family: string; slug: string; weights: string; subsets: string[]; sizeAdjust: string }[];
  const noto = fonts.find((f) => f.family === 'Noto Sans Devanagari');
  assert.ok(noto);
  assert.deepEqual(noto.subsets, ['devanagari']);
  const css: string = fontFaceCss({
    family: noto.family,
    weights: noto.weights,
    file: `${noto.slug}-devanagari-wght-normal.woff2`,
    subset: 'devanagari',
    sizeAdjust: noto.sizeAdjust,
  });
  assert.match(css, /size-adjust: 110%;/);
  assert.ok(css.includes(`unicode-range: ${SUBSETS.devanagari};`));
  assert.match(SUBSETS.devanagari, /^U\+0900-097F,/);
  assert.ok(!/U\+00[0-7]/.test(SUBSETS.devanagari), 'never claims basic Latin');
  assert.ok(!/size-adjust/.test(fontFaceCss({ family: 'Inter Tight', weights: '400 700', file: 'x.woff2', subset: 'latin' })));
  // Devanagari reaches every brand stack: the same file is joined to each brand family for the Devanagari range only,
  // with the descriptors of the brand faces, and once under its own name (the body stack names it for non-web use).
  const all: string = scriptFacesCss(noto, `${noto.slug}-devanagari-wght-normal.woff2`, 'devanagari');
  const families = [...all.matchAll(/font-family: "([^"]+)";/g)].map((m) => m[1]);
  assert.deepEqual(families, ['Noto Sans Devanagari', ...Object.values(FONTS).map((f) => f.family)]);
  assert.equal((all.match(/unicode-range: U\+0900-097F,/g) ?? []).length, 4);
  assert.equal((all.match(/font-weight: 400 700;/g) ?? []).length, 4);
  assert.ok(existsSync(new URL(`../brand/fonts/licenses/${noto.slug}-OFL.txt`, import.meta.url)), 'the OFL text ships with the font');
});

test('Capsize override maths (hand-computed example)', () => {
  // font: 1000 upm, avg width 600, ascent 900, descent -300, gap 0. fallback: 2048 upm, avg width 1000.
  const o = computeOverrides(
    { unitsPerEm: 1000, xWidthAvg: 600, ascent: 900, descent: -300, lineGap: 0 },
    { unitsPerEm: 2048, xWidthAvg: 1000 },
  );
  const sizeAdjust = 0.6 / (1000 / 2048); // 1.2288
  assert.ok(Math.abs(o.sizeAdjust - sizeAdjust) < 1e-9);
  assert.ok(Math.abs(o.ascent - 900 / (1000 * sizeAdjust)) < 1e-9);
  assert.ok(Math.abs(o.descent - 300 / (1000 * sizeAdjust)) < 1e-9);
  assert.equal(o.lineGap, 0);
});

test('identical metrics give a no-op adjustment', () => {
  const m = { unitsPerEm: 1000, xWidthAvg: 500, ascent: 800, descent: -200, lineGap: 0, xHeight: 500, capHeight: 700 };
  const o = computeOverrides(m, m);
  assert.equal(o.sizeAdjust, 1);
  assert.equal(shapeError(m, m), 0);
});

test('fallback face uses only local() sources (never a URL) and named "<Family> Fallback"', () => {
  const css: string = fallbackFaceCss({
    family: 'Inter Tight',
    locals: ['Arial', 'Liberation Sans'],
    overrides: { sizeAdjust: 1.0123, ascent: 0.9, descent: 0.2, lineGap: 0 },
  });
  assert.match(css, /font-family: "Inter Tight Fallback";/);
  assert.match(css, /src: local\("Arial"\), local\("Liberation Sans"\);/);
  assert.match(css, /size-adjust: 101\.23%;/);
  assert.ok(!/url\(/.test(css));
});
