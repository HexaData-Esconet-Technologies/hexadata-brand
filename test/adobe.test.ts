import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { toAse } from '../scripts/lib/ase.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const json = (f: string) => JSON.parse(readFileSync(`${root}/${f}`, 'utf8'));

test('the Adobe payload carries the brand colours, fonts and logo fingerprints', () => {
  const payload = json('adobe/sync-payload.json');
  const golden = json('figma/sync-payload.json');
  assert.deepEqual(payload.colors, Object.fromEntries(Object.entries(golden.colors).map(([k, v]) => [k, (v as { hex: string }).hex])));
  assert.deepEqual(payload.fonts, golden.fonts);
  assert.deepEqual(
    payload.logos,
    json('brand/logo/logo.json').variants.map((v: { id: string; sha256: string }) => ({ id: v.id, sha256: v.sha256 })),
  );
});

test('the swatch export is a well-formed ASE file with every colour', () => {
  const { colors } = json('adobe/sync-payload.json') as { colors: Record<string, string> };
  const ase: Buffer = toAse('HexaData', colors);
  assert.equal(ase.toString('ascii', 0, 4), 'ASEF');
  assert.equal(ase.readUInt32BE(4), 0x00010000);
  assert.equal(ase.readUInt32BE(8), Object.keys(colors).length + 2);
  const found: Record<string, string> = {};
  let at = 12;
  while (at < ase.length) {
    const type = ase.readUInt16BE(at);
    const length = ase.readUInt32BE(at + 2);
    if (type === 0x0001) {
      const chars = ase.readUInt16BE(at + 6);
      const label = Buffer.from(ase.subarray(at + 8, at + 8 + (chars - 1) * 2))
        .swap16()
        .toString('utf16le');
      const values = at + 8 + chars * 2;
      assert.equal(ase.toString('ascii', values, values + 4), 'RGB ');
      found[label] = `#${[4, 8, 12]
        .map((o) =>
          Math.round(ase.readFloatBE(values + o) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')}`.toUpperCase();
    }
    at += 6 + length;
  }
  assert.equal(at, ase.length);
  assert.deepEqual(found, colors);
  assert.throws(() => toAse('x', { bad: 'red' }), /not #RRGGBB/);
});
