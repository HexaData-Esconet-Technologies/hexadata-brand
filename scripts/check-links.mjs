// Checks that external links in tracked Markdown still respond. Needs the network, so CI runs it only on its weekly schedule.
//   node scripts/check-links.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const files = execFileSync('git', ['ls-files', '*.md'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
const links = new Map();
for (const file of files) {
  const text = readFileSync(`${root}/${file}`, 'utf8')
    .replace(/^```[\s\S]*?^```/gm, '')
    .replace(/`[^`\n]*`/g, '');
  // Markdown links and images, reference definitions and <autolinks>: not example URLs written in code.
  for (const m of text.matchAll(/\]\((https?:\/\/[^)\s]+)|<(https?:\/\/[^>\s]+)>|^\[[^\]]+\]:\s*(https?:\/\/\S+)/gm)) {
    links.set(m[1] ?? m[2] ?? m[3], file);
  }
}

const status = async (url) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'link-check' } });
      await res.body?.cancel();
      if (res.status < 500 || attempt === 3) return res.status;
    } catch (e) {
      if (attempt === 3) return e.name;
    }
  }
};

const broken = [];
for (const [url, file] of links) {
  const code = await status(url);
  // 403 and 429 mean "not for robots", not "gone".
  if (!(typeof code === 'number' && (code < 400 || code === 403 || code === 429))) broken.push(`${code} ${url} (${file})`);
}
if (broken.length) {
  console.error(`links: ${broken.length} broken\n - ${broken.join('\n - ')}`);
  process.exit(1);
}
console.log(`links: ok (${links.size} external links in ${files.length} files)`);
