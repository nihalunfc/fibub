// Figures and numbers for src/blog/discoveries/greenland-camp-century-summers-4-7-c-warmer-416000-years-ago-elevation-and-errors-checked.md,
// made with the maths of the Uncertainty calculator (src/lib/sci/uncertainty.ts: propagate; src/lib/sci/expr.ts: parse,
// compile), the Meta-analysis tool (src/lib/sci/meta.ts: metaAnalysis) and the Function grapher (expr.ts). Run:
//   node scripts/blog-figures/greenland-camp-century-summers-4-7-c-warmer-416000-years-ago-elevation-and-errors-checked.mjs
import fs from 'node:fs';
import { parse, compile, variables } from '../../src/lib/sci/expr.ts';
import { propagate, monteCarlo } from '../../src/lib/sci/uncertainty.ts';
import { metaAnalysis } from '../../src/lib/sci/meta.ts';
import { normCdf } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/greenland-camp-century-summers-4-7-c-warmer-416000-years-ago-elevation-and-errors-checked.md', import.meta.url);

// From the paper: Aguilar et al. (2026), Climate of the Past 22, 1757, doi:10.5194/cp-22-1757-2026 (CC BY 4.0).
// Summer (months above freezing) anomalies by sediment unit; bed 530 +- 30 m today, 280 +- 50 m of rebound, 810 +- 60 m
// ice-free; reference station Pituffik at 77 m; lapse rates -5 +- 1 C/km and -46 +- 8 permil/km; ice 1387 m thick;
// Holocene lake records 3 +- 2 C, Greenland-wide mid-Holocene 3.6 +- 0.4 C; ice margin > 100 km behind today's.
// Our assumptions: ice 917 and mantle 3300 kg/m3, g 9.81 m/s2, a perfectly plastic ice sheet on a flat bed with a
// yield stress of 50-150 kPa, normal and independent errors where two estimates are compared.
const UNITS = [['Unit 1', 4.1, 3.4], ['Unit 2', 4.5, 3.1], ['Unit 3', 5.2, 2.4], ['Unit 4', 4.5, 1.8], ['Unit 5', 4.3, 2.9]];
const gum = (src, vals) => { const n = parse(src), v = variables(n), f = compile(n, v), rows = v.map((name) => ({ name, dist: 'normal', value: vals[name][0], spread: vals[name][1] })); const r = propagate(f, rows, 0.6827), mc = monteCarlo(f, rows, 200000, 0.6827); return { y: r.y, u: r.uc, mc: mc.sd, share: Object.fromEntries(r.rows.map((x) => [x.name, x.share])) }; };
const R = {};
R.land = gum('b + r', { b: [530, 30], r: [280, 50] });
R.temp = gum('g * (h - s) / 1000', { g: [-5, 1], h: [810, 60], s: [77, 0] });
R.tempHeightOnly = gum('g * (h - s) / 1000', { g: [-5, 0], h: [810, 60], s: [77, 0] }).u;
R.iso = gum('g * (h - s) / 1000', { g: [-46, 8], h: [810, 60], s: [77, 0] });
R.isoHeightOnly = gum('g * (h - s) / 1000', { g: [-46, 0], h: [810, 60], s: [77, 0] }).u;
R.fromSeaLevel = { temp: -5 * 0.81, iso: -46 * 0.81 };
R.airy = 1387 * 917 / 3300; R.reboundShare = 280 / R.airy; R.meanIce = 280 * 3300 / 917;
const m = metaAnalysis(UNITS.map((u) => u[1]), UNITS.map((u) => u[2] ** 2));
R.units = { mean: UNITS.reduce((s, u) => s + u[1], 0) / 5, pooled: m.fixed.est, se: m.fixed.se, Q: m.Q, pQ: m.pQ, pLow: 1 - m.pQ, I2: m.I2 };
const above = (a, sa, b, sb) => { const r = gum('a - b', { a: [a, sa], b: [b, sb] }); return { d: r.y, u: r.u, p: normCdf(r.y / r.u) }; };
R.vsToday = above(4.7, 3.2, 0, 0); R.vsLakes = above(4.7, 3.2, 3, 2); R.vsMidHolocene = above(4.7, 3.2, 3.6, 0.4);
R.raw = 4.7 / 5; // km of lapse equal to the whole anomaly
// Plastic ice-sheet profile H = sqrt(2 tau x / (rho g)), typed as on the Function grapher.
const prof = compile(parse('sqrt(2*t*1000*x*1000/(917*9.81))'), ['x', 't']);
R.plastic = [50, 100, 150].map((t) => ({ kPa: t, at100km: prof([100, t]), kmFor1387: 1387 ** 2 * 917 * 9.81 / (2 * t * 1000) / 1000 }));

const names = ['Lakes', 'Mid-Hol.', ...UNITS.map((u) => u[0]), 'All'];
const vals = [[3, 2], [3.6, 0.4], ...UNITS.map((u) => [u[1], u[2]]), [4.7, 3.2]];
const pick = (a) => ({ x: a.map((i) => i + 1), y: a.map((i) => vals[i][0]), errors: a.map((i) => vals[i][1]) });
const f1 = figure(chart({
  title: 'Summer warmth compared with 1950–2000', xLabel: 'Record', yLabel: 'Summer temperature anomaly (°C)',
  series: [
    { name: 'Holocene, after the last ice age', colour: 'var(--c-tools)', kind: 'dots', size: 4, ...pick([0, 1]) },
    { name: 'Camp Century, 416,000 years ago', colour: 'var(--c-blog)', kind: 'dots', size: 4, ...pick([2, 3, 4, 5, 6, 7]) },
  ],
  hlines: [{ y: 0, text: '' }], xDomain: [0.4, 8.6], yDomain: [-1, 9], xTicks: [1, 2, 3, 4, 5, 6, 7, 8], xFmt: (v) => names[v - 1],
  desc: 'All five Camp Century units sit between 4.1 and 5.2 degrees, with errors of 1.8 to 3.4 degrees that overlap the Holocene records.',
}), `Figure 1. The paper's summer anomalies with their stated errors. The five Camp Century sediment units agree with each other to about 1 °C, far better than their error bars would suggest, and their bars overlap both Holocene estimates (eight lake records, 3 ± 2 °C, and a Greenland-wide 3.6 ± 0.4 °C).`);
const xs = []; for (let x = 0; x <= 250; x += 5) xs.push(x);
const f2 = figure(chart({
  title: 'Thickness of a simple plastic ice sheet', xLabel: 'Distance from the ice margin (km)', yLabel: 'Ice thickness (m)',
  series: [50, 100, 150].map((t, i) => ({ name: `yield stress ${t} kPa`, colour: ['var(--muted)', 'var(--c-blog)', 'var(--c-tools)'][i], dash: i === 1 ? undefined : '6 4', x: xs, y: xs.map((x) => prof([x, t])) })).concat({ name: 'Camp Century', noLegend: true, colour: 'var(--ink)', dash: '2 3', x: [0, 250], y: [1387, 1387], label: { at: [250, 1387], dx: -4, dy: 20, anchor: 'end', text: 'Camp Century today, 1,387 m' } }),
  yTicks: [0, 1000, 2000, 3000], yFmt: String, xDomain: [0, 250], yDomain: [0, 3000],
  desc: `At 100 kPa the profile reaches 1387 m at ${R.plastic[1].kmFor1387.toFixed(0)} km from the margin.`,
}), `Figure 2. Our estimate, not the paper's: H = √(2τx/ρg) for ice on a flat bed, drawn with the Function grapher's expression engine. At the usual 100 kPa, ice as thick as at Camp Century today sits about ${R.plastic[1].kmFor1387.toFixed(0)} km behind the margin, so clearing the site needs a retreat on the scale of the paper's "more than 100 km".`);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'units', f1); md = inject(md, 'profile', f2); fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
