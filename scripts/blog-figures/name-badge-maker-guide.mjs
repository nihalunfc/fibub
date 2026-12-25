// Figure for src/blog/guides/name-badge-maker.md, made with the Name badge maker's own code (src/lib/docs/name-badge-maker.ts:
// BADGE_SIZES, grid, sheetCount, parsePeople).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/name-badge-maker-guide.mjs   (rechecks the numbers and rewrites the chart)
import fs from 'node:fs';
import { register } from 'node:module';
import { chart, figure, inject } from './svg.mjs';
// The library imports '../resume/pdf' without an extension, which Node needs spelled out: add ".ts" when a relative import fails.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){try{return await n(s,c)}catch(e){if(s.startsWith('.'))return n(s+'.ts',c);throw e}}`));
const { BADGE_SIZES, grid, sheetCount, parsePeople } = await import('../../src/lib/docs/name-badge-maker.ts');

const ART = new URL('../../src/blog/guides/name-badge-maker.md', import.meta.url);
const want = ['90x55', '99x68', '4x3'];
const sizes = want.map((id) => BADGE_SIZES.find((s) => s.id === id));
const labels = { '90x55': '90 x 55 mm', '99x68': '99 x 68 mm', '4x3': '4 x 3 in' };
const ns = Array.from({ length: 61 }, (_, i) => i);
const series = sizes.map((s) => {
  const g = grid(s.w, s.h, 'a4'); return { id: s.id, per: g.per, cols: g.cols, rows: g.rows, name: `${labels[s.id]} (${g.per} per A4)`, kind: 'step', x: ns, y: ns.map((n) => sheetCount(n, g.per)) };
});
for (const s of series) console.log(s.id, `${s.cols}x${s.rows}=${s.per} per A4;`, 'sheets for 45:', sheetCount(45, s.per), 'for 60:', sheetCount(60, s.per));
for (const s of sizes) { const g = grid(s.w, s.h, 'letter'); console.log('letter', s.id, g.cols + 'x' + g.rows, g.per); }
const sample = 'Name,Role\nPriya Nair,Volunteer\n"Okafor, Chidi",Speaker\nLena Fischer,\n';
console.log(JSON.stringify(parsePeople(sample)), JSON.stringify(parsePeople('Ana\nBo\nCy', 'Guest')));
const fig = chart({
  title: 'A4 sheets to print, by number of badges', xLabel: 'Names on the list', yLabel: 'A4 sheets',
  series: series.map(({ name, kind, x, y }) => ({ name, kind, x, y })), xDomain: [0, 60], yDomain: [0, 20], height: 290,
  desc: `For 45 names you need ${sheetCount(45, series[0].per)} sheets at 90 x 55 mm, ${sheetCount(45, series[1].per)} at 99 x 68 mm and ${sheetCount(45, series[2].per)} at 4 x 3 in.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sheets', figure(fig, 'A4 sheets needed for 0 to 60 badges, from grid() and sheetCount() for three of the built-in sizes. The steps are as tall as the badges are large: the bigger the badge, the fewer fit on a sheet (5 mm margins are kept).'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
