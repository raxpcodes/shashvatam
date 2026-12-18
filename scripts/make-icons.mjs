// Renders the app icons (public/icons/) from the favicon's flame-leaf on the parchment texture.
// Run: node scripts/make-icons.mjs   (needs Playwright with Chromium)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // the globally installed Playwright
import { readFileSync, mkdirSync } from 'node:fs';

const paper = 'data:image/webp;base64,' + readFileSync(new URL('../public/paper.webp', import.meta.url)).toString('base64');
const out = new URL('../public/icons/', import.meta.url);
mkdirSync(out, { recursive: true });

// The favicon's leaf (32-unit box), drawn at `scale` of the icon's height, centred.
const leaf = (scale) => `<svg viewBox="12 5 8 22" style="height:${scale * 100}%;filter:drop-shadow(0 .004em .01em rgba(80,30,10,.25))" xmlns="http://www.w3.org/2000/svg"><path d="M16 5c-4 4-4 12 0 22 4-10 4-18 0-22z" fill="#a3301c"/></svg>`;

const icons = [
  { file: 'icon-192.png', size: 192, round: true, scale: 0.66 },
  { file: 'icon-512.png', size: 512, round: true, scale: 0.66 },
  { file: 'icon-maskable-512.png', size: 512, round: false, scale: 0.5 },
  { file: 'apple-touch-icon.png', size: 180, round: false, scale: 0.6 },
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const i of icons) {
  await page.setViewportSize({ width: i.size, height: i.size });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">
    <div style="width:${i.size}px;height:${i.size}px;display:grid;place-items:center;overflow:hidden;
      border-radius:${i.round ? i.size * 6 / 32 : 0}px;
      background:radial-gradient(circle at 50% 45%, rgba(251,241,211,.55), rgba(233,207,142,.35) 75%), #f1e6cc url('${paper}') center / cover;
      box-shadow:inset 0 0 ${i.size * 0.08}px rgba(160,110,40,.28)">${leaf(i.scale)}</div></body></html>`);
  await page.waitForTimeout(100);
  await page.screenshot({ path: new URL(i.file, out).pathname, omitBackground: true });
}
await browser.close();
console.log('icons written to public/icons/');
