// Fails a pull request that changes what ships or how it is built without touching CHANGELOG.md. Dependabot is exempt.
//   node scripts/check-changelog.mjs [--base origin/main]    (PR_AUTHOR names the pull request author in CI)
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { missingEntry } from './lib/changelog.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : 'origin/main';
const files = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { cwd: root, encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);
const missing = missingEntry(files, process.env.PR_AUTHOR);
if (missing.length) {
  console.error(`changelog: add an entry to CHANGELOG.md for:\n - ${missing.join('\n - ')}`);
  process.exit(1);
}
console.log(`changelog: ok (${files.length} changed files against ${base})`);
