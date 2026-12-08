import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastRatio } from '../src/core/contrast.ts';
import { DEFAULT_PALETTE } from '../src/core/tokens.ts';
import { TRUSTED_KEYS } from '../src/core/trust.ts';

/** Facts that documents repeat from the code or the configuration. Each test fails when one side changes alone. */
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f: string): string => readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n');
const pkg = JSON.parse(read('package.json')) as {
  version: string;
  scripts: Record<string, string>;
  engines: { node: string };
  dependencies?: Record<string, string>;
};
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

test('marketing@hexadata.in is the only contact address published', () => {
  const files = tracked(
    '*.md',
    '*.yml',
    '*.toml',
    '*.cff',
    '*.json',
    '*.ts',
    '*.tsx',
    '*.mjs',
    '*.js',
    '*.css',
    '*.html',
    '*.txt',
    '*.xml',
    '*.py',
    '*.dart',
    '*.kt',
    '*.swift',
    'NOTICE',
  ).filter((f) => f !== 'CHANGELOG.md' && f !== 'package-lock.json');
  const allowed = /^(marketing@hexadata\.in|you@example\.com|p@brand\.example\.com|[\w.+[\]-]+@users\.noreply\.github\.com)$/;
  assert.deepEqual(
    all(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/g, files).filter(([, mail]) => !allowed.test(mail) && !/\.(png|webp|svg)$/.test(mail)),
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

test('every CI secret, CI variable and environment variable is documented', () => {
  const code = tracked('.github/workflows/*.yml', 'scripts', 'test', 'src', '.claude/hooks');
  const names = new Set(all(/(?:secrets\.|vars\.|process\.env\.|process\.env\[['"])([A-Z][A-Za-z0-9_]+)/g, code).map(([, n]) => n));
  for (const file of tracked('.github/workflows/*.yml')) {
    let block = -1; // indentation of an open multi-line env: map
    for (const line of read(file).split('\n')) {
      const indent = line.search(/\S/);
      if (/\benv: \{/.test(line)) for (const m of line.matchAll(/[{,] *([A-Z][A-Z0-9_]+):/g)) names.add(m[1] ?? '');
      else if (/^\s*(- )?env:\s*$/.test(line)) block = line.indexOf('env:');
      else if (block >= 0 && indent > block) names.add(/^\s*([A-Z][A-Z0-9_]+):/.exec(line)?.[1] ?? 'GITHUB_TOKEN');
      else if (indent >= 0) block = -1;
    }
  }
  const listed = read('scripts/README.md');
  const ignored = new Set(['GITHUB_TOKEN', 'NODE_ENV', 'SystemRoot', 'REPO', 'RESULTS']);
  assert.deepEqual(
    [...names].filter((n) => !ignored.has(n) && !listed.includes(`\`${n}\``)),
    [],
  );
});

test('every command-line flag of a script is documented', () => {
  const listed = read('scripts/README.md');
  const external = new Set(['--name-only', '--dry-run', '--ignore-scripts', '--cached', '--others', '--exclude-standard']); // passed on to git and npm
  const missing = all(/["'`](--[a-z][a-z-]+)["'`]/g, tracked('scripts/*.mjs', 'scripts/*.ts')).filter(
    ([, f]) => !external.has(f) && !listed.includes(`\`${f}\``),
  );
  assert.deepEqual(missing, []);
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

test('repository paths quoted in the documents exist', () => {
  const quoted = all(
    /`((?:brand|scripts|test|src|site|docs|platforms|figma|adobe|claude-design-system|\.github|\.claude)\/[\w./-]+\.[a-z0-9]+)`/g,
    docs,
  );
  assert.ok(quoted.length > 10);
  assert.deepEqual(
    quoted.filter(([, path]) => !existsSync(join(root, path))),
    [],
  );
});

test('the documentation index lists every document in docs/', () => {
  const index = read('docs/README.md');
  assert.deepEqual(
    readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md') && f !== 'README.md' && !index.includes(`](${f})`)),
    [],
  );
});

test('limits and expiry periods quoted in the documents match the code', () => {
  const security = read('SECURITY.md');
  const number = (file: string, re: RegExp): number => Number(re.exec(read(file))?.[1]);
  const days = number('scripts/build-channel.mjs', /'--expires-days', '(\d+)'/);
  const max = number('scripts/sign-channel.mjs', /MAX_DAYS = (\d+)/);
  const warn = number('scripts/check-expiry.mjs', /: (\d+)\);/);
  assert.match(security, new RegExp(`expire after ${days} days`));
  assert.match(security, new RegExp(`more than ${max}\\b`));
  assert.match(security, new RegExp(`fewer than ${warn} days`));
  assert.match(security, new RegExp(`${number('src/core/remote.ts', /maxBytes \?\? (\d+)/) / 1024} KB`));
  assert.match(security, new RegExp(`${number('src/core/remote.ts', /timeoutMs \?\? (\d+)/) / 1000} s timeout`));
  assert.match(security, new RegExp(`${number('src/core/schema.ts', /MAX_KEYS = (\d+)/)} keys`));
});

test('every contrast ratio quoted in the documents is one some pair of those colours produces', () => {
  const files = ['ACCESSIBILITY.md', 'docs/AMENDMENT-REQUEST.md'];
  const colours = new Set<string>([...Object.values(DEFAULT_PALETTE), ...all(/#[0-9A-Fa-f]{6}\b/g, files).map(([, c]) => c)]);
  const ratios = [...colours].flatMap((a) => [...colours].map((b) => contrastRatio(a, b)));
  const ceiling = 3.98; // proven in tokens.test.ts: the best any single grey can reach on both grounds
  const wrong = all(/(\d+\.\d{2}):1/g, files).filter(
    ([, q]) => Number(q) !== ceiling && !ratios.some((r) => Math.abs(r - Number(q)) <= 0.01),
  );
  assert.deepEqual(wrong, []);
});

test('CONTRIBUTING names the checks the workflows report', () => {
  const text = read('CONTRIBUTING.md');
  const ci = read('.github/workflows/ci.yml');
  const versions =
    /node: \[([\d, ]+)\]/
      .exec(ci)?.[1]
      ?.split(',')
      .map((v) => v.trim()) ?? [];
  assert.ok(versions.length > 0);
  for (const name of [...versions.map((v) => `verify (${v})`), 'node20', 'browser', 'platforms-ok', 'review', 'analyze'])
    assert.ok(text.includes(`\`${name}\``), name);
});

test('CITATION.cff and the README badges match the package', () => {
  const cff = read('CITATION.cff');
  assert.match(cff, new RegExp(`^version: ${pkg.version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm'));
  const date = /^date-released: (\S+)$/m.exec(cff)?.[1];
  assert.ok(read('CHANGELOG.md').includes(`## ${pkg.version} (${date})`), 'release date');
  const readme = read('README.md');
  assert.ok(readme.includes('runtime%20dependencies-0') && Object.keys(pkg.dependencies ?? {}).length === 0);
  assert.ok(readme.includes(`node-%3E%3D${/\d+/.exec(pkg.engines.node)?.[0]}`));
});

test('the README lists the style sheets the hosted channel publishes', () => {
  const list = /for \(const f of \[([^\]]+)\]\) put\(`dist\/css/.exec(read('scripts/build-channel.mjs'))?.[1] ?? '';
  const names = [...list.matchAll(/'([\w-]+)'/g)].map((m) => m[1]);
  assert.ok(read('README.md').includes(`css/{${names.join(',')}}.css`), names.join(','));
});
