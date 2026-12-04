// Signs an already assembled channel in a job that never installs or runs the build toolchain. Uses Node built-ins only.
//   node scripts/sign-channel.mjs [--dir channel-out] [--key signing.jwk] [--keys brand/keys.json] [--require-signed]
//
// <dir>/v2/manifest.unsigned.json is signed only when it says exactly what the committed brand says (palette, taglines,
// descriptor, logo hashes, revision) and expires within 180 days. Then manifest.json replaces it and version.json says
// signed:true. Pinned /<version>/ folders are not touched: released ones come from their release archive.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { loadSigningJwk, signManifest } from './lib/sign.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const dir = join(resolve(root, opt('--dir', 'channel-out')), 'v2');
const MAX_DAYS = 180;
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const refuse = (why) => {
  console.error(`sign-channel: REFUSING TO SIGN: ${why}`);
  process.exit(1);
};

const jwk = loadSigningJwk(opt('--key'));
if (!jwk) {
  if (args.includes('--require-signed')) refuse('--require-signed but no signing key ($HEXA_SIGNING_JWK or --key)');
  console.log('::warning::sign-channel: no signing key, the channel stays UNSIGNED (live updates inert)');
  process.exit(0);
}

const unsigned = join(dir, 'manifest.unsigned.json');
if (!existsSync(unsigned)) refuse(`${unsigned} not found`);
const manifest = readJson(unsigned);

const content = readJson(join(root, 'brand/content.json'));
const colours = readJson(join(root, 'figma/sync-payload.json')).colors;
const camel = (name) => name.replace(/-([a-z])/g, (_m, c) => c.toUpperCase());
const expected = {
  schemaVersion: 2,
  revision: content.revision,
  issuedAt: content.issuedAt,
  expiresAt: manifest.expiresAt,
  tokens: {
    palette: Object.fromEntries(Object.entries(colours).map(([name, c]) => [camel(name), c.hex])),
    taglines: content.taglines,
    descriptor: content.descriptor,
  },
  assets: { logo: Object.fromEntries(readJson(join(root, 'brand/logo/logo.json')).variants.map((v) => [v.id, v.sha256])) },
};
if (!isDeepStrictEqual(manifest, expected)) refuse('the manifest does not match the committed brand');

const left = Date.parse(manifest.expiresAt) - Date.now();
if (!(left > 0 && left <= MAX_DAYS * 86_400_000)) refuse(`expiresAt must be in the future and at most ${MAX_DAYS} days away`);

const trusted = readJson(resolve(root, opt('--keys', 'brand/keys.json'))).keys;
const kid = trusted.find((k) => k.publicKey === jwk.x)?.kid;
if (!kid) refuse('the signing key is not listed in brand/keys.json (apps would reject the manifest)');

writeFileSync(join(dir, 'manifest.json'), `${JSON.stringify(await signManifest(manifest, jwk, kid))}\n`);
rmSync(unsigned);
const versionFile = join(dir, 'version.json');
writeFileSync(versionFile, `${JSON.stringify({ ...readJson(versionFile), signed: true }, null, 2)}\n`);
console.log(`sign-channel: signed ${dir} with ${kid}, expires ${manifest.expiresAt}`);
