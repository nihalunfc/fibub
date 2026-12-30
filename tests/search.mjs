// Checks the site-wide search (src/lib/search.ts) against the built lists. Run `npm run build` first.
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
const dir = mkdtempSync(join(tmpdir(), 'fibub-search-'));
await build({ entryPoints: ['src/lib/search.ts'], outfile: join(dir, 's.mjs'), format: 'esm', bundle: true, logLevel: 'error' });
const { search, suggest, sure, jobFor } = await import(join(dir, 's.mjs'));
rmSync(dir, { recursive: true });

const list = JSON.parse(readFileSync('dist/tools.json', 'utf8')), data = JSON.parse(readFileSync('dist/search.json', 'utf8'));
const byId = new Map(list.map((e) => [e.id, e]));
for (const [p, id] of data.s) (byId.get(id).j ??= []).push(p);
const ids = (q) => search(list, q).hits.map((e) => e.id);
const top = (q, n) => ids(q).slice(0, n);

// Every phrase we suggest finds its own tool first.
const off = data.s.filter(([p, id]) => top(p, 1)[0] !== id).map(([p, id]) => `${p}: ${top(p, 1)[0]}, not ${id}`);
check(!off.length, `search: all ${data.s.length} suggested phrases find their tool first ${off.join('; ')}`);
check(new Set(data.s.map(([p]) => p)).size === data.s.length, 'search: no phrase is listed twice');

check(['merge-documents', 'organise-pdf', 'compress-file', 'sign-pdf'].every((id) => top('pdf', 8).includes(id)), `search "pdf": the main PDF tools come first (${top('pdf', 8).join(', ')})`);
check(sure(search(list, 'pdf'), 'pdf') === null, 'search "pdf": Enter does not jump to one tool');
{
  const s = suggest(data, 'pdf');
  check(s.cats[0]?.u === '/documents/pdf/' && s.phrases.includes('merge pdf') && s.phrases.includes('compress pdf'), 'search "pdf": suggests PDF tools, merge pdf and compress pdf');
  check(suggest(data, 'comp').phrases.includes('compress pdf') && suggest(data, 'c').phrases.length === 0, 'search: suggests from an unfinished word, not from one letter');
}
check(sure(search(list, '#T3'), '#T3')?.id === 'zip-checker' && sure(search(list, 't3'), 't3')?.id === 'zip-checker', 'search: "#T3" and "t3" open that tool');
check(ids('#3').length === 1 && ids('#3')[0] === 'zip-checker', 'search: "#3" still finds old number 3');
check(sure(search(list, 'weekly planner'), 'weekly planner')?.id === 'planner', 'search: an exact name opens its tool');
{
  const f = search(list, 'comprss pdf');
  check(f.fixed === 'compress pdf' && f.hits[0].id === 'compress-file' && sure(f, 'comprss pdf') === null, 'search: "comprss pdf" is read as compress pdf');
}
check(top('how to make a qr code for free', 1)[0] === 'qr-code-generator', 'search: filler words are ignored');
check(ids('split a bill with friends').slice(0, 3).includes('bill-splitter'), 'search: one unknown word does not hide the right tool');
check(top('shrink picture', 3).includes('compress-file') || top('shrink picture', 3).includes('image-resizer'), 'search: other words for the same thing work');
check(jobFor(byId.get('organise-pdf'), 'split pdf') === 'split pdf' && jobFor(byId.get('organise-pdf'), 'organise pdf') === undefined, 'search: says why a tool with another name is listed');
check(ids('qqqq').length === 0 && ids('').length === 0 && ids('   ').length === 0, 'search: nothing for nonsense or an empty box');
{
  const t = performance.now(); for (const q of ['p', 'pd', 'pdf', 'calculatr', 'image to']) search(list, q);
  const ms = performance.now() - t; check(ms < 1000, `search: five searches of ${list.length} tools in ${Math.round(ms)} ms`);
}
check(data.c.length === 20 && data.c.every((c) => c.t >= 4), `search: 20 categories, each with tools (${data.c.map((c) => `${c.n} ${c.t}`).join(', ')})`);
if (failures) { console.log(`${failures} search checks failed`); process.exit(1); }
