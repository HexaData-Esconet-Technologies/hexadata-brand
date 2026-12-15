/**
 * `hexadata-brand-check-css`: what ESLint cannot see in stylesheets. Flags raw colours (hex, rgb()/hsl() not built on a
 * `--hd-*` variable, named black and white), font sizes below or off the type scale, line heights off the scale,
 * gradients and opacity tints. `/* hd-allow: reason *\/` on the line, or on the line above, allows one line.
 *
 * Zero dependencies and no network: it only reads the files it is given.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import process from 'node:process';
import { FOUNDATIONS } from '../core/tokens.js';

/** One finding: where, which rule and why. */
export interface CssViolation {
  line: number;
  column: number;
  rule: 'raw-colour' | 'font-size' | 'line-height' | 'gradient' | 'opacity' | 'allow-without-reason';
  message: string;
}

const SCALE_REM = Object.values(FOUNDATIONS.fontSize).map((v) => Number.parseFloat(v));
const MIN_REM = Math.min(...SCALE_REM);
const LINE_HEIGHTS = new Set([0, 1, ...Object.values(FOUNDATIONS.lineHeight).map(Number)]);
const KEYWORDS = /^(normal|inherit|initial|unset|revert|revert-layer)$/i;
const ALLOW = /\/\*\s*hd-allow:([^*]*)\*\//g;

/** Blank comments, string contents and url() contents (newlines kept), so offsets still point into the original. */
function mask(css: string): string {
  const out = css.split('');
  const blank = (from: number, to: number): void => {
    for (let k = from; k < to; k++) if (out[k] !== '\n') out[k] = ' ';
  };
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      const stop = end < 0 ? css.length : end + 2;
      blank(i, stop);
      i = stop - 1;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== c && css[j] !== '\n') j += css[j] === '\\' ? 2 : 1;
      blank(i + 1, j);
      i = j;
    } else if (css.slice(i, i + 4).toLowerCase() === 'url(') {
      const end = css.indexOf(')', i + 4);
      const stop = end < 0 ? css.length : end;
      blank(i + 4, stop);
      i = stop;
    }
  }
  return out.join('');
}

/** Every `property: value` in the sheet, with the offset of the value. */
function declarations(masked: string): { prop: string; value: string; at: number }[] {
  const found: { prop: string; value: string; at: number }[] = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i <= masked.length; i++) {
    const c = masked[i];
    if (c === '(') depth++;
    else if (c === ')') depth = Math.max(0, depth - 1);
    if (i < masked.length && (depth > 0 || (c !== ';' && c !== '{' && c !== '}'))) continue;
    const segment = masked.slice(start, i);
    if (c !== '{') {
      const colon = segment.indexOf(':');
      const prop = segment.slice(0, colon).trim();
      if (colon > 0 && /^-{0,2}[a-zA-Z][\w-]*$/.test(prop)) {
        const raw = segment.slice(colon + 1);
        const lead = raw.length - raw.trimStart().length;
        found.push({ prop: prop.toLowerCase(), value: raw.trim(), at: start + colon + 1 + lead });
      }
    }
    start = i + 1;
  }
  return found;
}

/** Check one stylesheet. */
export function checkCss(css: string): CssViolation[] {
  const masked = mask(css);
  const lineStarts = [0];
  for (let i = 0; i < css.length; i++) if (css[i] === '\n') lineStarts.push(i + 1);
  const where = (offset: number): { line: number; column: number } => {
    let line = lineStarts.length - 1;
    while ((lineStarts[line] ?? 0) > offset) line--;
    return { line: line + 1, column: offset - (lineStarts[line] ?? 0) + 1 };
  };

  const allowed = new Set<number>();
  const found: CssViolation[] = [];
  for (const m of css.matchAll(ALLOW)) {
    const { line, column } = where(m.index ?? 0);
    if (!(m[1] ?? '').trim()) found.push({ line, column, rule: 'allow-without-reason', message: 'hd-allow needs a reason' });
    else allowed.add(line).add(line + 1);
  }
  const flag = (offset: number, rule: CssViolation['rule'], message: string): void => {
    const pos = where(offset);
    if (!allowed.has(pos.line)) found.push({ ...pos, rule, message });
  };

  for (const { prop, value, at } of declarations(masked)) {
    const each = (re: RegExp, rule: CssViolation['rule'], message: (m: RegExpMatchArray) => string): void => {
      for (const m of value.matchAll(re)) flag(at + (m.index ?? 0) + (m[1]?.length ?? 0), rule, message(m));
    };
    each(/()#[0-9a-fA-F]{3,8}\b/g, 'raw-colour', (m) => `raw hex colour ${m[0]}: use a --hd-* role or palette variable`);
    each(
      /()\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?!\s*var\()/gi,
      'raw-colour',
      (m) => `raw ${m[0]}…): build it on a --hd-*-rgb variable`,
    );
    each(/(^|[\s,(])(?:black|white)(?=$|[\s,);!])/gi, 'raw-colour', () => 'named black or white: use the brand obsidian or white roles');
    each(/()\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/gi, 'gradient', () => 'gradients are not part of the brand');
    each(/()\bopacity\(/gi, 'opacity', () => 'opacity tints are not part of the brand');
    if (prop === 'opacity') {
      const v = value.endsWith('%') ? Number.parseFloat(value) / 100 : Number(value);
      if (Number.isFinite(v) && v > 0 && v < 1) flag(at, 'opacity', `opacity ${value}: use a solid role, or 0 and 1 to hide and show`);
    }
    if (prop === 'font-size')
      for (const m of value.matchAll(/(-?\d*\.?\d+)(px|rem)\b/gi)) {
        const rem = Number(m[1]) / (m[2]?.toLowerCase() === 'px' ? 16 : 1);
        const at2 = at + (m.index ?? 0);
        if (rem < MIN_REM - 1e-9) flag(at2, 'font-size', `${m[0]} is below the type scale (smallest ${MIN_REM}rem)`);
        else if (!SCALE_REM.some((s) => Math.abs(s - rem) < 1e-6))
          flag(at2, 'font-size', `${m[0]} is not on the type scale: use var(--hd-font-size-*)`);
      }
    if (prop === 'line-height') {
      const ok =
        /^var\(--hd-line-height-[a-z]+\)$/.test(value) ||
        KEYWORDS.test(value) ||
        (/^\d*\.?\d+$/.test(value) && LINE_HEIGHTS.has(Number(value)));
      if (!ok) flag(at, 'line-height', `line-height ${value} is off the scale: use var(--hd-line-height-*)`);
    }
  }
  return found.sort((a, b) => a.line - b.line || a.column - b.column);
}

const USAGE = `Usage: hexadata-brand-check-css <file.css | directory>...
Checks stylesheets against the HexaData brand: raw colours, font sizes and line heights off the scale, gradients, opacity.
Allow one line with a reason: /* hd-allow: <reason> */ on that line or the line above.
Exit code: 0 clean, 1 violations, 2 usage or read error.`;

const SKIP = new Set(['node_modules', '.git', 'dist', '.next', 'out', 'build']);

function cssFiles(path: string): string[] {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .sort()
    .flatMap((name) => {
      const full = join(path, name);
      if (statSync(full).isDirectory()) return SKIP.has(name) ? [] : cssFiles(full);
      return name.endsWith('.css') ? [full] : [];
    });
}

/** Run the command line: returns the exit code. */
export function run(
  args: readonly string[],
  log: (line: string) => void = console.log,
  error: (line: string) => void = console.error,
): number {
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    (args.length === 0 ? error : log)(USAGE);
    return args.length === 0 ? 2 : 0;
  }
  let files: string[];
  try {
    files = args.flatMap(cssFiles);
  } catch (e) {
    error(`hexadata-brand-check-css: ${(e as Error).message}`);
    return 2;
  }
  let count = 0;
  for (const file of files) {
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch (e) {
      error(`hexadata-brand-check-css: ${(e as Error).message}`);
      return 2;
    }
    for (const v of checkCss(text)) {
      count++;
      log(`${relative(process.cwd(), file) || file}:${v.line}:${v.column}  ${v.rule}  ${v.message}`);
    }
  }
  log(count ? `${count} brand problem(s) in ${files.length} file(s)` : `brand check: ${files.length} file(s) clean`);
  return count ? 1 : 0;
}
