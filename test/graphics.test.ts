import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PALETTE, FORBIDDEN_PAIRS, FOUNDATIONS, contrastRatio } from '../src/core/index.ts';
import {
  MOTION,
  MOTION_CSS,
  RACK,
  UNIT_PX,
  animated,
  blockDiagram,
  dimension,
  faceplate,
  holeField,
  leader,
  paint,
  panelHeight,
  rackStack,
  rackWall,
  readout,
  scaleEdge,
  spanLabel,
  unitFor,
  unitMarks,
  unitRange,
  unitSpans,
} from '../src/graphics/index.ts';

const diagram = {
  width: 900,
  height: 340,
  nodes: [
    { id: 'cpu', x: 320, y: 0, width: 260, height: 70, label: 'Processor' },
    { id: 'sw', x: 320, y: 120, width: 260, height: 70, label: 'PCIe switch', accent: true },
    ...[0, 1, 2, 3].map((i) => ({ id: `gpu${i}`, x: i * 246, y: 250, width: 160, height: 80, label: 'GPU' })),
  ],
  links: [{ from: 'cpu', to: 'sw', kind: 'shared' as const }, ...[0, 1, 2, 3].map((i) => ({ from: 'sw', to: `gpu${i}` }))],
};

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
    unitMarks({ width: 1080, height: 1350, mode }),
    rackWall({ width: 1080, height: 1080 }),
    blockDiagram({ ...diagram, paint: p }),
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
  assert.match(
    holeField({ width: 100, height: 100, mode: 'dark', clear: [1, 2, 3, 4] }),
    /M1 2h3v4h-3Z" fill="url\(#hd-holes-dark-54\)" fill-rule="evenodd"/,
  );
});

test('labels are escaped and impossible inputs are refused', () => {
  const p = paint('light');
  assert.match(readout({ width: 700, rows: [['A', '<b> & "c"']], paint: p }), /&lt;b&gt; &amp; &quot;c&quot;/);
  assert.throws(() => readout({ width: 100, rows: [['Test', 'far too long for this']], paint: p }), RangeError);
  assert.throws(() => dimension({ from: [0, 0], to: [5, 5], label: 'x', paint: p }), RangeError);
  assert.throws(() => rackStack({ width: 500, units: [], paint: p }), RangeError);
  assert.throws(() => scaleEdge({ height: 100, unit: 0, paint: p }), RangeError);
});

test('unit marks and the rack wall stay quiet enough for text', () => {
  for (const mode of modes) assert.ok(contrastRatio(paint(mode).line, paint(mode).field) >= 7);
  const wall = rackWall({ width: 800, height: 600 });
  const used = new Set([...wall.matchAll(/#[0-9a-fA-F]{6}\b/g)].map(([hex]) => hex));
  assert.deepEqual([...used].sort(), [DEFAULT_PALETTE.midnight, DEFAULT_PALETTE.obsidian].sort());
  assert.match(unitMarks({ width: 100, height: 100, mode: 'light', clear: [1, 2, 3, 4] }), /M1 2h3v4h-3Z"/);
});

test('diagram links are point to point: separate ports, and separate turns on the same side', () => {
  const out = blockDiagram({ ...diagram, paint: paint('dark') });
  const paths = [...out.matchAll(/M([\d.]+) ([\d.]+)V([\d.]+)H([\d.]+)V/g)].map((m) => m.slice(1).map(Number));
  const fromSwitch = paths.filter(([, bottom]) => bottom === 190);
  assert.equal(fromSwitch.length, 4);
  assert.equal(new Set(fromSwitch.map(([port]) => port)).size, 4);
  const left = fromSwitch.filter(([port, , , end]) => (end ?? 0) < (port ?? 0));
  assert.equal(new Set(left.map(([, , turn]) => turn)).size, left.length);
  assert.match(out, /stroke-width="16"/);
});

test('diagrams refuse a second feed, an upward link, an unknown box and a label that does not fit', () => {
  const p = paint('light');
  const draw = (change: Partial<typeof diagram>) => () => blockDiagram({ ...diagram, ...change, paint: p });
  assert.throws(draw({ links: [...diagram.links, { from: 'cpu', to: 'gpu0' }] }), /already has a link/);
  assert.throws(draw({ links: [{ from: 'sw', to: 'cpu' }] }), /must sit below/);
  assert.throws(draw({ links: [{ from: 'cpu', to: 'nic' }] }), /no node/);
  assert.throws(draw({ nodes: diagram.nodes.map((node) => ({ ...node, width: 40 })) }), /does not fit/);
});

test('motion is opt-in: the still drawing carries no animation hooks', () => {
  for (const mode of modes) for (const out of everything(mode)) assert.doesNotMatch(out, /hd-gfx-|<style|class=/);
});

test('rack seating: the bottom panel goes in first and lights follow their own panel', () => {
  const out = rackStack({ width: 540, units: [4, 1, 2], paint: paint('dark'), motion: true, lit: true });
  assert.deepEqual(
    [...out.matchAll(/hd-gfx-seat hd-gfx-d(\d+)/g)].map((m) => Number(m[1])),
    [2, 1, 0],
  );
  assert.match(out, /class="hd-gfx-light"/);
});

test('draw-on: diagram links draw level by level', () => {
  const out = blockDiagram({ ...diagram, paint: paint('light'), motion: true });
  const drawnSteps = [...out.matchAll(/hd-gfx-step(\d)/g)].map((m) => Number(m[1]));
  assert.deepEqual(drawnSteps, [0, 1, 1, 1, 1]);
  assert.match(dimension({ from: [0, 0], to: [10, 0], label: 'x', paint: paint('light'), motion: true }), /pathLength="1"/);
});

test('every motion plays once, ends within 5 seconds and stands still under reduced motion', () => {
  assert.doesNotMatch(MOTION_CSS, /infinite|iteration/);
  assert.ok(MOTION_CSS.startsWith('@media screen and (prefers-reduced-motion:no-preference){'));
  const longestSeat = (MOTION.maxDelays - 1) * MOTION.stagger + MOTION.seat + Number.parseInt(FOUNDATIONS.duration.slow, 10);
  const longestDraw = MOTION.maxSteps * MOTION.draw;
  assert.ok(longestSeat <= 5000 && longestDraw <= 5000, `${longestSeat} ms, ${longestDraw} ms`);
  assert.match(animated(faceplate({ width: 100, units: 1, paint: paint('dark') })), /^<svg [^>]*><style>/);
  assert.throws(() => animated('<g/>'), RangeError);
});

test('rack constants the website needs: rail width, hole span, and millimetres through panelHeight', () => {
  assert.ok(Math.abs(RACK.railWidth - (RACK.panelWidth - RACK.openingWidth) / 2) < 1e-9);
  assert.ok(Math.abs(RACK.holeSpan - 18.312 * 25.4) < 0.05);
  assert.ok(Math.abs(panelHeight(RACK.panelWidth, 5) - (5 * RACK.unit - RACK.clearance)) < 1e-9);
  assert.ok(Math.abs(unitFor(RACK.panelWidth) - RACK.unit) < 1e-9);
  assert.throws(() => panelHeight(100, 1.5), RangeError);
});

test('units are numbered from the bottom: the last panel listed sits in U1', () => {
  assert.deepEqual(unitSpans([4, 1, 2, 1]), [
    { bottom: 5, top: 8 },
    { bottom: 4, top: 4 },
    { bottom: 2, top: 3 },
    { bottom: 1, top: 1 },
  ]);
  assert.deepEqual(unitSpans([4, 1, 2, 1]).map(unitRange), ['U5–U8', 'U4', 'U2–U3', 'U1']);
  assert.throws(() => unitSpans([0]), RangeError);
  assert.throws(() => unitRange({ bottom: 3, top: 2 }), RangeError);
});

test('a span label names what it measures', () => {
  assert.equal(spanLabel(1), '1U = 44.45 mm');
  assert.equal(spanLabel(4), '4U = 177.8 mm');
  assert.throws(() => spanLabel(0), RangeError);
  assert.throws(() => dimension({ from: [0, 0], to: [10, 0], label: ' ', paint: paint('dark') }), RangeError);
});

test('status lights are off by default and lit only where asked', () => {
  const p = paint('dark');
  const accentDots = (out: string): number => out.split(`fill="${p.accent}" stroke="${p.accent}"`).length - 1;
  assert.equal(accentDots(faceplate({ width: 700, units: 2, paint: p })), 0);
  assert.equal(accentDots(faceplate({ width: 700, units: 2, paint: p, lit: true })), 12);
  const one = rackStack({ width: 540, units: [1, 2], paint: p, lit: [1] });
  assert.equal(accentDots(one), 12);
  assert.equal(accentDots(rackStack({ width: 540, units: [1, 2], paint: p, lit: true })), 23);
  assert.throws(() => rackStack({ width: 540, units: [1], paint: p, lit: [3] }), RangeError);
  assert.doesNotMatch(rackStack({ width: 540, units: [4, 1], paint: p, motion: true }), /hd-gfx-light/);
});

test('rails and fields share one hole mark: 8 px at the 54 px unit', () => {
  assert.equal(UNIT_PX, 54);
  const rail = scaleEdge({ height: 54, unit: 54, paint: paint('light') });
  const holes = [...rail.matchAll(/<rect [^>]*width="([\d.]+)" height="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(holes, [
    [8, 8],
    [8, 8],
    [8, 8],
  ]);
  const field = holeField({ width: 54, height: 54, mode: 'light' });
  assert.equal([...field.matchAll(/width="8" height="8"/g)].length, 3);
});

test('the current paint makes one-colour mask tiles with no ground', () => {
  const p = paint('current');
  assert.deepEqual(new Set(Object.values(p)), new Set(['none', 'currentColor']));
  for (const out of [
    holeField({ width: 54, height: 54, mode: 'current' }),
    unitMarks({ width: 108, height: 108, mode: 'current' }),
    scaleEdge({ height: 54, unit: 54, paint: p }),
    rackWall({ panelSize: 608, mode: 'current' }),
  ]) {
    assert.doesNotMatch(out, /#[0-9a-fA-F]{3,6}\b(?!-)/);
    assert.doesNotMatch(out, /<rect width="100%" height="100%"/);
  }
  assert.throws(() => paint('sepia' as never), RangeError);
});

test('the rack wall without a size is one seamless tile: panel + 8 px wide, 24 units tall', () => {
  const tile = rackWall({ panelSize: 608, mode: 'current' });
  assert.match(tile, /^<svg [^>]*width="616" height="1344"/);
  assert.match(rackWall(), /^<svg [^>]*width="908" height="1989.47"/);
});
