// Figure for src/blog/guides/attendance-calculator.md. The Attendance calculator keeps its maths inside
// src/tools/attendance-calculator/Tool.astro, so calc() below is copied from it line for line.
// Run: node scripts/blog-figures/attendance-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/attendance-calculator.md', import.meta.url);
// --- copied from src/tools/attendance-calculator/Tool.astro ---
const calc = (a, t, p) => {
  const pct = (a / t) * 100;
  const miss = Math.max(0, Math.floor((100 * a - p * t) / p + 1e-9));
  let need = 0, impossible = false;
  if (pct < p - 1e-9) { if (p >= 100) impossible = true; else need = Math.ceil((p * t - 100 * a) / (100 - p) - 1e-9); }
  return { pct, ok: pct >= p - 1e-9, miss, need, impossible };
};
// --- end of copy ---

const rows = [['Physics', 46, 54], ['Chemistry', 38, 52], ['Maths', 50, 60]];
for (const [n, a, t] of rows) console.log(n, JSON.stringify(calc(a, t, 75)));
const A = rows.reduce((s, r) => s + r[1], 0), T = rows.reduce((s, r) => s + r[2], 0);
console.log('All', A, T, JSON.stringify(calc(A, T, 75)), '| at 80%:', JSON.stringify(calc(A, T, 80)));
console.log('check chem after need:', JSON.stringify(calc(38 + calc(38, 52, 75).need, 52 + calc(38, 52, 75).need, 75)));
console.log('check phys after miss:', JSON.stringify(calc(46, 54 + calc(46, 54, 75).miss, 75)), JSON.stringify(calc(46, 54 + calc(46, 54, 75).miss + 1, 75)));

// Figure: for 60 classes held, how many more you can miss (above zero) or must attend in a row (below zero), at 75 % and 85 %.
const X = Array.from({ length: 31 }, (_, i) => 30 + i);
const line = (p) => X.map((a) => { const c = calc(a, 60, p); return c.ok ? c.miss : -c.need; });
const l75 = line(75), l85 = line(85);
console.log('75:', l75.join(','), '\n85:', l85.join(','));
const fig = chart({
  title: 'Spare classes or classes to make up, out of 60 held', xLabel: 'Classes attended out of 60', yLabel: 'Can miss (+) / must attend (−)',
  series: [{ name: '75 % target', kind: 'step', x: X, y: l75 }, { name: '85 % target', kind: 'step', x: X, y: l85, dash: '5 4' }],
  xDomain: [30, 60], yDomain: [-140, 25], hlines: [{ y: 0, text: 'right at the target' }], height: 280,
  desc: `With 60 classes held: at 45 attended you are right at 75 % and can miss none; at 40 attended you need ${-l75[10]} in a row for 75 % and ${-l85[10]} for 85 %; with all 60 attended you can miss ${l75[30]} at 75 % or ${l85[30]} at 85 %.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'miss-need', figure(fig, 'For 60 classes held, the classes you can still miss (above the line) or must attend in a row (below it), from the calc() function copied out of the Attendance calculator page. Below the target the climb back is steep: every class short of the target takes 4 classes in a row to make up at 75 %, and about 6.7 at 85 %.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
