import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PALETTE, FORBIDDEN_PAIRS, contrastRatio } from '../src/core/index.ts';
import {
  RACK,
  dimension,
  faceplate,
  holeField,
  leader,
  paint,
  panelHeight,
  rackStack,
  readout,
  scaleEdge,
  unitFor,
} from '../src/graphics/index.ts';

/** The graphic elements stay true to scale, inside the palette, and reproducible. */
const modes = ['light', 'dark'] as const;
const palette = new Set<string>(Object.values(DEFAULT_PALETTE));

const everything = (mode: (typeof modes)[number]): string[] => {
  const p = paint(mode);
  return [
    scaleEdge({ height: 540, unit: 54, paint: p, numbers: true }),
    faceplate({ width: 700, units: 1, paint: p }),
    faceplate({ width: 700, units: 2, paint: p }),
    faceplate({ width: 700, units: 4, paint: p }),
    rackStack({ width: 540, units: [4, 1, 2, 1], paint: p }),
    holeField({ width: 1080, height: 1350, mode, clear: [48, 40, 380, 170] }),
    dimension({ from: [0, 0], to: [200, 0], label: '19 in', paint: p }),
    leader({ at: [0, 0], elbow: [40, 40], run: 100, label: 'Drive bay', paint: p }),
    readout({ width: 700, rows: [['Test', '100% burn-in and stress']], paint: p }),
  ];
};

test('rack constants follow EIA-310: holes symmetric in a unit, 19 inch panel', () => {
  const [a, b, c] = RACK.holeOffsets;
  assert.ok(Math.abs(a + c - RACK.unit) < 1e-9);
  assert.ok(Math.abs(b - RACK.unit / 2) < 1e-9);
  assert.ok(Math.abs(RACK.panelWidth - 19 * 25.4) < 1e-9);
});

test('only palette colours, and no gradient, opacity, image, link, script or inline style', () => {
  for (const mode of modes)
    for (const out of everything(mode)) {
      for (const [hex] of out.matchAll(/#[0-9a-fA-F]{6}\b/g)) assert.ok(palette.has(hex), `${hex} is not a brand colour`);
      assert.doesNotMatch(out, /gradient|opacity|<image|href=|<script|style=|NaN|undefined/i);
    }
});

test('the same input always gives the same output', () => {
  for (const mode of modes) assert.deepEqual(everything(mode), everything(mode));
});

test('panels sit on whole rack units, so the scale edge beside them reads true', () => {
  const width = 540;
  const out = rackStack({ width, units: [4, 1, 2, 1], paint: paint('dark') });
  const tops = [...out.matchAll(/translate\(0 ([\d.]+)\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(
    tops,
    [0, 4, 5, 7].map((u) => Math.round(u * unitFor(width) * 100) / 100),
  );
  assert.ok(Math.abs(panelHeight(RACK.panelWidth, 2) - (2 * RACK.unit - RACK.clearance)) < 1e-9);
});

test('no panel draws a fan: fan walls sit behind the drive cage', () => {
  assert.doesNotMatch(faceplate({ width: 700, units: 4, paint: paint('dark') }), /<path/);
});

test('text never uses a forbidden pair on its ground', () => {
  for (const mode of modes) {
    const p = paint(mode);
    for (const colour of [p.line, p.label, p.accent]) assert.ok(contrastRatio(colour, p.ground) >= 4.5, `${colour} on ${p.ground}`);
    for (const out of everything(mode))
      for (const [, fill] of out.matchAll(/<text [^>]*fill="(#[0-9a-fA-F]{6})"/g))
        assert.ok(
          !FORBIDDEN_PAIRS.some((pair) => DEFAULT_PALETTE[pair.fg] === fill && DEFAULT_PALETTE[pair.bg] === p.ground),
          `${fill} text on ${p.ground}`,
        );
  }
});

test('the hole field stays quiet enough for text, with the clear space left plain', () => {
  const dark = paint('dark');
  assert.equal(dark.field, DEFAULT_PALETTE.midnight);
  assert.ok(contrastRatio(dark.field, dark.ground) < 1.2);
  assert.ok(contrastRatio(dark.line, dark.field) >= 7);
  assert.ok(contrastRatio(paint('light').line, paint('light').field) >= 7);
  assert.match(holeField({ width: 100, height: 100, mode: 'dark', clear: [1, 2, 3, 4] }), /<rect x="1" y="2" width="3" height="4"/);
});

test('labels are escaped and impossible inputs are refused', () => {
  const p = paint('light');
  assert.match(readout({ width: 700, rows: [['A', '<b> & "c"']], paint: p }), /&lt;b&gt; &amp; &quot;c&quot;/);
  assert.throws(() => readout({ width: 100, rows: [['Test', 'far too long for this']], paint: p }), RangeError);
  assert.throws(() => dimension({ from: [0, 0], to: [5, 5], label: 'x', paint: p }), RangeError);
  assert.throws(() => rackStack({ width: 500, units: [], paint: p }), RangeError);
  assert.throws(() => scaleEdge({ height: 100, unit: 0, paint: p }), RangeError);
});
