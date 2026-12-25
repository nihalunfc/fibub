// Brings a finished ArticlePipeline02 article into the Blog as a Canada by the numbers article:
//   node scripts/import-canada.mjs <article folder> [--published YYYY-MM-DD]
// Reads article.md (front matter and text) and the PNGs it uses, and writes
//   src/blog/canada/<slug>.md, src/blog/canada/img/<slug>/<chart>.png and public/og/blog/canada-<slug>.png.
// The page adds the title, byline, thumbnail, author note and structured data itself, so those parts of
// article.md are left out. A "My take" that is still a draft is left out too: only its author can write it.
// Charts get the fibub.com mark in the bottom right corner (every plot carries it; nihal, 2026-11-16).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { published: { type: 'string' } } });
const dir = positionals[0];
const stop = (m) => { console.error(`import-canada: ${m}`); process.exit(1); };
if (!dir || !existsSync(join(dir, 'article.md'))) stop('give the folder that holds article.md');
if (values.published && !/^\d{4}-\d{2}-\d{2}$/.test(values.published)) stop('--published must be YYYY-MM-DD');

const [, fm, ...rest] = readFileSync(join(dir, 'article.md'), 'utf8').split(/^---[ \t]*$/m);
const field = (k) => { const v = fm.match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm'))?.[1].trim() ?? ''; return /^".*"$/.test(v) ? JSON.parse(v) : v; };
const need = (k) => field(k) || stop(`article.md needs ${k}:`);
const title = need('headline'), slug = need('slug'), summary = need('meta_description');
if (!/^[a-z0-9-]+$/.test(slug)) stop(`slug "${slug}" may only use a-z, 0-9 and -`);
const topic = field('topic') || field('category').split('>').pop().trim() || stop('article.md needs topic:');
// The pipeline writes this topic without its comma.
const topicName = topic === 'Power BI SQL and Excel' ? 'Power BI, SQL and Excel' : topic;
const tools = field('tools').match(/[a-z0-9-]+/g) ?? [];
let seoTitle = field('seo_title');
if (seoTitle.length > 60) {
  const head = seoTitle.split(/:\s/)[0];
  if (head.length > 60) stop(`seo_title is ${seoTitle.length} characters; 60 at most`);
  console.warn(`seo_title is ${seoTitle.length} characters, so only "${head}" is used`);
  seoTitle = head;
}

let body = rest.join('---').trim()
  .replace(/^# .*\n+/, '')                       // the title
  .replace(/^\*By .*\*\n+/, '')                // the byline
  .replace(/\n+(?:---|\*\*\*)\s*\n+\*[^\n]*\*\s*$/, '\n'); // the closing author note
body = body.split(/^(?=## )/m).filter((s) => {
  const draft = /^## My take/.test(s) && /\[draft/i.test(s);
  if (draft) console.warn('"My take" is still a draft, so it is left out');
  return !draft;
}).join('');
if (/\[draft/i.test(body)) stop('the text still has a [Draft] note');

const imgDir = `src/blog/canada/img/${slug}`;
const pics = [...body.matchAll(/!\[[^\]]*\]\(([^)]+\.png)\)/g)].map((m) => basename(m[1]));
mkdirSync(imgDir, { recursive: true });
for (const p of pics) {
  const img = sharp(join(dir, p));
  const { width, height } = await img.metadata();
  const size = Math.round(width / 55);
  const mark = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><text x="${width - 14}" y="${height - 12}" text-anchor="end" font-family="Inter, Arial, Helvetica, sans-serif" font-weight="700" font-size="${size}" fill="#0a0a0a" fill-opacity="0.5">fibub.com</text></svg>`;
  await img.composite([{ input: Buffer.from(mark) }]).png({ palette: true, quality: 95 }).toFile(join(imgDir, p));
}
body = body.replace(/(!\[[^\]]*\]\()([^)]+\.png)\)/g, (_, a, f) => `${a}./img/${slug}/${basename(f)})`);
copyFileSync(join(dir, field('featured_image') || 'thumbnail-1200x675.png'), `public/og/blog/canada-${slug}.png`);

const q = JSON.stringify;
const today = new Date().toISOString().slice(0, 10);
const out = `src/blog/canada/${slug}.md`;
writeFileSync(out, `---
title: ${q(title)}
summary: ${q(summary)}
${seoTitle ? `seoTitle: ${q(seoTitle)}\n` : ''}topic: ${q(topicName)}
imageAlt: ${q(need('featured_image_alt'))}
tools: [${tools.join(', ')}]
updated: ${today}
${values.published ? `published: ${values.published}\n` : ''}---

${body.trim()}
`);
console.log(`${out} (${body.split(/\s+/).length} words, ${pics.length} charts)`);
