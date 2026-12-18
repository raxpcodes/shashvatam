// Writes dist/sw.js from src/pwa/sw.js after each build, with the build's hash and precache list.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

export default function pwa() {
  return {
    name: 'shashvatam-pwa',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        const files = walk(root).map((p) => '/' + relative(root, p).split(sep).join('/')).filter((f) => f !== '/sw.js').sort();
        const template = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
        const hash = createHash('sha256').update(template);
        for (const f of files) hash.update(f).update(readFileSync(join(root, f)));
        const version = hash.digest('hex').slice(0, 12);
        const precache = [
          '/', '/offline/', '/khoj/',
          '/paper.webp', '/fit-verse.js', '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png', '/splash/sitaram-krida.webp',
          ...files.filter((f) => f.startsWith('/_astro/') && /\.(css|js|woff2)$/.test(f)),
        ];
        const missing = precache.filter((p) => !files.includes(p.endsWith('/') ? p + 'index.html' : p));
        if (missing.length) throw new Error('sw precache: missing ' + missing.join(', '));
        const src = template
          .replace("'__VERSION__'", JSON.stringify(version))
          .replace('__PRECACHE__', JSON.stringify(precache, null, 2));
        writeFileSync(join(root, 'sw.js'), src);
        console.log(`[pwa] sw.js ${version}, ${precache.length} files precached`);
      },
    },
  };
}
