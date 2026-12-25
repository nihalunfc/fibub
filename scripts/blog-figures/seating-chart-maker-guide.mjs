// Figure for src/blog/guides/seating-chart-maker.md, made with the Seating chart maker's own seating (src/lib/docs/seating.ts:
// parseGuests, parseApart, emptyPlan, autoSeat, conflicts).
// Run: node scripts/blog-figures/seating-chart-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { register } from 'node:module';
// seating.ts imports a neighbour without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const S = await import('../../src/lib/docs/seating.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/seating-chart-maker.md', import.meta.url);
const names = (plan, g) => plan.tables.map((t) => t.filter((i) => i !== null).map((i) => g[i].name).join(' '));

// Worked example: 14 guests, 2 tables of 8.
const G = S.parseGuests('Asha | Family\nBen | Family\nChloe | Family\nDev | Family\nEsha | Family\nFarid | College\nGrace | College\nHiro | College\nInes | College\nJon | Work\nKim | Work\nLeo | Work\nMona\nNikhil');
for (const ap of ['', 'Jon + Ines\nKim + Asha']) {
  const A = S.parseApart(ap, G), r = S.autoSeat(S.emptyPlan(2, 8), G, A);
  console.log(JSON.stringify({ apart: ap, left: r.left, tables: names(r.plan, G), clashes: S.conflicts(r.plan, A).length }));
}
const small = S.autoSeat(S.emptyPlan(2, 6), G, []);
console.log(JSON.stringify({ twoBySix: names(small.plan, G), left: small.left }));

// Chart: 48 guests in 16 groups of 1 to 6 (our made-up list), tables of 8. Random keep-apart pairs (never inside one group),
// 200 lists per point from a fixed-seed generator, counting how many groups the automatic seating splits across tables.
const sizes = [6, 5, 4, 4, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1];
let k = 0; const lines = []; sizes.forEach((n, gi) => { for (let i = 0; i < n; i++) lines.push(`Guest ${++k}` + (n > 1 ? ` | group ${gi + 1}` : '')); });
const guests = S.parseGuests(lines.join('\n'));
let seed = 20261206; const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
const pairs = [0, 5, 10, 15, 20, 30, 40, 50, 60], REPS = 200;
const run = (tables) => pairs.map((n) => {
  let split = 0, clash = 0;
  for (let rep = 0; rep < REPS; rep++) {
    const ap = [];
    while (ap.length < n) { const a = Math.floor(rnd() * guests.length), b = Math.floor(rnd() * guests.length); if (a !== b && (!guests[a].group || guests[a].group !== guests[b].group)) ap.push([a, b]); }
    const { plan } = S.autoSeat(S.emptyPlan(tables, 8), guests, ap);
    const at = new Map(); plan.tables.forEach((t, ti) => t.forEach((g) => g !== null && at.set(g, ti)));
    const by = new Map(); guests.forEach((g, i) => { if (g.group) (by.get(g.group) ?? by.set(g.group, new Set()).get(g.group)).add(at.get(i)); });
    split += [...by.values()].filter((s) => s.size > 1).length; clash += S.conflicts(plan, ap).length;
  }
  return { split: +(split / REPS).toFixed(2), clash: +(clash / REPS).toFixed(2) };
});
const six = run(6), seven = run(7), eight = run(8);
console.log(JSON.stringify({ six, seven, eight }));
const svg = chart({
  title: '48 guests in groups: what keep-apart pairs cost', xLabel: 'Keep-apart pairs', yLabel: 'Groups split (average)',
  series: [
    { name: '6 tables (no spare seats)', kind: 'line', x: pairs, y: six.map((r) => r.split) },
    { name: '7 tables (8 spare)', kind: 'line', x: pairs, y: seven.map((r) => r.split) },
    { name: '8 tables (16 spare)', kind: 'line', x: pairs, y: eight.map((r) => r.split) },
  ],
  xDomain: [0, 60], yDomain: [0, 4],
  desc: `With 60 keep-apart pairs the automatic seating splits about ${six.at(-1).split} groups when all 48 seats are full, ${seven.at(-1).split} with one spare table and ${eight.at(-1).split} with two.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'apart', figure(svg, 'A made-up list of 48 guests in 16 groups, seated at tables of 8 by the tool\'s own autoSeat(), with random keep-apart pairs (200 lists per point). Spare seats let the seating honour both kinds of wish.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
