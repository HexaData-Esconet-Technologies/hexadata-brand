// Fills every released /<version>/ folder of the site from that release's channel archive, so pinned URLs and their
// integrity hashes keep working. Only /v2/ follows main.
//   node scripts/restore-pinned.mjs [--out site-out] [--zips <dir with the archives>]
// Without --zips the archives are downloaded with the GitHub CLI (needs GH_TOKEN with contents: read).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const out = resolve(root, opt('--out', 'site-out'));
const ARCHIVE = /^hexadata-brand-channel-v(\d+\.\d+\.\d+)\.zip$/;
const run = (cmd, argv) => execFileSync(cmd, argv, { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });

// Windows has no unzip, but its own tar reads zip files.
const extract = (zip, dest) =>
  process.platform === 'win32'
    ? run(join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', zip, '-C', dest])
    : run('unzip', ['-q', zip, '-d', dest]);

let zips = opt('--zips') && resolve(opt('--zips'));
if (!zips) {
  zips = mkdtempSync(join(tmpdir(), 'hexa-pinned-'));
  const releases = JSON.parse(run('gh', ['release', 'list', '--limit', '200', '--json', 'tagName,isDraft,isPrerelease']));
  for (const { tagName, isDraft, isPrerelease } of releases) {
    if (isDraft || isPrerelease || !/^v\d+\.\d+\.\d+$/.test(tagName)) continue;
    run('gh', ['release', 'download', tagName, '--pattern', `hexadata-brand-channel-${tagName}.zip`, '--dir', zips]);
  }
}

const archives = readdirSync(zips).filter((f) => ARCHIVE.test(f));
if (!archives.length) throw new Error(`restore-pinned: no channel archives in ${zips}`);

for (const file of archives) {
  const version = ARCHIVE.exec(file)[1];
  const dest = join(out, version);
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  extract(join(zips, file), dest);

  const integrity = JSON.parse(readFileSync(join(dest, 'integrity.json'), 'utf8'));
  if (integrity.version !== version) throw new Error(`restore-pinned: ${file} contains version ${integrity.version}`);
  for (const [path, sri] of Object.entries(integrity.files)) {
    const target = resolve(dest, path);
    if (!target.startsWith(dest + sep) || !existsSync(target)) throw new Error(`restore-pinned: ${file} is missing ${path}`);
    const actual = `sha384-${createHash('sha384').update(readFileSync(target)).digest('base64')}`;
    if (actual !== sri) throw new Error(`restore-pinned: ${file}: ${path} does not match integrity.json`);
  }
  console.log(`restore-pinned: /${version}/ ok (${Object.keys(integrity.files).length} hashed files)`);
}
