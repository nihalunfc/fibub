// Figures for src/blog/discoveries/pb-isotopes-ancient-crust-reservoirs-vanish-2-63-billion-years-change-point.md, made with the maths of the
// Radiometric age calculator (src/lib/sci/geochron.ts) and the Trend analyser (src/lib/sci/trend.ts).
// Run: node scripts/blog-figures/pb-isotopes-ancient-crust-reservoirs-vanish-2-63-billion-years-change-point.mjs
import fs from 'node:fs';
import { L238, L235, U85, uPbAges } from '../../src/lib/sci/geochron.ts';
import { pettitt } from '../../src/lib/sci/trend.ts';
import { rng } from '../../src/lib/sci/distributions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pb-isotopes-ancient-crust-reservoirs-vanish-2-63-billion-years-change-point.md', import.meta.url);

// From the abstract (Liebmann, Kirkland, Hartnady and Spencer 2026, Proc. R. Soc. A 482: 20260587, doi:10.1098/rspa.2026.0587, CC BY 4.0):
// differentiated crustal reservoirs established by 4.0 to 3.7 Ga, feeding felsic magmas until ca 2.63 Ga; the signal largely disappears after 2.75 to 2.63 Ga (change point analysis).
const G = 1e9, E8 = (t) => Math.exp(L238 * t * G), E5 = (t) => Math.exp(L235 * t * G);
// Reference lead growth: the two-stage model of Stacey and Kramers (1975), with the tool's decay constants and 238U/235U.
const S1 = { T: 4.57, a: 9.307, b: 10.294, mu: 7.192 }, S2 = { T: 3.7, a: 11.152, b: 12.998, mu: 9.735 };
const sk = (t) => { const s = t >= 3.7 ? S1 : S2; return [s.a + s.mu * (E8(s.T) - E8(t)), s.b + (s.mu / U85) * (E5(s.T) - E5(t))]; };
// Our assumption: an ancient reservoir that leaves the reference curve at Ts with a higher U/Pb (mu = 11).
const MU = 11;
const res = (Ts, t) => { const p = sk(Ts); return [p[0] + MU * (E8(Ts) - E8(t)), p[1] + (MU / U85) * (E5(Ts) - E5(t))]; };
const at = (Ts, t) => { const r = res(Ts, t), m = sk(t); return { r: r.map((v) => +v.toFixed(3)), m: m.map((v) => +v.toFixed(3)), d206: +(r[0] - m[0]).toFixed(3), d207: +(r[1] - m[1]).toFixed(3), slope: +((r[1] - m[1]) / (r[0] - m[0])).toFixed(4) }; };
const cases = Object.fromEntries([4.0, 3.7].flatMap((Ts) => [3.0, 2.63, 2.0].map((t) => [`${Ts}->${t}`, at(Ts, t)])));
// 235U share: how much 207Pb a reservoir makes per unit of 206Pb in each era (radiogenic 207/206 between two times).
const r76 = (t1, t2) => (E5(t1) - E5(t2)) / (U85 * (E8(t1) - E8(t2)));
const eras = { '4.0-2.63': +r76(4.0, 2.63).toFixed(4), '2.63-0': +r76(2.63, 0).toFixed(4) };
const u = uPbAges(Math.expm1(L238 * 2.63e9), Math.expm1(L235 * 2.63e9));
const zircon = { r68: +Math.expm1(L238 * 2.63e9).toFixed(5), r75: +Math.expm1(L235 * 2.63e9).toFixed(4), t76Ma: +(u.t76 / 1e6).toFixed(1), concordance: u.concordance };

// Our simulation: the share of dated felsic rocks per 50 Myr bin that carry the old-reservoir lead signature.
// 3.475 to 2.025 Ga; 0.35 before 2.65 Ga and 0.06 after, plus scatter of ±0.08 (seeded, so it is the same every run).
const u01 = rng(2026), ages = Array.from({ length: 30 }, (_, i) => 3475 - 50 * i);
const share = ages.map((a) => +Math.max(0, (a > 2650 ? 0.35 : 0.06) + (u01() - 0.5) * 0.16).toFixed(2));
const pt = pettitt(share), cut = [ages[pt.at], ages[pt.at + 1]];
const before = share.slice(0, pt.at + 1), after = share.slice(pt.at + 1), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
console.log(JSON.stringify({ cases, eras, zircon, series: ages.map((a, i) => `${a},${share[i]}`).join(' '), pettitt: { K: pt.K, at: pt.at, between: cut, p: +pt.p.toExponential(3) }, means: [mean(before), mean(after)].map((v) => +v.toFixed(3)) }, null, 1));

// Figure 1: lead growth curves in 206Pb/204Pb - 207Pb/204Pb space.
const tsRef = Array.from({ length: 91 }, (_, i) => 4.5 - i * 0.05);
const curve = (f, from) => { const ts = tsRef.filter((t) => t <= from + 1e-9); const p = ts.map(f); return { x: p.map((q) => q[0]), y: p.map((q) => q[1]) }; };
const ref = curve(sk, 4.5), a40 = curve((t) => res(4.0, t), 4.0), a37 = curve((t) => res(3.7, t), 3.7);
const dot = (Ts) => { const r = res(Ts, 2.63); return { x: [r[0]], y: [r[1]] }; }, m263 = sk(2.63);
const fig1 = chart({
  title: 'Old reservoirs keep a lead fingerprint', xLabel: '²⁰⁶Pb/²⁰⁴Pb', yLabel: '²⁰⁷Pb/²⁰⁴Pb',
  series: [
    { name: 'reference (S-K)', kind: 'line', x: ref.x, y: ref.y },
    { name: 'from 4.0 Ga, µ 11', kind: 'line', dash: '5 4', x: a40.x, y: a40.y },
    { name: 'from 3.7 Ga', kind: 'line', dash: '2 3', x: a37.x, y: a37.y },
    { name: 'at 2.63 Ga', kind: 'dots', x: [m263[0], dot(4.0).x[0], dot(3.7).x[0]], y: [m263[1], dot(4.0).y[0], dot(3.7).y[0]] },
  ],
  xDomain: [9, 20], yDomain: [10, 16], yTicks: [10, 11, 12, 13, 14, 15, 16],
  desc: 'Lead isotope growth curves. The reference curve rises from 9.3 and 10.3 at 4.57 billion years ago to 18.7 and 15.6 today. Reservoirs that split off at 4.0 and 3.7 billion years ago with a higher uranium to lead ratio run above and to the right of it; at 2.63 billion years ago they sit 0.59 and 0.23 units higher in lead-207 to lead-204.',
  height: 300,
});
// Figure 2: the simulated share series and its Pettitt change point.
const fig2 = chart({
  title: 'A Pettitt change point in a simulated record', xLabel: 'Age (million years ago)', yLabel: 'Share with old-reservoir lead',
  series: [{ name: 'simulated 50 Myr bins', kind: 'dots', x: ages.map((a) => -a), y: share }, { name: 'mean before and after the split', kind: 'step', x: [-3475, -(cut[0] + cut[1]) / 2, -2025], y: [mean(before), mean(after), mean(after)] }],
  xDomain: [-3500, -2000], yDomain: [0, 0.5], yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5],
  vlines: [{ x: -(cut[0] + cut[1]) / 2, text: `${(cut[0] + cut[1]) / 2000} Ga` }],
  desc: 'Thirty simulated 50 million year bins from 3.475 to 2.025 billion years ago. The share of rocks with the old lead signature scatters around 0.35 before 2.65 billion years ago and around 0.06 after. The Pettitt test places the change between the 2675 and 2625 million year bins.',
  height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'growth', figure(fig1, `Figure 1. Lead growth with the Radiometric age calculator's decay constants: a reservoir that split off at 4.0 Ga with µ = 11 (our assumption) sits ${cases['4->2.63'].d207} above the reference in ²⁰⁷Pb/²⁰⁴Pb at 2.63 Ga; one from 3.7 Ga sits ${cases['3.7->2.63'].d207} above.`));
  md = inject(md, 'pettitt', figure(fig2, `Figure 2. Our simulation, not the paper's data: the Trend analyser's Pettitt test finds the drop between ${cut[0]} and ${cut[1]} Ma (K = ${pt.K}, p = ${pt.p.toExponential(1)}). The x axis runs from old (left) to young.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
