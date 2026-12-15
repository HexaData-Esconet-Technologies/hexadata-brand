// MP4 of the proposed motions (src/graphics, see docs/GRAPHICS-PROPOSAL.md), for social channels.
// Usage: npm run build:logos && npm run build:motion   (writes motion-out/*.mp4)
//
// Frames are stepped, not screen-recorded, so the same source always gives the same video. ffmpeg comes from the
// ffmpeg-static development dependency; CI installs with --ignore-scripts and never downloads it. After a fresh
// `npm ci --ignore-scripts`, run `npm rebuild ffmpeg-static` once.
/* global document */ // used inside page.evaluate, which runs in the browser
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { chromium } from 'playwright';
import { DEFAULT_TAGLINES } from '../src/core/tokens.ts';
import * as g from '../src/graphics/index.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'motion-out');
const logo = join(root, 'dist/logo/horizontal-primary-on-dark.png');
const SIZE = 1080;
const FPS = 30;
const HOLD_MS = 2500; // the finished still stays on screen
const MIN_MS = 4000;

if (!existsSync(logo)) throw new Error('dist/logo is missing: run `npm run build:logos` first');
if (!ffmpeg || !existsSync(ffmpeg)) throw new Error('ffmpeg is missing: run `npm rebuild ffmpeg-static`');

const p = g.paint('dark');
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const font = (family, file) => `@font-face{font-family:'${family}';src:url(${data(join(root, 'brand/fonts/ttf', file), 'font/ttf')})}`;

const rack = () => {
  const width = 760;
  const units = [4, 1, 2, 1];
  const unit = g.unitFor(width);
  const height = units.reduce((sum, u) => sum + u, 0) * unit;
  return (
    '<div class="row">' +
    g.scaleEdge({ height, unit, paint: p }) +
    g.rackStack({ width, units, paint: p, motion: true, lit: true }) +
    '</div>'
  );
};

// Illustrative topology, not a particular product.
const lanes = () =>
  g.blockDiagram({
    width: 904,
    height: 422,
    size: 36,
    paint: p,
    motion: true,
    nodes: [
      { id: 'cpu', x: 312, y: 0, width: 280, height: 76, label: 'Processor' },
      { id: 'sw', x: 312, y: 150, width: 280, height: 70, label: 'PCIe switch', accent: true },
      ...[0, 1, 2, 3].map((i) => ({ id: `gpu${i}`, x: i * 248, y: 320, width: 160, height: 100, label: 'GPU' })),
    ],
    links: [{ from: 'cpu', to: 'sw', kind: 'shared' }, ...[0, 1, 2, 3].map((i) => ({ from: 'sw', to: `gpu${i}` }))],
  }) + '<p class="note">Illustrative</p>';

// Headlines are from posts approved on 2026-12-10.
const SCENES = [
  { name: 'rack-seating', headline: 'New is not the same as proven.', drawing: rack },
  { name: 'line-draw-on', headline: 'A switch is a trade-off.', drawing: lanes },
];

const page = ({ headline, drawing }) =>
  `<!doctype html><meta charset="utf-8"><style>${font('JetBrains Mono', 'JetBrainsMono-Regular.ttf')}${font('Space Grotesk', 'SpaceGrotesk-SemiBold.ttf')}${g.MOTION_CSS}
body{margin:0;width:${SIZE}px;height:${SIZE}px;overflow:hidden;position:relative;background:${p.ground};color:${p.line};font-family:'Space Grotesk',sans-serif}
.logo{position:absolute;left:88px;top:80px;width:300px}h1{position:absolute;left:88px;top:212px;margin:0;width:904px;font-size:56px}
main{position:absolute;left:88px;top:340px}svg{display:block}.row{display:flex;gap:10px;align-items:flex-start}.row>svg{flex:none}
.note{margin:24px 0 0;font:30px 'JetBrains Mono',monospace}.tag{position:absolute;left:88px;bottom:76px;margin:0;font-size:34px;color:${p.accent}}</style>
<img class="logo" src="${data(logo, 'image/png')}" alt=""><h1>${headline}</h1><main>${drawing()}</main><p class="tag">${DEFAULT_TAGLINES.primary}</p>`;

async function encode(tab, file, frames) {
  const encoder = spawn(
    ffmpeg,
    // prettier-ignore
    ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
     '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', file],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const closed = once(encoder, 'close');
  for (let i = 0; i < frames; i++) {
    await tab.evaluate(
      (ms) => {
        for (const animation of document.getAnimations()) {
          animation.pause();
          animation.currentTime = ms;
        }
      },
      (i * 1000) / FPS,
    );
    if (!encoder.stdin.write(await tab.screenshot())) await once(encoder.stdin, 'drain');
  }
  encoder.stdin.end();
  const [code] = await closed;
  if (code !== 0) throw new Error(`ffmpeg exited with ${code} for ${file}`);
}

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const scene of SCENES) {
    const html = join(out, `${scene.name}.html`);
    writeFileSync(html, page(scene));
    const tab = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
    await tab.goto(pathToFileURL(html).href);
    await tab.evaluate(() => document.fonts.ready);
    const motionMs = await tab.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => a.effect.getComputedTiming().endTime)));
    if (motionMs === 0) throw new Error(`${scene.name}: nothing to animate`);
    const frames = Math.ceil((Math.max(motionMs + HOLD_MS, MIN_MS) * FPS) / 1000);
    const file = join(out, `${scene.name}.mp4`);
    await encode(tab, file, frames);
    await tab.close();
    rmSync(html);
    console.log(`${scene.name}.mp4: ${(frames / FPS).toFixed(1)} s, motion ${(motionMs / 1000).toFixed(2)} s`);
  }
} finally {
  await browser.close();
}
