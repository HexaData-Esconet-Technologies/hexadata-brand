import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkCss, run } from '../src/bin/check-css.ts';

/** hexadata-brand-check-css: the stylesheet rules ESLint cannot see. */
const BAD = `.a { color: #fff; background: rgb(0 0 0); border-color: hsl(0, 0%, 50%); }
.b { color: white; outline: 2px solid black; }
.c { background-image: linear-gradient(red, blue); }
.d { opacity: 0.4; filter: opacity(50%); }
.e { font-size: 11px; }
.f { font-size: 15px; line-height: 1.4; }
.g { font-size: 0.7rem; line-height: 20px; }
`;

const GOOD = `/* #fff in a comment is fine; so is a url: */
#main, #cafe { color: var(--hd-fg); background: rgb(var(--hd-cyan-rgb) / 0.5); }
.a::before { content: "#fff white"; background: url(data:image/svg+xml,%23000); }
.b { font-size: 16px; line-height: var(--hd-line-height-normal); }
.c { font-size: clamp(var(--hd-font-size-3xl), 1rem + 4.5vw, var(--hd-font-size-6xl)); line-height: 1.2; white-space: nowrap; }
.d { opacity: 0; transition: opacity var(--hd-duration-fast); }
.e { line-height: 1; border-color: var(--hd-white); }
@media (max-width: 300px) { .f { font-size: 0.75rem; } }
`;

test('flags raw colours, off-scale type, gradients and opacity, with line and column', () => {
  const found = checkCss(BAD);
  const rules = found.map((v) => `${v.line}:${v.rule}`);
  assert.deepEqual(rules, [
    '1:raw-colour',
    '1:raw-colour',
    '1:raw-colour',
    '2:raw-colour',
    '2:raw-colour',
    '3:gradient',
    '4:opacity',
    '4:opacity',
    '5:font-size',
    '6:font-size',
    '6:line-height',
    '7:font-size',
    '7:line-height',
  ]);
  assert.deepEqual([found[0]?.line, found[0]?.column], [1, 13]);
  assert.match(found.find((v) => v.line === 5)?.message ?? '', /below the type scale/);
  assert.match(found.find((v) => v.line === 6 && v.rule === 'font-size')?.message ?? '', /not on the type scale/);
});

test('brand CSS, selectors, comments, strings and urls pass', () => {
  assert.deepEqual(checkCss(GOOD), []);
});

test('hd-allow needs a reason and covers its own line and the next', () => {
  assert.deepEqual(checkCss('.a { color: #fff; /* hd-allow: print fallback */ }\n/* hd-allow: chart library */\n.b { color: #000; }'), []);
  assert.deepEqual(
    checkCss('.a { color: #fff; /* hd-allow: */ }').map((v) => v.rule),
    ['raw-colour', 'allow-without-reason'],
  );
});

test('the command line exits 1 on problems, 0 when clean, 2 on usage errors', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hd-css-'));
  writeFileSync(join(dir, 'bad.css'), BAD);
  writeFileSync(join(dir, 'good.css'), GOOD);
  const lines: string[] = [];
  assert.equal(
    run([join(dir, 'good.css')], (l) => lines.push(l)),
    0,
  );
  assert.equal(
    run([dir], (l) => lines.push(l)),
    1,
  );
  assert.ok(lines.some((l) => /bad\.css:1:13 {2}raw-colour/.test(l)));
  assert.equal(
    run(
      [],
      () => {},
      () => {},
    ),
    2,
  );
  assert.equal(
    run(
      [join(dir, 'missing.css')],
      () => {},
      () => {},
    ),
    2,
  );
});

test('the package base stylesheet passes its own check', () => {
  const out = run(['src/css/base.css'], () => {});
  assert.equal(out, 0);
});
