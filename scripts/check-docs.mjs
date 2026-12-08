// Keeps the documentation from going stale. Offline and deterministic except the review-date rule, which compares with today.
//   node scripts/check-docs.mjs
// Rules (the first three also run in `npm test` through test/docs.test.ts):
//   1. docs/README.md links every document, so nothing is orphaned.
//   2. A "Brand Kit vX.Y" in prose names the current kit, except where an owner-approved historic reference is allowed below.
//   3. CITATION.cff has the package version and the release date from the changelog.
//   4. Legal-facing documents carry `<!-- legal-verified: YYYY-MM-DD -->` and fail 90 days after it, forcing a re-check.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n');
const pkg = JSON.parse(read('package.json'));
const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], { cwd: root, encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);

/** Historic or owner-pending places that may still name an older kit. Shrink this list; never grow it without the owner. */
export const OLD_KIT_ALLOWED = [
  'CHANGELOG.md', // history
  'AGENTS.md', // owner-canonical maintainer guide
  'BRAND-LICENSE.md', // owner approval needed to edit
  'LICENSES/LicenseRef-HexaData-Brand.md', // generated copy of BRAND-LICENSE.md
  'docs/API.md', // generated from brand/content.json (`source`), owner-approved brand file
  'docs/AMENDMENT-REQUEST.md', // a draft amendment, owner decision pending
  'docs/FOUNDATIONS-PROPOSAL.md', // records what the v1.0 kit did not define
  'brand/README.md', // describes the archived PDFs
];
const INDEXED_DIRS = ['adobe', 'brand', 'claude-design-system', 'figma', 'platforms', 'scripts', 'test'];

export const orphans = () => {
  const index = read('docs/README.md');
  const wanted = tracked.filter(
    (f) =>
      f !== 'README.md' &&
      f !== 'docs/README.md' &&
      !f.startsWith('.github/') &&
      !f.startsWith('LICENSES/') &&
      ((!f.includes('/') && f !== 'CLAUDE.md') ||
        (f.startsWith('docs/') && !f.slice(5).includes('/')) ||
        INDEXED_DIRS.some((d) => f === `${d}/README.md`)),
  );
  const linked = (f) => index.includes(`](${f.startsWith('docs/') ? f.slice(5) : `../${f}`})`);
  return wanted.filter((f) => !linked(f));
};

export const staleKitMentions = () => {
  const kit = pkg.version.split('.').slice(0, 2).join('.');
  const bad = [];
  for (const f of tracked) {
    if (OLD_KIT_ALLOWED.includes(f)) continue;
    read(f)
      .split('\n')
      .forEach((line, i) => {
        for (const m of line.matchAll(/Brand Kit v(\d+\.\d+)/g))
          if (m[1] !== kit && !/archive/i.test(line)) bad.push(`${f}:${i + 1} names Brand Kit v${m[1]} (current is v${kit})`);
      });
  }
  return bad;
};

export const citationProblems = () => {
  const cff = read('CITATION.cff');
  const problems = [];
  const version = /^version:\s*(\S+)/m.exec(cff)?.[1];
  const released = /^date-released:\s*(\S+)/m.exec(cff)?.[1];
  if (version !== pkg.version) problems.push(`CITATION.cff version ${version} is not ${pkg.version}`);
  const line = read('CHANGELOG.md')
    .split('\n')
    .find((l) => l.startsWith(`## ${pkg.version} (`));
  const date = line?.slice(line.indexOf('(') + 1, line.indexOf(')'));
  if (!date) problems.push(`CHANGELOG.md has no heading for ${pkg.version}`);
  else if (date !== released) problems.push(`CITATION.cff date-released ${released} is not the changelog date ${date}`);
  return problems;
};

export const LEGAL_DOCS = ['PRIVACY.md', 'docs/COMPLIANCE.md'];
export const MAX_AGE_DAYS = 90;
export const reviewProblems = (today = new Date()) =>
  LEGAL_DOCS.flatMap((f) => {
    const stamp = /<!-- legal-verified: (\d{4}-\d{2}-\d{2}) -->/.exec(read(f))?.[1];
    if (!stamp) return [`${f} has no "legal-verified" stamp`];
    const age = Math.floor((today.getTime() - Date.parse(stamp)) / 86_400_000);
    return age > MAX_AGE_DAYS
      ? [
          `${f} was last verified ${stamp} (${age} days ago, limit ${MAX_AGE_DAYS}): re-check the regulatory claims with counsel, then update the stamp`,
        ]
      : [];
  });

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rules = {
    'every document is linked from docs/README.md': orphans(),
    'Brand Kit version mentions are current': staleKitMentions(),
    'CITATION.cff matches the release': citationProblems(),
    'legal documents were verified in the last 90 days': reviewProblems(),
  };
  let failed = false;
  for (const [name, found] of Object.entries(rules)) {
    console.log(`${found.length ? 'FAIL' : 'ok  '} ${name}`);
    for (const f of found) console.log(`       ${f}`);
    failed ||= found.length > 0;
  }
  if (failed) process.exit(1);
  console.log('docs: ok');
}
