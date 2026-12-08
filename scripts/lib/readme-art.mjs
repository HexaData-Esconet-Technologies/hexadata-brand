// README artwork for the hosted channel: a hero banner (light and dark) and a palette bar, built from the SAME data as the
// package (palette, taglines, official logo files, the brand display font). Nothing here is typed by hand, so a brand change
// reaches the README on the next Pages deploy. GitHub strips CSS and web fonts from a README, so the typography is baked into
// SVG files that embed Space Grotesk as a data URI. The files are static: no script, no external request.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const luminance = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** Picks the palette text colour that reads best on a fill, and refuses anything below 4.5:1. */
const inkOn = (fill, palette) => {
  const best = [palette.obsidian, palette.white].map((c) => [c, ratio(c, fill)]).sort((a, b) => b[1] - a[1])[0];
  if (best[1] < 4.5) throw new Error(`readme-art: no brand text colour reaches 4.5:1 on ${fill}`);
  return best[0];
};
const png = (root, name) => {
  const buf = readFileSync(join(root, 'dist/logo', name));
  return { uri: `data:image/png;base64,${buf.toString('base64')}`, w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
};

export function readmeArt({ root, palette, taglines }) {
  const font = readFileSync(join(root, 'dist/css/fonts/space-grotesk-latin-wght-normal.woff2')).toString('base64');
  const face = `@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(data:font/woff2;base64,${font}) format("woff2")}`;
  const stack = '"Space Grotesk","Helvetica Neue",Arial,sans-serif';
  const W = 1280;
  const H = 440;
  const rule = [palette.cyan, palette.vividCerulean, palette.deepBlue];

  const hero = (tone) => {
    const dark = tone === 'dark';
    const bg = dark ? palette.obsidian : palette.white;
    const fg = dark ? palette.white : palette.obsidian;
    const sub = dark ? palette.grey : palette.deepBlue; // allowed pairs: grey on obsidian, deep blue on light
    const logo = png(root, `horizontal-primary-on-${tone}.png`);
    const lh = 84;
    const lw = Math.round((logo.w / logo.h) * lh);
    const segW = W / rule.length;
    const title = taglines.primary;
    const second = taglines.secondary;
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">HexaData: ${esc(title)} ${esc(second)}</title>
<desc id="d">The HexaData logo above the two brand taglines.</desc>
<defs><style>${face}.h{font-family:${stack};font-weight:700}.s{font-family:${stack};font-weight:400}</style></defs>
<rect width="${W}" height="${H}" fill="${bg}"/>
${rule.map((c, i) => `<rect x="${i * segW}" y="0" width="${segW}" height="10" fill="${c}"/>`).join('\n')}
<image x="${Math.round((W - lw) / 2)}" y="72" width="${lw}" height="${lh}" xlink:href="${logo.uri}"/>
<text class="h" x="${W / 2}" y="262" text-anchor="middle" font-size="76" letter-spacing="-1.5" fill="${fg}">${esc(title)}</text>
<text class="s" x="${W / 2}" y="332" text-anchor="middle" font-size="40" fill="${sub}">${esc(second)}</text>
<rect x="${W / 2 - 60}" y="372" width="120" height="6" fill="${palette.cyan}"/>
</svg>
`;
  };

  const names = { vividCerulean: 'Vivid Cerulean', deepBlue: 'Deep Blue' };
  const label = (k) => names[k] ?? k.charAt(0).toUpperCase() + k.slice(1);
  const keys = Object.keys(palette);
  const cw = 128;
  const bar = `<svg xmlns="http://www.w3.org/2000/svg" width="${cw * keys.length}" height="120" viewBox="0 0 ${cw * keys.length} 120" role="img" aria-labelledby="t d">
<title id="t">The HexaData palette</title>
<desc id="d">${esc(keys.map((k) => `${label(k)} ${palette[k]}`).join(', '))}</desc>
<defs><style>${face}.n{font-family:${stack};font-weight:700;font-size:15px}.x{font-family:${stack};font-weight:400;font-size:13px}</style></defs>
${keys
  .map((k, i) => {
    const ink = inkOn(palette[k], palette);
    return `<rect x="${i * cw + 0.5}" y="0.5" width="${cw - 1}" height="119" fill="${palette[k]}" stroke="${palette.grey}" stroke-width="1"/>
<text class="n" x="${i * cw + 14}" y="88" fill="${ink}">${esc(label(k))}</text>
<text class="x" x="${i * cw + 14}" y="106" fill="${ink}">${palette[k]}</text>`;
  })
  .join('\n')}
</svg>
`;
  return { 'readme/hero-light.svg': hero('light'), 'readme/hero-dark.svg': hero('dark'), 'readme/palette.svg': bar };
}
