import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Linter } from 'eslint';

/** @hexadata/brand/eslint: the same rules as an eslintrc fragment and a flat config, catching off-brand styling. */
const brand = createRequire(import.meta.url)('../src/eslint/index.cjs') as {
  rules: Record<string, unknown>;
  flat: { files: string[]; rules: Record<string, unknown> }[];
  selectors: { selector: string; message: string }[];
};

const lint = (code: string): string[] =>
  new Linter().verify(code, [...(brand.flat as never[])], 'x.tsx').map((m) => m.message.split('.')[0] ?? '');

test('one config, two shapes: eslintrc keys only rules, the flat config carries the same rules', () => {
  assert.deepEqual(Object.keys(brand), ['rules']);
  assert.equal(brand.flat.length, 1);
  assert.equal(brand.flat[0]?.rules, brand.rules);
  assert.deepEqual(brand.rules['no-restricted-syntax'], ['error', ...brand.selectors]);
});

test('off-brand styling is caught', () => {
  for (const code of [
    'const a = "#FFF";',
    'const a = "rgb(0, 0, 0)";',
    'const a = `hsla(${1}, 0%, 0%, 1)`;',
    'const a = "bg-white p-4";',
    'const a = "text-slate-500";',
    'const a = "border-[#123456]";',
    'const a = "text-lg font-bold";',
    'const a = "rounded-md";',
    'const a = "shadow";',
  ])
    assert.ok(lint(code).length > 0, code);
});

test('brand styling passes', () => {
  for (const code of [
    'const a = "bg-hd-bg text-hd-fg border-hd-border-subtle";',
    'const a = "text-hd-lg rounded-hd-md shadow-hd-2";',
    'const a = "rgb(var(--hd-cyan-rgb) / 0.5)";',
    'const a = `var(--hd-accent)`;',
  ])
    assert.deepEqual(lint(code), [], code);
});
