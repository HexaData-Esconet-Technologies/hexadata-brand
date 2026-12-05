import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missingEntry } from '../scripts/lib/changelog.mjs';

test('changes to what ships need a changelog entry; docs, tests and Dependabot do not', () => {
  assert.deepEqual(missingEntry(['src/core/remote.ts', 'README.md']), ['src/core/remote.ts']);
  assert.deepEqual(missingEntry(['.github/workflows/ci.yml']), ['.github/workflows/ci.yml']);
  assert.deepEqual(missingEntry(['src/core/remote.ts', 'CHANGELOG.md']), []);
  assert.deepEqual(missingEntry(['README.md', 'test/docs.test.ts', '.github/dependabot.yml']), []);
  assert.deepEqual(missingEntry(['.github/workflows/ci.yml'], 'dependabot[bot]'), []);
});
