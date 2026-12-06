/**
 * LICENSES/ (REUSE layout): one file per identifier in the package licence expression, copied from the existing texts so
 * they cannot drift. REUSE.toml maps paths to those identifiers.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function emitLicenses(root: string, header: string, write: (rel: string, content: string) => void): void {
  const read = (f: string): string => readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n');
  write('LICENSES/Apache-2.0.txt', read('LICENSE'));
  const ofl = read('brand/fonts/licenses/inter-tight-OFL.txt');
  const start = ofl.indexOf('This Font Software is licensed under');
  if (start < 0) throw new Error('licenses: cannot find the OFL text');
  write('LICENSES/OFL-1.1.txt', ofl.slice(start));
  const policy = read('BRAND-LICENSE.md').split('<!-- public-end -->')[0] ?? '';
  write('LICENSES/LicenseRef-HexaData-Brand.md', `<!-- ${header} -->\n\n${policy.trimEnd()}\n`);
}
