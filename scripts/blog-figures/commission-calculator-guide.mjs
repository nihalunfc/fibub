// Figure for src/blog/guides/commission-calculator.md. The commission maths lives only inside
// src/tools/commission-calculator/Tool.astro, so marg(), whole() and needSales() are copied here line for line from that file.
// Run: node scripts/blog-figures/commission-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

// --- copied from src/tools/commission-calculator/Tool.astro ---
const marg = (t, s) => t.reduce((a, x, i) => { const hi = i + 1 < t.length ? t[i + 1].from : Infinity; return a + Math.max(0, Math.min(s, hi) - x.from) * x.rate / 100; }, 0);
const whole = (t, s) => { let r = 0; for (const x of t) if (x.from <= s) r = x.rate; return s * r / 100; };
const needSales = (mode, t, flat, need) => {
  if (need <= 0) return 0;
  if (mode === 'flat') return flat > 0 ? need / (flat / 100) : null;
  if (mode === 'marg') {
    let left = need;
    for (let i = 0; i < t.length; i++) { const hi = i + 1 < t.length ? t[i + 1].from : Infinity, r = t[i].rate / 100; if (r <= 0) continue; const cap = (hi - t[i].from) * r; if (left <= cap + 1e-9) return t[i].from + left / r; left -= cap; }
    return null;
  }
  let best = null;
  t.forEach((x, i) => { if (x.rate <= 0) return; const hi = i + 1 < t.length ? t[i + 1].from : Infinity; const s = Math.max(x.from, need / (x.rate / 100)); if (s < hi && (best === null || s < best)) best = s; });
  return best;
};
// --- end of copy ---

const ART = new URL('../../src/blog/guides/commission-calculator.md', import.meta.url);
const T = [{ from: 0, rate: 2 }, { from: 15000, rate: 4 }, { from: 35000, rate: 7 }];
console.log(JSON.stringify({
  marg40k: marg(T, 40000), whole40k: whole(T, 40000), eff: +(marg(T, 40000) / 400).toFixed(3),
  needMarg: needSales('marg', T, 0, 2500), needWhole: +needSales('whole', T, 0, 2500).toFixed(2),
  cliff: [+whole(T, 34999).toFixed(2), whole(T, 35000)],
}));
// Points every 500, plus both sides of each edge so the whole-amount steps are drawn upright.
const xs = [...new Set([...Array.from({ length: 121 }, (_, i) => i * 500), 14999.99, 34999.99])].sort((a, b) => a - b);
const svg = chart({
  title: 'Commission on 0 to 60,000 of sales', xLabel: 'Sales in the period', yLabel: 'Commission',
  series: [
    { name: 'Marginal tiers', kind: 'line', x: xs, y: xs.map((s) => +marg(T, s).toFixed(2)) },
    { name: 'Whole-amount tiers', kind: 'line', x: xs, y: xs.map((s) => +whole(T, s).toFixed(2)) },
    { name: 'Flat 4 %', kind: 'line', x: xs, y: xs.map((s) => +(s * 0.04).toFixed(2)), dash: '5 4' },
  ],
  xDomain: [0, 60000], yDomain: [0, 4500], vlines: [{ x: 15000, text: '4 %' }, { x: 35000, text: '7 %' }],
  xFmt: (t) => (t / 1000) + 'k', desc: 'Marginal commission rises smoothly to 2,850 at 60,000; whole-amount commission jumps from 1,400 to 2,450 at the 35,000 edge and reaches 4,200.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'plans', figure(svg, 'Tiers of 2 % from 0, 4 % from 15,000 and 7 % from 35,000, with the functions copied from the tool. Dashed lines mark the tier edges.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
