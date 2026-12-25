// After `astro build`: copy the esbuild tool scripts (.tooljs/_astro/t, from scripts/tool-js.mjs) into dist,
// and point each page straight at its tool's file instead of the one-line Rollup stub that imports it
// (see toolScripts() in astro.config.mjs). The stubs are then deleted, so a tool page loads one script, not two.
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

if (!existsSync('.tooljs/_astro/t')) { console.log('tool-js-finish: no .tooljs (nothing to do)'); process.exit(0); }
cpSync('.tooljs/_astro/t', 'dist/_astro/t', { recursive: true });

const stubs = new Map(); // "/_astro/<stub>.js" -> "/_astro/t/<file>.js"
for (const f of readdirSync('dist/_astro')) {
  if (!f.endsWith('.js')) continue;
  const p = join('dist/_astro', f);
  if (statSync(p).size > 200) continue;
  const m = readFileSync(p, 'utf8').trim().match(/^import\s*"(\/_astro\/t\/[^"]+\.js)";?$/);
  if (m) stubs.set(`/_astro/${f}`, m[1]);
}

let pages = 0, swaps = 0;
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== '_astro') walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    const s = readFileSync(p, 'utf8');
    if (!s.includes('/_astro/')) continue;
    let n = 0;
    const out = s.replace(/src="(\/_astro\/[^"]+\.js)"/g, (all, src) => (stubs.has(src) ? (n++, `src="${stubs.get(src)}"`) : all));
    if (n) { writeFileSync(p, out); pages++; swaps += n; }
  }
};
walk('dist');
for (const s of stubs.keys()) rmSync(join('dist', s));
console.log(`tool-js-finish: ${readdirSync('dist/_astro/t').length} esbuild files copied, ${stubs.size} stubs replaced in ${pages} pages (${swaps} script tags)`);
