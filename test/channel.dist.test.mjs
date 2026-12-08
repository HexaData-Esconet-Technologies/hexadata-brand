// Runs against the BUILT package (needs: build, build:fonts, build:logos). Part of `npm run test:dist`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { DEFAULT_MANIFEST } = await import(pathToFileURL(join(root, 'dist/core/index.js')).href);

test('channel build: v2 + immutable copy, hashed assets, unsigned preview without a key, refuses an unlisted key', async () => {
  const out = mkdtempSync(join(tmpdir(), 'hexa-channel-'));
  const run = (extra, env = {}) =>
    execFileSync(process.execPath, ['scripts/build-channel.mjs', '--out', out, ...extra], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  assert.match(run([]), /UNSIGNED \(preview only\)/);
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const expected = [
    'css/all.css',
    'css/fonts.css',
    'js/hexadata.js',
    'logo/horizontal-primary-on-light.png',
    'logo/favicon.ico',
    'fonts/ttf/SpaceGrotesk-Bold.ttf',
    'tokens.json',
    'manifest.unsigned.json',
    'integrity.json',
    'version.json',
    'LICENSE',
    'NOTICE',
    'BRAND-LICENSE.md',
    'readme/hero-light.svg',
    'readme/hero-dark.svg',
    'readme/palette.svg',
  ];
  for (const dir of ['v2', pkg.version]) for (const f of expected) assert.ok(existsSync(join(out, dir, f)), `${dir}/${f}`);
  // README artwork is static and self-contained: no script, no external request, and it carries the current taglines and palette.
  for (const f of ['hero-light', 'hero-dark', 'palette']) {
    const svg = readFileSync(join(out, `v2/readme/${f}.svg`), 'utf8');
    assert.ok(!/<script|onload=|javascript:/i.test(svg), `${f}: no script`);
    assert.deepEqual(
      [...svg.matchAll(/(?:href|src)="(https?:[^"]+)"/g)].map((m) => m[1]),
      [],
      `${f}: no external request`,
    );
    if (f !== 'palette') for (const t of Object.values(DEFAULT_MANIFEST.tokens.taglines)) assert.ok(svg.includes(t), `${f}: ${t}`);
    else for (const hex of Object.values(DEFAULT_MANIFEST.tokens.palette)) assert.ok(svg.includes(hex), `palette ${hex}`);
  }
  const integrity = JSON.parse(readFileSync(join(out, 'v2/integrity.json'), 'utf8'));
  assert.ok('css/all.css' in integrity.files && 'js/hexadata.js' in integrity.files);
  assert.ok(Object.values(integrity.files).every((v) => v.startsWith('sha384-')));
  assert.equal(JSON.parse(readFileSync(join(out, 'v2/version.json'), 'utf8')).signed, false);
  assert.ok(!readdirSync(join(out, 'v2')).includes('manifest.json'), 'an unsigned build must not publish manifest.json');
  const tokens = JSON.parse(readFileSync(join(out, 'v2/tokens.json'), 'utf8'));
  assert.equal(tokens.semantic.light.bg.hex, DEFAULT_MANIFEST.tokens.palette.white);

  // --require-signed must fail without a key; a key that is not in brand/keys.json must be refused (apps would reject it).
  assert.throws(() => run(['--require-signed']), /no signing key/);
  const pair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
  const jwk = JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey));
  assert.throws(() => run([], { HEXA_SIGNING_JWK: jwk }), /not listed in brand\/keys\.json/);
});

test('sign-channel: signs only a manifest that matches the committed brand and expires soon enough', async () => {
  const out = mkdtempSync(join(tmpdir(), 'hexa-sign-'));
  const pair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  const keys = join(mkdtempSync(join(tmpdir(), 'hexa-keys-')), 'keys.json'); // build-channel empties its out dir
  writeFileSync(keys, JSON.stringify({ keys: [{ kid: 'test', publicKey: jwk.x }] }));
  const node = (argv, env = {}) =>
    execFileSync(process.execPath, argv, {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, HEXA_SIGNING_JWK: '', ...env },
      stdio: 'pipe',
    });
  node(['scripts/build-channel.mjs', '--out', out]);
  const file = join(out, 'v2/manifest.unsigned.json');
  const good = readFileSync(file, 'utf8');
  const sign = () =>
    node(['scripts/sign-channel.mjs', '--dir', out, '--keys', keys, '--require-signed'], { HEXA_SIGNING_JWK: JSON.stringify(jwk) });

  for (const change of [
    (m) => (m.tokens.palette.cyan = '#123456'),
    (m) => (m.expiresAt = '2099-01-01T00:00:00Z'),
    (m) => delete m.expiresAt,
  ]) {
    const bad = JSON.parse(good);
    change(bad);
    writeFileSync(file, JSON.stringify(bad));
    assert.throws(sign, /REFUSING TO SIGN/);
  }
  writeFileSync(file, good);
  assert.throws(() => node(['scripts/sign-channel.mjs', '--dir', out, '--require-signed']), /no signing key/);
  assert.match(sign(), /signed/);
  assert.ok(!existsSync(file));
  assert.equal(JSON.parse(readFileSync(join(out, 'v2/version.json'), 'utf8')).signed, true);
  assert.match(node(['scripts/manifest-tool.mjs', 'verify', join(out, 'v2/manifest.json'), 'test', jwk.x]), /"revision"/);
});

test('the npm tarball never contains the staged platform packages', () => {
  execFileSync(process.execPath, ['scripts/build-platforms.mjs'], { cwd: root, stdio: 'pipe' });
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const [{ files, size }] = JSON.parse(
    execFileSync(npm, ['pack', '--dry-run', '--json', '--ignore-scripts'], {
      cwd: root,
      encoding: 'utf8',
      shell: process.platform === 'win32',
      stdio: 'pipe',
    }),
  );
  assert.deepEqual(
    files.filter((f) => f.path.startsWith('dist/platforms/')),
    [],
  );
  assert.ok(size < 5_000_000, `tarball is ${size} bytes`);
});

test('every platform package that carries the fonts carries their licences and the NOTICE', () => {
  execFileSync(process.execPath, ['scripts/build-platforms.mjs'], { cwd: root, stdio: 'pipe' });
  const licences = readdirSync(join(root, 'brand/fonts/licenses')).sort();
  for (const [pkg, dir] of [
    ['python', 'src/hexadata_brand/assets/licenses'],
    ['flutter', 'licenses'],
    ['swift', 'Sources/HexaDataBrand/Resources/licenses'],
    ['android', 'hexadata-brand/src/main/assets/licenses'],
    ['office', 'fonts/licenses'],
  ]) {
    assert.deepEqual(readdirSync(join(root, 'dist/platforms', pkg, dir)).sort(), licences, pkg);
  }
  for (const pkg of ['python', 'flutter', 'swift', 'android', 'office', 'email', 'print', 'adobe'])
    for (const f of ['LICENSE', 'NOTICE', 'BRAND-LICENSE.md']) assert.ok(existsSync(join(root, 'dist/platforms', pkg, f)), `${pkg}/${f}`);
});
