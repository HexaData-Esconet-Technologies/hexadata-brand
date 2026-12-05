// Fails while there is still time to act if the LIVE signed manifest or security.txt is close to expiry. Needs the network,
// so CI runs it only on its weekly schedule.
//   node scripts/check-expiry.mjs [--days 60]
import { readFileSync } from 'node:fs';

const at = process.argv.indexOf('--days');
const days = Number(at > 0 ? process.argv[at + 1] : 60);
const { origin } = JSON.parse(readFileSync(new URL('../brand/content.json', import.meta.url), 'utf8'));

const get = async (path) => {
  const res = await fetch(`${origin}/${path}`, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'expiry-check' } });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.text();
};

const envelope = JSON.parse(await get('v2/manifest.json'));
const manifest = JSON.parse(Buffer.from(envelope.payload, 'base64url').toString('utf8'));
const securityTxt = /^Expires:\s*(\S+)/m.exec(await get('.well-known/security.txt'))?.[1];

let failed = false;
for (const [name, expires] of [
  ['signed manifest', manifest.expiresAt],
  ['security.txt', securityTxt],
]) {
  const left = Math.floor((Date.parse(expires) - Date.now()) / 86_400_000);
  const ok = left >= days;
  failed ||= !ok;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: expires ${expires} (${left} days left, minimum ${days})`);
}
if (failed) {
  console.error('expiry-check: run the Pages workflow to renew (it re-signs the manifest and rebuilds security.txt).');
  process.exit(1);
}
