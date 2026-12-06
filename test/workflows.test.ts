import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../.github/workflows', import.meta.url));

test('every action is pinned to a full commit SHA', () => {
  const loose = readdirSync(dir).flatMap((file) =>
    [...readFileSync(`${dir}/${file}`, 'utf8').matchAll(/^\s*(?:-\s*)?uses:\s*([^\s#]+)/gm)]
      .map((m) => m[1] ?? '')
      .filter((use) => !use.startsWith('./') && !/@[0-9a-f]{40}$/.test(use))
      .map((use) => `${file}: ${use}`),
  );
  assert.deepEqual(loose, []);
});

test('the release workflow writes its notes outside the checkout, which later steps format-check', () => {
  const release = readFileSync(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8');
  const build = release.slice(release.indexOf('  build:'), release.indexOf('  sign:'));
  assert.match(build, /> "\$RUNNER_TEMP\/notes\/notes\.md"/);
  assert.doesNotMatch(build, /mkdir -p notes|> notes\//);
});
