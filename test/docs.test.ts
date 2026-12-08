import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { citationProblems, orphans, staleKitMentions } from '../scripts/check-docs.mjs';

/** Keeps the documentation honest: current version, working links, and nothing shipped without a mention. */
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f: string): string => readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n');
const pkg = JSON.parse(read('package.json')) as { version: string; scripts: Record<string, string>; exports: Record<string, unknown> };
const markdown = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], {
  cwd: root,
  encoding: 'utf8',
})
  .split('\n')
  .filter(Boolean);
const prose = (text: string): string => text.replace(/^```[\s\S]*?^```/gm, '');

test('the README names the current release everywhere it names one', () => {
  const readme = read('README.md');
  const kit = pkg.version.split('.').slice(0, 2).join('.');
  const found = [
    ...readme.matchAll(/\*\*Status:\*\* v(\d+\.\d+\.\d+)/g),
    ...readme.matchAll(/releases\/(?:tag|download)\/v(\d+\.\d+\.\d+)/g),
    ...readme.matchAll(/hexadata-brand-(\d+\.\d+\.\d+)\.tgz/g),
    ...readme.matchAll(/(?:hexadata-brand)?\/(\d+\.\d+\.\d+)\/(?:js\/|integrity\.json|\))/g),
  ].map((m) => m[1]);
  assert.ok(found.length >= 4, 'expected the status line, install URL and pinned example');
  for (const v of found) assert.equal(v, pkg.version);
  for (const m of readme.matchAll(/HexaData-Brand-Kit-v(\d+\.\d+)\.pdf, rendered/g)) assert.equal(m[1], kit);
});

test('relative links and anchors in every Markdown file resolve', () => {
  const slugs = (file: string): Set<string> =>
    new Set(
      [...prose(read(file)).matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) =>
        (m[1] ?? '')
          .trim()
          .toLowerCase()
          .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
          .replace(/[^\p{L}\p{N}\s_-]/gu, '')
          .replace(/\s/g, '-'),
      ),
    );
  const broken: string[] = [];
  for (const file of markdown) {
    for (const m of prose(read(file)).matchAll(/\]\(([^)\s]+)\)/g)) {
      const href = m[1] ?? '';
      if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue;
      const [path = '', anchor] = href.split('#');
      const target = path ? resolve(root, dirname(file), path) : join(root, file);
      if (!existsSync(target)) broken.push(`${file}: ${href}`);
      else if (anchor && target.endsWith('.md') && !slugs(target.slice(resolve(root).length + 1)).has(anchor))
        broken.push(`${file}: ${href}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('every npm script, workflow and platform folder is documented', () => {
  const docs = markdown
    .filter((f) => f !== 'CHANGELOG.md')
    .map(read)
    .join('\n');
  const scripts = Object.keys(pkg.scripts).filter((s) => !new RegExp(`(\`|npm run )${s}(\`| |$)`, 'm').test(docs));
  assert.deepEqual(scripts, [], 'undocumented npm scripts');
  const workflows = readdirSync(join(root, '.github/workflows')).filter((w) => !read('README.md').includes(w));
  assert.deepEqual(workflows, [], 'workflows missing from the README table');
  const platforms = readdirSync(join(root, 'platforms')).filter(
    (p) => statSync(join(root, 'platforms', p)).isDirectory() && !existsSync(join(root, 'platforms', p, 'README.md')),
  );
  assert.deepEqual(platforms, [], 'platform folders without a README');
});

test('every package entry point and every script file is documented', () => {
  const readme = read('README.md');
  const entries = Object.keys(pkg.exports).filter((key) => !readme.includes(`\`@hexadata/brand${key.slice(1)}\``));
  assert.deepEqual(entries, [], 'exports missing from the README entry point table');
  const listed = read('scripts/README.md');
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'scripts'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((f) => f && !f.endsWith('README.md'))
    .filter((f) => !listed.includes(`\`${f.slice('scripts/'.length)}\``));
  assert.deepEqual(files, [], 'files missing from scripts/README.md');
});

test('every document is linked from the docs index, names the current Brand Kit and the citation matches the release', () => {
  assert.deepEqual(orphans(), [], 'documents missing from docs/README.md');
  assert.deepEqual(staleKitMentions(), []);
  assert.deepEqual(citationProblems(), []);
});

test('README generated blocks are present and the hero images are hosted on the brand origin', () => {
  const readme = read('README.md');
  for (const name of ['hero', 'palette', 'status', 'install', 'pinned', 'csp'])
    assert.ok(
      readme.indexOf(`<!-- hd:begin ${name} -->`) >= 0 &&
        readme.indexOf(`<!-- hd:end ${name} -->`) > readme.indexOf(`<!-- hd:begin ${name} -->`),
      name,
    );
  assert.match(readme, /\/v2\/readme\/hero-dark\.svg/);
  assert.match(readme, /\/v2\/readme\/hero-light\.svg/);
});

test('HTML attributes in the README contain no raw angle brackets (GitHub would cut the tag and print the rest)', () => {
  const bad = [...read('README.md').matchAll(/(?:alt|title)="([^"]*[<>][^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(bad, []);
});
