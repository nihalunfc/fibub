// Search checks over the built site (dist/), run by `npm test` after `npm run build`. Every page that search
// engines may index must have its own <title> and description, a canonical link, an og:image that exists and
// valid JSON-LD; no two indexable pages may share a title; and no link inside the site may point at a page
// that was not built. Pages with noindex or a canonical link to another page are left out of the duplicate check.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { builtCard } from './lib/built-card.mjs';
import { join } from 'node:path';

const DIST = 'dist';
if (!existsSync(DIST)) { console.log('seo-dist: no dist/ (run npm run build first); skipped'); process.exit(0); }
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f === 'index.html') pages.push(p); } })(DIST);
const urlOf = (p) => '/' + p.slice(DIST.length + 1).replace(/index\.html$/, '');
const built = new Set(pages.map(urlOf));
const bad = [];
const titles = new Map();
const links = new Map(); // target -> first page that links to it
for (const p of pages) {
  const u = urlOf(p);
  const h = readFileSync(p, 'utf8');
  if (/http-equiv="refresh"/i.test(h)) continue;
  for (const m of h.matchAll(/<a\b[^>]*?\shref="(\/[^"#?]*)/g)) if (!links.has(m[1])) links.set(m[1], u);
  if (/<meta name="robots" content="[^"]*noindex/.test(h)) continue;
  const canon = h.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!canon) { bad.push(`${u}: no canonical link`); continue; }
  if (!/<meta name="description" content="[^"]+"/.test(h)) bad.push(`${u}: no meta description`);
  const og = h.match(/<meta property="og:image" content="https:\/\/fibub\.com(\/[^"]*)"/)?.[1];
  if (!og) bad.push(`${u}: no og:image`); else if (!builtCard(og)) bad.push(`${u}: og:image ${og} does not exist`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { bad.push(`${u}: JSON-LD does not parse`); } }
  if (canon !== `https://fibub.com${u}`) continue;
  const t = h.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  if (titles.has(t)) bad.push(`${u}: same <title> as ${titles.get(t)} ("${t}"); set seoTitle on one`);
  else titles.set(t, u);
}
for (const [l, from] of links) {
  if (built.has(l) || /\.[a-z0-9]+$/i.test(l) || /^\/(api|cdn-cgi)\//.test(l) || existsSync(join(DIST, l))) continue;
  bad.push(`${from}: links to ${l}, which is not a page on the site`);
}
if (bad.length) { console.error(`seo-dist: ${bad.length} problem(s)\n` + bad.slice(0, 40).join('\n')); process.exit(1); }
console.log(`seo-dist: ${pages.length} pages, ${titles.size} indexable titles all different, ${links.size} internal links all built`);
