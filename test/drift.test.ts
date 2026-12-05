import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRUSTED_KEYS } from '../src/core/trust.ts';

/** Facts that documents repeat from the code or the configuration. Each test fails when one side changes alone. */
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f: string): string => readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n');
const pkg = JSON.parse(read('package.json')) as { version: string; scripts: Record<string, string>; engines: { node: string } };
const tracked = (...patterns: string[]): string[] =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', ...patterns], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
const docs = tracked('*.md').filter((f) => f !== 'CHANGELOG.md');
const all = (re: RegExp, files: string[]): [string, string][] =>
  files.flatMap((f) => [...read(f).matchAll(re)].map((m): [string, string] => [f, m[1] ?? m[0]]));

test('signing key ids used in command examples are trusted ones', () => {
  const ids = all(/npm run manifest -- (?:keygen|verify \S+) (\d{4}-\d{2})\b/g, docs);
  assert.ok(ids.length > 0);
  const trusted = new Set(TRUSTED_KEYS.map((k) => k.kid));
  assert.deepEqual(
    ids.filter(([, id]) => !trusted.has(id)),
    [],
  );
});

test('the only hexadata.in addresses published are the two contacts', () => {
  const found = all(/[\w.+-]+@hexadata\.in/g, tracked('*.md', '*.yml', '*.cff', 'package.json', 'NOTICE', 'site/*'));
  assert.deepEqual(
    found.filter(([, mail]) => !/^(marketing|sales)@hexadata\.in$/.test(mail)),
    [],
  );
});

test('Node versions agree between .node-version, engines, CI and the documents', () => {
  const develop = read('.node-version').trim().split('.')[0] ?? '';
  const floor = /\d+/.exec(pkg.engines.node)?.[0] ?? '';
  const ci = read('.github/workflows/ci.yml');
  assert.match(ci, new RegExp(`node: \\[${develop},`), 'the CI matrix starts at the development version');
  assert.match(ci, new RegExp(`node-version: ${floor} `), 'CI loads the package on the oldest supported version');
  for (const file of ['README.md', 'CONTRIBUTING.md']) {
    assert.match(read(file), new RegExp(`Node ${develop}`), file);
    assert.match(read(file), new RegExp(`Node ${floor}`), file);
  }
});

test('every workflow has its own row in the README table', () => {
  const readme = read('README.md');
  const missing = readdirSync(join(root, '.github/workflows')).filter((w) => !readme.includes(`| [\`${w}\`](.github/workflows/${w})`));
  assert.deepEqual(missing, []);
});

test('every CI secret, CI variable and script environment variable is documented', () => {
  const code = tracked('.github/workflows/*.yml', 'scripts/*', 'test/*.mjs', '.claude/hooks/*');
  const names = new Set(all(/(?:secrets\.|vars\.|process\.env\.)([A-Z][A-Za-z0-9_]+)/g, code).map(([, n]) => n));
  const listed = read('scripts/README.md');
  const ignored = new Set(['GITHUB_TOKEN', 'NODE_ENV', 'SystemRoot']);
  assert.deepEqual(
    [...names].filter((n) => !ignored.has(n) && !listed.includes(`\`${n}\``)),
    [],
  );
});

test('AGENTS.md names every platform folder', () => {
  const row = read('AGENTS.md')
    .split('\n')
    .find((l) => l.startsWith('| `platforms/`'))
    ?.toLowerCase()
    .replace(/-/g, '');
  assert.ok(row);
  const missing = readdirSync(join(root, 'platforms'))
    .filter((p) => statSync(join(root, 'platforms', p)).isDirectory())
    .filter((p) => !row.includes(p));
  assert.deepEqual(missing, []);
});

test('every `npm run` command in the documents exists', () => {
  const missing = all(/npm run ([a-z][\w:-]*)/g, docs).filter(([, name]) => !(name in pkg.scripts));
  assert.deepEqual(missing, []);
});

test('the changelog has a heading for the current version', () => {
  assert.match(read('CHANGELOG.md'), new RegExp(`^## \\[?${pkg.version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'm'));
});
