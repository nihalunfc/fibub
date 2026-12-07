// Figures for src/blog/discoveries/scientific-publications-grow-4-1-percent-a-year-doubling-every-17-3-years-rule-of-72.md,
// made with the maths of the Rule of 72 calculator (#T1166).
// Run: node scripts/blog-figures/scientific-publications-grow-4-1-percent-a-year-doubling-every-17-3-years-rule-of-72.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/scientific-publications-grow-4-1-percent-a-year-doubling-every-17-3-years-rule-of-72.md', import.meta.url);

// Copied line for line from src/tools/rule-of-72-calculator/Tool.astro, line 63, with its TypeScript types removed
// (the tool keeps its maths inside the page).
const exact = (r, f) => Math.log(f) / Math.log(1 + r / 100);

// From the paper's running text: Bornmann, Haunschild and Mutz (2021), Humanities and Social Sciences
// Communications 8: 224, doi:10.1057/s41599-021-00903-w (CC BY 4.0). Each pair is an annual growth rate (%) and the
// doubling time (years) the paper prints beside it.
const PAIRS = [
  ['All publications, whole series', 4.10, 17.3],
  ['Segment 1675 to 1809', 2.87, 24.5],
  ['Segment 1815 to 1882', 5.62, 12.6],
  ['Segment 1881 to 1952', 3.78, 18.7],
  ['Segment 1952 onward', 5.08, 14.0],
  ['Life Sciences, whole series', 5.07, 14.0],
  ['Physical and Technical, whole series', 5.51, 12.9],
  ['Physical and Technical, after 1945', 5.99, 11.9],
  ['Life Sciences, after 1945', 4.79, 14.8],
  ['UK publications since 1780', 4.97, 14.3],
  ['UK GDP', 3.05, 23.1],
];
// UK publication segments: the paper prints the rates but no doubling times.
const UK = [['1780 to 1805', 7.73], ['1805 to 1844', 5.93], ['1848 to the 1920s', 3.70], ['1940 to 1948', 2.62], ['to 1959', 6.80], ['1959 to 1983', 8.65], ['after 1983', 6.42]];

const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
const pct = (a, b) => r2(((a - b) / b) * 100);
const rows = PAIRS.map(([name, g, k]) => {
  const ex = exact(g, 2);
  // Rounding budget: any rate that rounds to the printed g (g +/- 0.005) gives a doubling time in [lo, hi].
  const lo = exact(g + 0.005, 2), hi = exact(g - 0.005, 2);
  const ok = Math.round(lo * 10) / 10 <= k && k <= Math.round(hi * 10) / 10;
  return { name, g, paper: k, tool: r2(ex), lo: r3(lo), hi: r3(hi), ok, e72: pct(72 / g, ex), e70: pct(70 / g, ex), e693: pct(69.3 / g, ex) };
});
const bad = rows.filter((x) => !x.ok);
const need126 = [(Math.pow(2, 1 / 12.65) - 1) * 100, (Math.pow(2, 1 / 12.55) - 1) * 100].map((v) => r3(v));
const uk = UK.map(([s, g]) => ({ s, g, tool: r2(exact(g, 2)), r72: r2(72 / g), e72: pct(72 / g, exact(g, 2)) }));
const range = (k) => [Math.min(...rows.map((x) => x[k])), Math.max(...rows.map((x) => x[k]))];
const cross = (() => { let lo = 1, hi = 20; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (72 / m > exact(m, 2)) lo = m; else hi = m; } return r2(lo); })();
const extra = {
  century: r2(Math.pow(1.041, 100)), // what 4.10 % a year does in 100 years
  tripling: { exact: r2(exact(4.10, 3)), r114: r2(114 / 4.10) },
  need10: r2((Math.pow(2, 1 / 10) - 1) * 100),
};
const out = { rows, bad, need126, uk, e72: range('e72'), e70: range('e70'), e693: range('e693'), cross, extra };
console.log(JSON.stringify(out, null, 1));

// Figure 1: doubling time against growth rate (exact and rule of 72) with the paper's 11 printed pairs.
const gs = Array.from({ length: 71 }, (_, i) => 2 + i * 0.1);
const fig1 = chart({
  title: 'Doubling time against yearly growth rate',
  xLabel: 'Growth rate (% a year)', yLabel: 'Doubling time (years)',
  series: [
    { name: 'Exact: ln 2 / ln(1 + g)', x: gs, y: gs.map((g) => r3(exact(g, 2))), kind: 'line' },
    { name: 'Rule of 72', x: gs, y: gs.map((g) => r3(72 / g)), kind: 'line', dash: '5 4' },
    { name: 'Printed in the paper', x: PAIRS.map((p) => p[1]), y: PAIRS.map((p) => p[2]), kind: 'dots', colour: 'var(--ink)', size: 3.4 },
  ],
  xDomain: [2, 9], yDomain: [6, 36],
  desc: 'Doubling time falls from about 35 years at 2 % a year to about 8 years at 9 %. The eleven rate and doubling-time pairs printed in the paper all sit on the exact curve; the rule of 72 runs slightly above it below 7.85 %.',
});
// Figure 2: percentage error of the three rules of thumb against the exact doubling time.
const gs2 = Array.from({ length: 91 }, (_, i) => 1 + i * 0.1);
const fig2 = chart({
  title: 'How far each rule of thumb is off',
  xLabel: 'Growth rate (% a year)', yLabel: 'Error against exact (%)',
  series: [
    { name: 'Rule of 72', x: gs2, y: gs2.map((g) => pct(72 / g, exact(g, 2))), kind: 'line' },
    { name: 'Rule of 70', x: gs2, y: gs2.map((g) => pct(70 / g, exact(g, 2))), kind: 'line' },
    { name: 'Rule of 69.3', x: gs2, y: gs2.map((g) => pct(69.3 / g, exact(g, 2))), kind: 'line', colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [1, 10], yDomain: [-4.5, 4],
  bands: [{ x0: 2.62, x1: 8.65, text: 'rates in the paper' }],
  hlines: [{ y: 0 }],
  desc: 'Across the paper’s rates, 2.62 to 8.65 % a year, the rule of 72 is off by between +2.5 % and -0.4 %, the rule of 70 by -0.3 % to -3.1 % and the rule of 69.3 by -1.3 % to -4.1 %. The rule of 72 is exact at 7.85 %.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'doubling', figure(fig1, 'Figure 1. Doubling time from the growth rate, worked out with the Rule of 72 calculator’s exact formula (solid) and the rule of 72 (dashed). Dots: the eleven rate and doubling-time pairs printed in the paper’s text.'));
md = inject(md, 'rules', figure(fig2, 'Figure 2. Percentage error of the rules of 72, 70 and 69.3 against the exact doubling time, from the same formula. The shaded band is the range of growth rates the paper reports.'));
fs.writeFileSync(ART, md);
