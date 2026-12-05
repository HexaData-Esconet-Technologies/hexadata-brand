// Keeps adobe/STATE.json honest: the Adobe Express brand must be updated whenever the generated payload changes.
//   node scripts/adobe-state.mjs record   after updating the Express brand, record the payload fingerprint
//   node scripts/adobe-state.mjs check    fail if the brand changed since the last recorded update
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const payload = JSON.parse(readFileSync(join(root, 'adobe/sync-payload.json'), 'utf8'));
// The package version alone must not force an update: fingerprint only the brand content.
const brand = { ...payload };
delete brand.$generated;
delete brand.version;
const hash = createHash('sha256').update(JSON.stringify(brand)).digest('hex').slice(0, 16);
const statePath = join(root, 'adobe/STATE.json');
const state = JSON.parse(readFileSync(statePath, 'utf8'));
const mode = process.argv[2];

if (mode === 'record') {
  writeFileSync(statePath, `${JSON.stringify({ ...state, syncedRevision: payload.revision, payloadHash: hash }, null, 2)}\n`);
  console.log(`adobe: recorded revision ${payload.revision}, payload ${hash}`);
} else if (mode === 'check') {
  if (state.payloadHash !== hash) {
    console.error(
      `adobe: the Adobe Express brand is out of date (recorded ${state.payloadHash || 'never'}, brand is ${hash}). Update it (see adobe/README.md), then: npm run adobe:record`,
    );
    process.exit(1);
  }
  console.log(`adobe: ok (revision ${state.syncedRevision}, payload ${hash})`);
} else {
  console.error('usage: node scripts/adobe-state.mjs record|check');
  process.exit(2);
}
