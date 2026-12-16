// Turns intake.txt into one Markdown file per verse in src/content/verses.
// Blocks are separated by a line with three dashes (---).
// Each block: "key: value" lines (type, title, source, kand, location, deity, themes, meaning, note, favourite),
// then the verse lines in Devanagari. Only "type" and the verse lines are required.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const KEYS = ['type', 'title', 'source', 'kand', 'location', 'deity', 'themes', 'meaning', 'note', 'favourite', 'order'];
const LISTS = ['deity', 'themes'];
const src = readFileSync('intake.txt', 'utf8');
const blocks = src.split(/^---\s*$/m).map((b) => b.trim()).filter(Boolean);
let added = 0;

for (const block of blocks) {
  const meta = {}; const lines = [];
  for (const raw of block.split('\n')) {
    const line = raw.trim(); if (!line || line.startsWith('#')) continue;
    const m = line.match(/^([a-z]+)\s*:\s*(.+)$/);
    if (m && KEYS.includes(m[1])) meta[m[1]] = m[2].trim(); else lines.push(line);
  }
  if (!meta.type || !lines.length) { console.warn('Skipped a block without type or verse text:\n' + block.slice(0, 80)); continue; }
  meta.title ??= lines[0].replace(/\s*[।॥].*$/, '');
  const id = (meta.id ?? `${meta.type}-${Date.now().toString(36)}-${added}`);
  const file = `src/content/verses/${id}.md`;
  if (existsSync(file)) continue;
  const fm = Object.entries(meta).map(([k, v]) => {
    if (LISTS.includes(k)) return `${k}: [${v.split(/[,،]/).map((s) => s.trim()).filter(Boolean).join(', ')}]`;
    if (k === 'favourite') return `${k}: ${/^(true|yes|हाँ)$/i.test(v)}`;
    return `${k}: ${JSON.stringify(v)}`;
  });
  writeFileSync(file, `---\n${fm.join('\n')}\n---\n${lines.join('\n')}\n`);
  added++;
}
console.log(`Added ${added} verse(s). Now clear intake.txt.`);
