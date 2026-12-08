/**
 * README.md facts that change with a release or come from brand/: the hero and palette images, the status line, the install
 * command, the pinned-script example and the CSP sentence. The prose stays hand-written; only text between
 * `<!-- hd:begin NAME -->` and `<!-- hd:end NAME -->` is replaced, so a release bump or a brand change cannot leave the README stale
 * (`generate:check` fails on drift and `test/docs.test.ts` checks every block exists).
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Ctx, Tokens } from '../types.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function emit(t: Tokens, { write }: Ctx): void {
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { version: string; repository: { url: string } };
  const repo = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
  const v = pkg.version;
  const art = (file: string): string => `${t.origin}/v2/readme/${file}`;
  const palette = Object.entries(t.palette)
    .map(([k, hex]) => `${k} ${hex}`)
    .join(', ');

  const blocks: Record<string, string> = {
    hero: `
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${art('hero-dark.svg')}">
    <img src="${art('hero-light.svg')}" alt="HexaData ${esc(t.descriptor)}. ${esc(t.taglines.primary)} ${esc(t.taglines.secondary)}" width="100%">
  </picture>
</p>
`,
    palette: `
<p align="center">
  <img src="${art('palette.svg')}" alt="The HexaData palette: ${esc(palette)}" width="100%">
</p>
`,
    status: `v${v} is released ([release notes](${repo}/releases/tag/v${v})).`,
    install: `

\`\`\`bash
npm install @hexadata/brand        # only after npm publishing is switched on (not published yet)
npm install ${repo}/releases/download/v${v}/hexadata-brand-${v}.tgz   # current release
\`\`\`

`,
    pinned: `

\`\`\`html
<script
  src="${t.origin}/${v}/js/hexadata.js"
  integrity="sha384-…the value of js/hexadata.js in /${v}/integrity.json"
  crossorigin="anonymous"
></script>
\`\`\`

`,
    csp: `(\`${t.origin}/${v}/\`)`,
  };

  const text = readFileSync(resolve(root, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  const seen = new Set<string>();
  const out = text.replace(/<!-- hd:begin (\w+) -->([\s\S]*?)<!-- hd:end \1 -->/g, (_m, name: string) => {
    const body = blocks[name];
    if (body === undefined) throw new Error(`readme: unknown generated block "${name}"`);
    seen.add(name);
    return `<!-- hd:begin ${name} -->${body}<!-- hd:end ${name} -->`;
  });
  const missing = Object.keys(blocks).filter((k) => !seen.has(k));
  if (missing.length) throw new Error(`readme: README.md has no generated block for: ${missing.join(', ')}`);
  write('README.md', out);
}
