import fs from 'node:fs';
import { registerHooks } from 'node:module';
// the libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
// Figures for src/blog/guides/fabric-calculator.md, made with the Fabric calculator's own code (src/lib/everyday/fabric-calculator.ts: fabricLength, yardsRounded, eighths).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/fabric-calculator-guide.mjs   (rewrites the chart inside the guide)
const { fabricLength, yardsRounded, eighths, metresRounded } = await import('../../src/lib/everyday/fabric-calculator.ts');
const ART = new URL('../../src/blog/guides/fabric-calculator.md', import.meta.url);
// Made-up job: four panels, each 50 cm across and 60 cm along. Fabric width varies.
const pcs = [{ w: 50, l: 60, qty: 4 }];
const base = { seam: 0, repeat: 0, shrink: 0, extra: 0, turn: false };
const widths = Array.from({ length: 166 }, (_, i) => 55 + i); // 55 to 220 cm
const run = (o) => widths.map((w) => { const r = fabricLength(pcs, { ...base, ...o, width: w }); return r.ok ? r.total : NaN; });
const S = [['Plain', {}], ['32 cm repeat', { repeat: 32 }], ['5% shrinkage', { shrink: 5 }]];
const ys = S.map(([, o]) => run(o));
const fig = chart({
  title: 'Length to buy for four 50 x 60 cm panels', xLabel: 'Fabric width on the roll (cm)', yLabel: 'Length to buy (cm)',
  series: S.map(([n], i) => ({ name: n, kind: 'line', x: widths, y: ys[i] })),
  xDomain: [55, 220], yDomain: [0, 260], xTicks: [60, 100, 120, 150, 200],
  desc: 'Length of fabric to buy as the roll gets wider: it drops only when a whole extra panel fits across: from 240 cm of fabric to 120 cm at 100 cm wide, and to 60 cm at 200 cm wide.', height: 300,
});
const at = (w, o = {}) => fabricLength(pcs, { ...base, ...o, width: w });
const probe = [90, 99, 100, 112, 149, 150, 200].map((w) => [w, at(w).total]);
const ex = [at(112), at(112, { repeat: 32 }), at(112, { shrink: 5 })].map((r) => +r.total.toFixed(2));
const yd = [at(112)].map((r) => [metresRounded(r.total), yardsRounded(r.total), eighths(yardsRounded(r.total))]);
// seam allowance example: 1.5 cm on every edge makes 53 x 63 pieces; the two-across fit then needs 106 cm.
const seam = [100, 105, 106, 112].map((w) => [w, at(w, { seam: 1.5 }).total]);
const shr = [105, 106, 107, 112].map((w) => [w, +at(w, { shrink: 5 }).total.toFixed(1)]);
console.log(JSON.stringify({ probe, ex, yd, seam, shr, waste112: +at(112).waste.toFixed(1), waste150: +at(150).waste.toFixed(1), size: fig.length }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'width', figure(fig, 'The same four made-up panels, bought from rolls of different widths, worked out by fabricLength(). The line drops only when another whole panel fits across: at 100 cm (two across) and 200 cm (four across), so a roll of 150 cm wide buys no less than one of 100 cm. A pattern repeat of 32 cm rounds each row up to 64 cm, and 5% shrinkage both narrows the usable width and lengthens the buy.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
