/**
 * "Drawn to scale": graphic elements built from the EIA-310 / IEC 60297 19-inch rack.
 *
 * HexaData Brand Asset: not open source. All rights reserved by Esconet Technologies Limited (see BRAND-LICENSE.md).
 *
 * Public entry point `@hexadata/brand/graphics` (2.2.0 candidate). The names are frozen within the major version; the
 * look is a proposal until the owner signs it off (docs/GRAPHICS-PROPOSAL.md).
 *
 * Every builder is pure and returns an SVG string: same input, same output. Colours come from the brand tokens through
 * a `Paint`; nothing here uses a raw colour, a gradient, opacity (apart from lit status lights fading in under
 * `MOTION_CSS`), an image or a font file.
 */
import { DEFAULT_PALETTE, FONTS, FOUNDATIONS, SEMANTIC, type ThemeMode } from '../core/tokens.js';

export type { ThemeMode };

/** EIA-310 / IEC 60297 rack dimensions in millimetres. */
export const RACK = Object.freeze({
  /** One rack unit (1U = 1.75 in). */
  unit: 44.45,
  /** Overall front-panel width (19 in), rail outer edge to rail outer edge. */
  panelWidth: 482.6,
  /** Minimum clear opening between the rails. */
  openingWidth: 450,
  /** Width of one rail flange: `(panelWidth - openingWidth) / 2`. */
  railWidth: 16.3,
  /** Centre to centre of the two hole columns (18.312 in). */
  holeSpan: 465.1,
  /** Chassis body width between the rack ears. */
  bodyWidth: 440,
  /** Square cage-nut hole. */
  holeSize: 9.5,
  /** Hole centres inside one unit, from the unit boundary. Symmetric: 15.875, 15.875 and 12.7 mm apart. */
  holeOffsets: Object.freeze([6.35, 22.225, 38.1] as const),
  /** A panel is shorter than its slot by this much (1/32 in). */
  clearance: 0.79,
});

/** Pixels per rack unit on a 1080 px social canvas, and the default unit of the backgrounds. */
export const UNIT_PX = 54;

/**
 * The hole mark as a fraction of a unit: 8 px at a 54 px unit. Rails, fields and plates share it, so they read as one
 * grid (website trial, 2026-12-13).
 */
const HOLE_MARK = 8 / 54;

/** The colours a drawing uses, each one a brand role. */
export interface Paint {
  /** The ground the drawing sits on. */
  ground: string;
  /** Outlines and text. */
  line: string;
  /** Hairlines and internal detail. Never text on a light ground. */
  quiet: string;
  /** The one accent: lit status lights, dimension marks. */
  accent: string;
  /** Small labels: grey on dark, obsidian on light (grey text on white is a forbidden pair). */
  label: string;
  /** Background texture, quiet enough for text to sit on. */
  field: string;
}

/** `light` and `dark` paint with the brand colours; `current` draws everything in `currentColor` on no ground. */
export type PaintMode = ThemeMode | 'current';

/**
 * The paint for a theme. `current` is one colour: inline, the drawing takes the surrounding text colour; used as a CSS
 * `mask-image`, the page colours it with `background-color`, so one file serves both themes.
 */
export function paint(mode: PaintMode): Paint {
  if (mode === 'current') {
    const c = 'currentColor';
    return { ground: 'none', line: c, quiet: c, accent: c, label: c, field: c };
  }
  if (mode !== 'light' && mode !== 'dark') throw new RangeError(`mode must be light, dark or current, got ${String(mode)}`);
  const roles = SEMANTIC[mode];
  const dark = mode === 'dark';
  return {
    ground: DEFAULT_PALETTE[roles.bg],
    line: DEFAULT_PALETTE[roles.fg],
    quiet: DEFAULT_PALETTE[roles.borderSubtle],
    accent: DEFAULT_PALETTE[roles.accent],
    label: DEFAULT_PALETTE[roles.fgMuted],
    // Dark: the secondary surface (midnight, 1.08:1 on obsidian). Light: sparse grey marks.
    field: DEFAULT_PALETTE[dark ? roles.bgAlt : roles.borderSubtle],
  };
}

const MONO = FONTS.mono.stack.join(', ').replaceAll('"', "'");
const n = (v: number): number => Math.round(v * 100) / 100;
const escape = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function positive(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive number, got ${value}`);
}
function whole(name: string, value: number): void {
  if (!Number.isInteger(value) || value <= 0) throw new RangeError(`${name} must be a whole number of units, got ${value}`);
}

const rect = (x: number, y: number, w: number, h: number, stroke: string, sw: number, fill = 'none', rx = 0): string =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(rx)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, sw: number): string =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${sw}"/>`;
const circle = (cx: number, cy: number, r: number, stroke: string, sw: number, fill = 'none'): string =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const text = (x: number, y: number, fill: string, value: string, size: number, anchor: 'start' | 'middle' | 'end' = 'start'): string =>
  `<text x="${n(x)}" y="${n(y)}" fill="${fill}" font-family="${MONO}" font-size="${size}" text-anchor="${anchor}">${escape(value)}</text>`;
const svg = (width: number, height: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}" aria-hidden="true">${body}</svg>`;

/** Pixels per rack unit for a front panel drawn `width` pixels wide. Give the scale edge the same unit. */
export function unitFor(width: number): number {
  positive('width', width);
  return (RACK.unit * width) / RACK.panelWidth;
}

// ---------- units: numbered from the bottom, as on a real rack ----------

/** Where one entry of a top-to-bottom list sits in the rack: unit numbers, U1 at the bottom. */
export interface UnitSpan {
  bottom: number;
  top: number;
}

/** Unit numbers for panels listed top to bottom (as `rackStack` takes them); the last entry sits in U1. */
export function unitSpans(units: readonly number[]): UnitSpan[] {
  units.forEach((u) => whole('units', u));
  let cursor = units.reduce((sum, u) => sum + u, 0);
  return units.map((u) => {
    const top = cursor;
    cursor -= u;
    return { bottom: cursor + 1, top };
  });
}

/** `U3` for one unit, `U1–U4` for a span. */
export function unitRange({ bottom, top }: UnitSpan): string {
  whole('bottom', bottom);
  whole('top', top);
  if (top < bottom) throw new RangeError(`top (${top}) is below bottom (${bottom})`);
  return top > bottom ? `U${bottom}–U${top}` : `U${bottom}`;
}

/** The label for a dimension drawn over exactly `units` rack units, such as `2U = 88.9 mm`. */
export function spanLabel(units: number): string {
  whole('units', units);
  return `${units}U = ${n(units * RACK.unit)} mm`;
}

// ---------- 1. scale edge ----------

/** Options for `scaleEdge`. */
export interface ScaleEdgeOptions {
  height: number;
  /** Pixels per rack unit. */
  unit: number;
  paint: Paint;
  /** Unit numbers, counted from the bottom as on a real rack. */
  numbers?: boolean;
}

/**
 * One rack rail with its square holes and a tick at every unit boundary. With `height` equal to `unit` it is a seamless
 * tile for a repeating background.
 */
export function scaleEdge({ height, unit, paint: p, numbers = false }: ScaleEdgeOptions): string {
  positive('height', height);
  positive('unit', unit);
  const k = unit / RACK.unit;
  const flange = RACK.railWidth * k;
  const hole = unit * HOLE_MARK;
  const tick = 14;
  let body = line(flange, 0, flange, height, p.quiet, 1.5) + line(1, 0, 1, height, p.quiet, 1.5);
  for (let i = 0, y = height; y > -0.5; i++, y -= unit) {
    body += line(0, y, flange + tick, y, p.quiet, 3);
    if (y - unit < -0.5) break;
    for (const mm of RACK.holeOffsets) body += rect((flange - hole) / 2, y - mm * k - hole / 2, hole, hole, p.quiet, 1.5);
    if (numbers) body += text(flange + 20, y - unit / 2 + 5, p.label, String(i + 1).padStart(2, '0'), 13);
  }
  return svg(flange + (numbers ? 44 : tick + 1), height, body);
}

// ---------- 2. faceplates ----------

/** The faceplates drawn: 1U small-drive bays, 2U large-drive bays, 4U a drive row over a vent grille. */
export type PanelUnits = 1 | 2 | 4;

/**
 * Panel height in pixels for a panel `width` pixels wide: the slot minus the EIA-310 clearance. With
 * `width = RACK.panelWidth` the result is in millimetres.
 */
export function panelHeight(width: number, units: number): number {
  positive('width', width);
  whole('units', units);
  return ((units * RACK.unit - RACK.clearance) * width) / RACK.panelWidth;
}

const isPanel = (u: unknown): u is PanelUnits => u === 1 || u === 2 || u === 4;

/** Generic front panel at the origin. A status light is off unless `lit`: it shows state, so it is never always on. */
function panel(width: number, units: PanelUnits, p: Paint, lit: boolean, motion = false): string {
  const k = width / RACK.panelWidth;
  const mm = (v: number): number => v * k;
  const hmm = units * RACK.unit - RACK.clearance;
  const ear = (RACK.panelWidth - RACK.bodyWidth) / 2;
  const height = mm(hmm);
  let body = rect(0, 0, width, height, p.line, 2.5, p.ground, 3);
  body += line(mm(ear), 0, mm(ear), height, p.line, 1.5) + line(width - mm(ear), 0, width - mm(ear), height, p.line, 1.5);
  for (let u = 0; u < units; u++)
    for (const offset of [RACK.holeOffsets[0], RACK.holeOffsets[2]])
      for (const x of [mm(ear) / 2, width - mm(ear) / 2])
        body += rect(x - mm(3.4), mm(u * RACK.unit + offset) - mm(3.4), mm(6.8), mm(6.8), p.quiet, 1.5);

  const x0 = ear + 8;
  const inner = RACK.bodyWidth - 16;
  const light = (x: number, y: number): string => {
    if (!lit) return circle(mm(x), mm(y), mm(2), p.quiet, 1.5, p.ground);
    const dot = circle(mm(x), mm(y), mm(2), p.accent, 2, p.accent);
    return motion ? dot.replace('<circle ', '<circle class="hd-gfx-light" ') : dot;
  };
  const bay = (x: number, y: number, w: number, h: number): string => {
    let out = rect(mm(x), mm(y), mm(w), mm(h), p.line, 1.5, 'none', 2);
    for (let i = 1; i < 5; i++) out += line(mm(x + 6), mm(y + (h * i) / 5), mm(x + w - 22), mm(y + (h * i) / 5), p.quiet, 1.5);
    return out + light(x + w - 10, y + h / 2);
  };
  const bays = (cols: number, rows: number, y: number, h: number): string => {
    let out = '';
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) out += bay(x0 + (c * inner) / cols + 1.5, y + (r * h) / rows + 1.5, inner / cols - 3, h / rows - 3);
    return out;
  };

  if (units === 1) {
    for (let i = 0; i < 10; i++) {
      const x = x0 + i * 36;
      body += rect(mm(x), mm(6), mm(33), mm(hmm - 12), p.line, 1.5, 'none', 2);
      body += line(mm(x + 8), mm(11), mm(x + 8), mm(hmm - 11), p.quiet, 1.5) + light(x + 25, hmm - 12);
    }
    body += circle(mm(x0 + 380), mm(hmm / 2), mm(5), p.line, 1.5) + light(x0 + 400, hmm / 2);
  } else if (units === 2) {
    body += bays(4, 3, 3, hmm - 6);
  } else {
    // Fan walls sit behind the drive cage, so a 4U front shows a grille, not fans.
    body += bays(4, 1, 4, 40);
    body += rect(mm(x0), mm(50), mm(inner), mm(hmm - 56), p.line, 1.5, 'none', 3);
    for (let row = 0, y = 60; y < hmm - 12; row++, y += 11)
      for (let x = x0 + 12 + (row % 2) * 7; x < x0 + inner - 8; x += 14) body += circle(mm(x), mm(y), mm(3.6), p.quiet, 1.5);
  }
  return body;
}

/** Options for `faceplate`. */
export interface FaceplateOptions {
  width: number;
  units: PanelUnits;
  paint: Paint;
  /** Status lights on, for a panel that is hovered, focused or selected. Off by default. */
  lit?: boolean;
}

/** One generic front panel. Illustrative: never present it as a particular product. */
export function faceplate({ width, units, paint: p, lit = false }: FaceplateOptions): string {
  positive('width', width);
  if (!isPanel(units)) throw new RangeError(`units must be 1, 2 or 4, got ${String(units)}`);
  return svg(width, panelHeight(width, units), panel(width, units, p, lit));
}

/** Options for `rackStack`. */
export interface RackStackOptions {
  width: number;
  /** Top to bottom. */
  units: readonly PanelUnits[];
  paint: Paint;
  /** Panels whose status lights are on: `true` for all, or their indexes in `units`. Off by default. */
  lit?: boolean | readonly number[];
  /** Adds the classes `MOTION_CSS` animates: panels slide onto the rack from the right, bottom first, then lit ones light up. */
  motion?: boolean;
}

/** Panels on whole rack units, so a scale edge with `unit: unitFor(width)` reads true beside them. */
export function rackStack({ width, units, paint: p, lit = false, motion = false }: RackStackOptions): string {
  positive('width', width);
  if (units.length === 0) throw new RangeError('units must name at least one panel');
  const litList: readonly number[] | undefined = typeof lit === 'boolean' ? undefined : lit;
  if (litList)
    for (const i of litList) if (!Number.isInteger(i) || i < 0 || i >= units.length) throw new RangeError(`lit names no panel ${i}`);
  const isLit = (i: number): boolean => (litList ? litList.includes(i) : lit === true);
  const unit = unitFor(width);
  let used = 0;
  let body = '';
  for (const [i, u] of units.entries()) {
    if (!isPanel(u)) throw new RangeError(`units must be 1, 2 or 4, got ${String(u)}`);
    // The outer group places the panel; the inner one moves, so the animation never overrides the position.
    const front = panel(width, u, p, isLit(i), motion);
    const order = Math.min(units.length - 1 - i, MOTION.maxDelays - 1);
    body += `<g transform="translate(0 ${n(used * unit)})">${motion ? `<g class="hd-gfx-seat hd-gfx-d${order}">${front}</g>` : front}</g>`;
    used += u;
  }
  return svg(width, used * unit, body);
}

// ---------- 3. backgrounds ----------

/** An area left plain, for the logo and its clear space: x, y, width and height in pixels. */
export type ClearBox = readonly [number, number, number, number];

/** Options for `holeField` and `unitMarks`. */
export interface FieldOptions {
  width: number;
  height: number;
  /** `current` makes a one-colour tile for a CSS mask. */
  mode: PaintMode;
  /** Pixels per rack unit. Default `UNIT_PX`. */
  unit?: number;
  clear?: ClearBox;
}

function checkClear(clear: ClearBox | undefined): void {
  if (!clear) return;
  const [x, y, w, h] = clear;
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new RangeError('clear must start at a finite x and y');
  positive('clear width', w);
  positive('clear height', h);
}

/** A seamless square tile over the ground. The id carries every value that changes the tile, so two never clash. */
function tiled(name: string, options: FieldOptions, p: Paint, tile: number, marks: string): string {
  const { width, height, mode, clear } = options;
  const id = `hd-${name}-${mode}-${String(n(tile)).replace('.', '-')}`;
  // The clear box is cut out of the pattern (even-odd), so it stays empty in a mask as well as on a ground.
  const cut = clear ? `M${n(clear[0])} ${n(clear[1])}h${n(clear[2])}v${n(clear[3])}h${n(-clear[2])}Z` : '';
  const ground = p.ground === 'none' ? '' : `<rect width="100%" height="100%" fill="${p.ground}"/>`;
  return svg(
    width,
    height,
    `<defs><pattern id="${id}" width="${n(tile)}" height="${n(tile)}" patternUnits="userSpaceOnUse">${marks}</pattern></defs>` +
      ground +
      `<path d="M0 0H${n(width)}V${n(height)}H0Z${cut}" fill="url(#${id})" fill-rule="evenodd"/>`,
  );
}

function field(options: FieldOptions): { unit: number; p: Paint } {
  const { width, height, mode, unit = UNIT_PX, clear } = options;
  positive('width', width);
  positive('height', height);
  positive('unit', unit);
  checkClear(clear);
  return { unit, p: paint(mode) };
}

/** The rail's three-holes-per-unit rhythm as a background that text can sit on. */
export function holeField(options: FieldOptions): string {
  const { unit, p } = field(options);
  // One mark size in both themes: the website trial found 3 px on white barely visible, and two sizes read as two grids.
  const size = unit * HOLE_MARK;
  const holes = RACK.holeOffsets
    .map(
      (mm) =>
        `<rect x="${n((unit - size) / 2)}" y="${n(unit - (mm / RACK.unit) * unit - size / 2)}" width="${n(size)}" height="${n(size)}" fill="${p.field}"/>`,
    )
    .join('');
  return tiled('holes', options, p, unit, holes);
}

/** Small crosses every two rack units: the quietest background, for long copy. */
export function unitMarks(options: FieldOptions): string {
  const { unit, p } = field(options);
  const stroke = (unit / UNIT_PX) * (options.mode === 'dark' ? 2.5 : 1.5);
  const arm = (unit / UNIT_PX) * 7;
  const marks = line(unit - arm, unit, unit + arm, unit, p.field, n(stroke)) + line(unit, unit - arm, unit, unit + arm, p.field, n(stroke));
  return tiled('marks', options, p, unit * 2, marks);
}

/** Options for `rackWall`. */
export interface RackWallOptions {
  /** Default: one seamless tile, `panelSize + 8` wide. */
  width?: number;
  /** Default: one seamless tile, 24 units tall. */
  height?: number;
  /** Pixels across one front panel. */
  panelSize?: number;
  /** `dark` (default) or `current` for a one-colour mask tile. */
  mode?: 'dark' | 'current';
  clear?: ClearBox;
}

const WALL_ROWS: readonly PanelUnits[] = [2, 1, 4, 1];
const WALL_GAP = 8;

/**
 * Stacked servers drawn large and faint, for covers and section openers, on the dark ground only. Without `width` and
 * `height` it returns one tile that repeats without a seam.
 */
export function rackWall({ width, height, panelSize = 900, mode = 'dark', clear }: RackWallOptions = {}): string {
  positive('panelSize', panelSize);
  if (mode !== 'dark' && mode !== 'current') throw new RangeError(`mode must be dark or current, got ${String(mode)}`);
  checkClear(clear);
  const unit = unitFor(panelSize);
  // Row heights repeat every 4 rows and row offsets every 3, so 12 rows (24 units) is the vertical period.
  const w = width ?? panelSize + WALL_GAP;
  const h = height ?? 3 * WALL_ROWS.reduce((sum, u) => sum + u, 0) * unit;
  positive('width', w);
  positive('height', h);
  const p = paint(mode);
  const faint: Paint = { ...p, line: p.field, quiet: p.field, accent: p.field, label: p.field };
  let body = p.ground === 'none' ? '' : `<rect width="100%" height="100%" fill="${p.ground}"/>`;
  for (let i = 0, y = 0; y < h - 0.01; i++) {
    const units = WALL_ROWS[i % WALL_ROWS.length] ?? 1;
    // Each row starts further left than the one above, so the joints never line up.
    for (let x = -(((i % 3) * panelSize) / 6); x < w; x += panelSize + WALL_GAP)
      body += `<g transform="translate(${n(x)} ${n(y)})">${panel(panelSize, units, faint, false)}</g>`;
    y += units * unit;
  }
  if (clear && p.ground !== 'none')
    body += `<rect x="${n(clear[0])}" y="${n(clear[1])}" width="${n(clear[2])}" height="${n(clear[3])}" fill="${p.ground}"/>`;
  return svg(w, h, body);
}

// ---------- 4. dimension and leader marks ----------
// These return a group to place inside a drawing, not a whole <svg>.

/** Options for `dimension`. */
export interface DimensionOptions {
  from: readonly [number, number];
  /** Same x (vertical mark) or same y (horizontal mark) as `from`. */
  to: readonly [number, number];
  /** What the line spans, such as `spanLabel(2)`. Never a bare figure. */
  label: string;
  paint: Paint;
  size?: number;
  /** The measured line draws itself under `MOTION_CSS`; ticks and label stay put. */
  motion?: boolean;
}

/** A measured line with end ticks, as an SVG group. The label must name what the line actually spans. */
export function dimension({ from, to, label, paint: p, size = 30, motion = false }: DimensionOptions): string {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const vertical = x1 === x2;
  if (!vertical && y1 !== y2) throw new RangeError('a dimension is horizontal or vertical');
  if (!label.trim()) throw new RangeError('a dimension needs a label naming what it spans');
  const a = 12;
  const measured = line(x1, y1, x2, y2, p.accent, 3);
  let body = motion ? measured.replace('<line ', '<line class="hd-gfx-draw" pathLength="1" ') : measured;
  for (const [x, y] of [from, to]) body += vertical ? line(x - a, y, x + a, y, p.accent, 3) : line(x, y - a, x, y + a, p.accent, 3);
  body += vertical
    ? text(x1 + 22, (y1 + y2) / 2 + size / 3, p.accent, label, size)
    : text((x1 + x2) / 2, y1 + size + 22, p.accent, label, size, 'middle');
  return `<g>${body}</g>`;
}

/** Options for `leader`. */
export interface LeaderOptions {
  /** The thing pointed at. */
  at: readonly [number, number];
  /** Where the line turns level. */
  elbow: readonly [number, number];
  /** Length of the level run; negative runs left. */
  run: number;
  label: string;
  paint: Paint;
  size?: number;
  /** The line draws itself under `MOTION_CSS`. */
  motion?: boolean;
}

/** A dot on the thing, a line, and its name, as an SVG group. */
export function leader({ at, elbow, run, label, paint: p, size = 30, motion = false }: LeaderOptions): string {
  const end = elbow[0] + run;
  return (
    `<g><path ${motion ? 'class="hd-gfx-draw" pathLength="1" ' : ''}d="M${n(at[0])} ${n(at[1])}L${n(elbow[0])} ${n(elbow[1])}H${n(end)}" fill="none" stroke="${p.accent}" stroke-width="3"/>` +
    circle(at[0], at[1], 7, p.accent, 2, p.accent) +
    text(end, elbow[1] + size + 10, p.line, label, size, run < 0 ? 'start' : 'end') +
    '</g>'
  );
}

// ---------- 5. specification readout ----------

/** Options for `readout`. */
export interface ReadoutOptions {
  width: number;
  /** Name and value, one line each. Facts must already be approved. */
  rows: readonly (readonly [string, string])[];
  paint: Paint;
  size?: number;
}

/** JetBrains Mono advances 0.6 em per character, so the layout is exact without measuring. */
const ADVANCE = 0.6;

/** Approved facts as name and value rows in JetBrains Mono, between hairlines. */
export function readout({ width, rows, paint: p, size = 30 }: ReadoutOptions): string {
  positive('width', width);
  positive('size', size);
  if (rows.length === 0) throw new RangeError('a readout needs at least one row');
  const nameWidth = Math.max(...rows.map(([name]) => name.length)) * size * ADVANCE + 32;
  const rowHeight = size * 2.6;
  let body = line(0, 1, width, 1, p.line, 2);
  rows.forEach(([name, value], i) => {
    if (nameWidth + value.length * size * ADVANCE > width) throw new RangeError(`row "${name}" does not fit in ${width} px`);
    const base = i * rowHeight + rowHeight / 2 + size / 3;
    const bottom = (i + 1) * rowHeight;
    body += text(0, base, p.line, name, size) + text(nameWidth, base, p.line, value, size);
    body += line(0, bottom, width, bottom, p.quiet, 1.5);
  });
  return svg(width, rows.length * rowHeight + 1, body);
}

// ---------- 6. block diagram ----------

/** One box of a block diagram, in pixels. */
export interface DiagramNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  /** Drawn with an accent outline. */
  accent?: boolean;
}

/** One link of a block diagram, from the bottom of `from` to the top of `to`. */
export interface DiagramLink {
  from: string;
  to: string;
  /** `shared`: one link that everything below it has to share, drawn heavy. `accent`: the path being explained. */
  kind?: 'shared' | 'accent';
}

/** Options for `blockDiagram`. */
export interface BlockDiagramOptions {
  width: number;
  height: number;
  nodes: readonly DiagramNode[];
  /** Top to bottom: each link leaves the bottom of `from` and enters the top of `to`. */
  links: readonly DiagramLink[];
  paint: Paint;
  size?: number;
  /** Links draw themselves under `MOTION_CSS`, one level of the tree after another. Boxes are there from the start. */
  motion?: boolean;
}

/**
 * Boxes joined point to point, for lanes, channels and storage paths. A tree: each box takes one link from above.
 * Links from one box leave from separate points and turn at separate heights, so they never read as a shared bus.
 */
export function blockDiagram({ width, height, nodes, links, paint: p, size = 30, motion = false }: BlockDiagramOptions): string {
  positive('width', width);
  positive('height', height);
  positive('size', size);
  const byId = new Map(nodes.map((node) => [node.id, node]));
  if (byId.size !== nodes.length) throw new RangeError('node ids must be unique');
  const find = (id: string): DiagramNode => {
    const node = byId.get(id);
    if (!node) throw new RangeError(`no node "${id}"`);
    return node;
  };
  const centre = (node: DiagramNode): number => node.x + node.width / 2;

  const fed = new Set<string>();
  for (const link of links) {
    const a = find(link.from);
    const b = find(link.to);
    if (b.y <= a.y + a.height) throw new RangeError(`"${b.id}" must sit below "${a.id}"`);
    if (fed.has(b.id)) throw new RangeError(`"${b.id}" already has a link from above`);
    fed.add(b.id);
  }

  // How many links sit above a box: links lower down the tree draw later. Boxes only link downwards, so this ends.
  const depth = (id: string): number => {
    const above = links.find((link) => link.to === id);
    return above ? depth(above.from) + 1 : 0;
  };

  let body = '';
  for (const source of nodes) {
    const out = links.filter((link) => link.from === source.id).sort((a, b) => centre(find(a.to)) - centre(find(b.to)));
    if (out.length === 0) continue;
    const bottom = source.y + source.height;
    const step = (Math.min(...out.map((link) => find(link.to).y)) - bottom) / (out.length + 1);
    const ports = out.map((_, i) => source.x + (source.width * (i + 1)) / (out.length + 1));
    // The outermost link on each side turns first, nearest the box, so no two links cross or overlap.
    const goesLeft = out.map((link, i) => centre(find(link.to)) < (ports[i] ?? 0));
    out.forEach((link, i) => {
      const target = find(link.to);
      const port = ports[i] ?? 0;
      const side = goesLeft.map((left, j) => ({ left, j })).filter((o) => o.left === goesLeft[i]);
      const order = side.findIndex((o) => o.j === i);
      const rank = goesLeft[i] ? order : side.length - 1 - order;
      const turn = bottom + step * (rank + 1);
      const stroke = link.kind === 'shared' ? 16 : link.kind === 'accent' ? 4 : 3;
      const colour = link.kind ? p.accent : p.line;
      const drawn = motion ? `class="hd-gfx-draw hd-gfx-step${Math.min(depth(source.id), MOTION.maxSteps - 1)}" pathLength="1" ` : '';
      body += `<path ${drawn}d="M${n(port)} ${n(bottom)}V${n(turn)}H${n(centre(target))}V${n(target.y)}" fill="none" stroke="${colour}" stroke-width="${stroke}"/>`;
    });
  }
  for (const node of nodes) {
    if (node.label.length * size * ADVANCE > node.width - 16) throw new RangeError(`label "${node.label}" does not fit its box`);
    body += rect(node.x, node.y, node.width, node.height, node.accent ? p.accent : p.line, node.accent ? 3 : 2.5, p.ground, 4);
    body += text(centre(node), node.y + node.height / 2 + size / 3, p.line, node.label, size, 'middle');
  }
  return svg(width, height, body);
}

// ---------- motion ----------

/** Motion timings in milliseconds. Easing and the light's fade come from the motion tokens; the others are proposed. */
export const MOTION = Object.freeze({
  seat: 480,
  stagger: 120,
  draw: 960,
  /** Panels beyond this share the last delay, and diagram levels beyond `maxSteps` the last step, to end within 5 s. */
  maxDelays: 16,
  maxSteps: 4,
});

const lightFade = FOUNDATIONS.duration.slow;
const delays = Array.from({ length: MOTION.maxDelays }, (_, i) => {
  const start = i * MOTION.stagger;
  return `.hd-gfx-seat.hd-gfx-d${i}{animation-delay:${start}ms}.hd-gfx-d${i} .hd-gfx-light{animation-delay:${start + MOTION.seat}ms}`;
}).join('');
const steps = Array.from({ length: MOTION.maxSteps }, (_, i) => `.hd-gfx-draw.hd-gfx-step${i}{animation-delay:${i * MOTION.draw}ms}`).join(
  '',
);

/**
 * The stylesheet for every `motion` option. Each animation plays once and ends on the still drawing; with reduced
 * motion, in print, or without this stylesheet, the still drawing is all there is.
 */
export const MOTION_CSS: string =
  '@media screen and (prefers-reduced-motion:no-preference){' +
  `.hd-gfx-seat{animation:hd-gfx-seat ${MOTION.seat}ms ${FOUNDATIONS.easing.enter} both}` +
  `.hd-gfx-light{animation:hd-gfx-light ${lightFade} ${FOUNDATIONS.easing.enter} both}` +
  `.hd-gfx-draw{stroke-dasharray:1;animation:hd-gfx-draw ${MOTION.draw}ms ${FOUNDATIONS.easing.standard} both}` +
  delays +
  steps +
  '}' +
  '@keyframes hd-gfx-seat{from{transform:translateX(100%)}}' +
  '@keyframes hd-gfx-light{from{visibility:hidden;opacity:0}}' +
  '@keyframes hd-gfx-draw{from{stroke-dashoffset:1}}';

/** A drawing carrying its own motion stylesheet, for use as a standalone animated SVG. */
export function animated(drawing: string): string {
  if (!drawing.startsWith('<svg ')) throw new RangeError('animated() takes a whole <svg> drawing');
  return drawing.replace(/^(<svg [^>]*>)/, `$1<style>${MOTION_CSS}</style>`);
}
