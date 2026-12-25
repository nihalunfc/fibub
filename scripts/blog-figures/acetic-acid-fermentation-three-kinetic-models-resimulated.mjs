// Figures for src/blog/discoveries/acetic-acid-fermentation-three-kinetic-models-resimulated.md, made with the maths of
// the Pathway ODE builder (src/lib/sci/sbode.ts: parseModel, simulate, the Dormand-Prince 5(4) integrator).
// Every curve is produced by writing a mass-action mechanism in the tool's own reaction language and letting the tool
// integrate it; nothing is hand-typed.
// Run: node scripts/blog-figures/acetic-acid-fermentation-three-kinetic-models-resimulated.mjs
import fs from 'node:fs';
import { parseModel, simulate } from '../../src/lib/sci/sbode.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/acetic-acid-fermentation-three-kinetic-models-resimulated.md', import.meta.url);

// ---- the paper's own numbers: Sestrimska, Terziyski and Stoychev (2025), BIO Web Conf. 170, 03001, CC BY 4.0.
const T = [0, 3, 6, 9, 12, 15, 17, 19, 20];
const Xd = [0.17, 0.202, 0.239, 0.284, 0.337, 0.400, 0.447, 0.500, 0.529];
const Sd = [44.5, 40.8, 36.4, 31.1, 24.9, 17.5, 11.9, 5.64, 2.31];
const Pd = [41.3, 44.3, 47.8, 52.0, 56.9, 62.7, 67.2, 72.2, 74.8];
const Y = 0.0085, AL = 0.794, D = 0.05215, S0 = 44.5;
const PAR = {
  Monod: { kind: 'monod', mum: 0.057, Ks: 0.215 },
  Andrews: { kind: 'andrews', mum: 0.06, Ks: 0.028, KI: 1615 },
  'Monod-Yerusalimsky': { kind: 'my', mum: 2.193, Ks: 1616, Kp: 35.357 },
};

/**
 * The published growth law written as elementary mass action, which is all the tool's reaction language has.
 * B is a free cell, C a cell with substrate bound, and the biomass is every form with a cell in it.
 * The one price of the construction is that a complex holds a unit of substrate, so the mechanism carries a small
 * pool of bound substrate (returned as `bound` below) that the rate law itself does not have.
 * Each turnover of C eats one substrate unit and makes Y/SC biomass and alpha/SC product, so the paper's two
 * yields are built into the stoichiometry. Quasi-steady state of C gives mu = (Y k3/SC) s/(k3/k1 + s), so
 * mu_max = Y k3/SC and Ks = k3/(k1 SC).
 * Andrews adds a dead-end two-substrate complex (K_I = k5/(k4 SC)); Monod-Yerusalimsky adds product binding to both
 * cell forms with one dissociation constant (K_P = k7/k6), which is textbook non-competitive inhibition.
 */
export const SC = 1;
export function modelText(p, Dil = 0) {
  const { kind, mum, Ks, KI, Kp, k4 = 0.01, k6 = 1 } = p;
  const k3 = (mum * SC) / Y, k1 = k3 / (Ks * SC);
  const L = ['B + s -> C : k1', `C -> ${(1 + Y / SC).toFixed(9)} B + ${(AL / SC).toFixed(9)} P : k3`];
  if (kind === 'andrews') L.push('C + s -> C2 : k4', 'C2 -> C + s : k5');
  if (kind === 'my') L.push('B + P -> BP : k6', 'BP -> B + P : k7', 'C + P -> CP : k6', 'CP -> C + P : k7');
  const sp = ['B', 'C', 's', 'P'].concat(kind === 'andrews' ? ['C2'] : kind === 'my' ? ['BP', 'CP'] : []);
  if (Dil > 0) { for (const x of sp) L.push(`${x} -> : Dil`); L.push('-> s : Feed'); }
  L.push(`k1 = ${k1}`, `k3 = ${k3}`);
  if (kind === 'andrews') L.push(`k4 = ${k4}`, `k5 = ${k4 * KI * SC}`);
  if (kind === 'my') L.push(`k6 = ${k6}`, `k7 = ${k6 * Kp}`);
  if (Dil > 0) L.push(`Dil = ${Dil}`, `Feed = ${Dil * S0 * SC}`);
  return L.join('\n');
}
export function run(p, Dil, times, init) {
  const m = parseModel(modelText(p, Dil));
  const idx = Object.fromEntries(m.species.map((x, i) => [x, i]));
  const out = simulate(m, m.params, times, m.species.map((x) => (x === 's' ? (init.S ?? 0) * SC : init[x] ?? 0)));
  const cells = ['B', 'C', 'C2', 'BP', 'CP'].filter((x) => x in idx);
  const bound = [['C', 1], ['C2', 2]].filter(([x]) => x in idx);
  const held = [['BP', 1], ['CP', 1]].filter(([x]) => x in idx);
  return times.map((t, i) => ({
    t, X: cells.reduce((a, x) => a + out[i][idx[x]], 0),
    S: (out[i][idx.s] + bound.reduce((a, [x, k]) => a + k * out[i][idx[x]], 0)) / SC,
    P: out[i][idx.P] + held.reduce((a, [x]) => a + out[i][idx[x]], 0),
    free: out[i][idx.s] / SC,
    bound: bound.reduce((a, [x, k]) => a + k * out[i][idx[x]], 0) / SC,
  }));
}
const rmse = (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);

// ---- batch phase, 0 to 20 h, from each printed parameter set
const FINE = Array.from({ length: 81 }, (_, i) => i * 0.25);
const batch = {}, fine = {};
for (const [n, p] of Object.entries(PAR)) {
  batch[n] = run(p, 0, T, { B: 0.17, S: 44.5, P: 41.3 });
  fine[n] = run(p, 0, FINE, { B: 0.17, S: 44.5, P: 41.3 });
}
const RM = Object.fromEntries(Object.keys(PAR).map((n) => [n, {
  X: rmse(batch[n].map((v) => v.X), Xd), S: rmse(batch[n].map((v) => v.S), Sd), P: rmse(batch[n].map((v) => v.P), Pd),
}]));

// ---- is the table's X and P column anything but a linear function of its S column?
const linX = T.map((t, i) => Xd[0] + Y * (Sd[0] - Sd[i])), linP = T.map((t, i) => Pd[0] + AL * (Sd[0] - Sd[i]));
const devX = Math.max(...Xd.map((v, i) => Math.abs(v - linX[i]))), devP = Math.max(...Pd.map((v, i) => Math.abs(v - linP[i])));
// exponential growth of X
const n = T.length;
let sx = 0, sy = 0, sxx = 0, sxy = 0;
for (let i = 0; i < n; i++) { const y = Math.log(Xd[i]); sx += T[i]; sy += y; sxx += T[i] * T[i]; sxy += T[i] * y; }
const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx), inter = (sy - slope * sx) / n;
let tot = 0, res = 0; const my = sy / n;
for (let i = 0; i < n; i++) { const y = Math.log(Xd[i]); tot += (y - my) ** 2; res += (y - (inter + slope * T[i])) ** 2; }
const R2 = 1 - res / tot;

// ---- how well is Ks fixed by the data? refit mu_max at each Ks and read off the chemostat steady state it implies.
const KS = [0.01, 0.02, 0.035, 0.05, 0.075, 0.1, 0.15, 0.215, 0.3, 0.5, 0.75, 1, 1.5, 2, 3, 5];
const sse = (Ks, mum) => { const r = run({ kind: 'monod', mum, Ks }, 0, T, { B: 0.17, S: 44.5, P: 41.3 }); return r.reduce((a, v, i) => a + (v.S - Sd[i]) ** 2, 0); };
const prof = KS.map((Ks) => {
  let lo = 0.050, hi = 0.070;
  for (let i = 0; i < 22; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; sse(Ks, a) < sse(Ks, b) ? (hi = b) : (lo = a); }
  const mum = (lo + hi) / 2;
  return { Ks, mum, rmse: Math.sqrt(sse(Ks, mum) / n), Sstar: mum > D ? (Ks * D) / (mum - D) : NaN };
});
const best = prof.reduce((a, b) => (b.rmse < a.rmse ? b : a));
const ok = prof.filter((r) => r.rmse <= 2 * best.rmse);

// ---- continuous phase: the steady states the paper quotes
const mu = {
  Monod: (S) => (0.057 * S) / (0.215 + S),
  Andrews: (S) => (0.06 * S) / (0.028 + S + (S * S) / 1615),
  'Monod-Yerusalimsky': (S) => ((2.193 * S) / (1616 + S)) * (35.357 / (35.357 + AL * (S0 - S))),
};
function allRoots(f, a, b, steps = 400000) {
  const out = []; let pa = f(a);
  for (let i = 1; i <= steps; i++) {
    const x = a + ((b - a) * i) / steps, pb = f(x);
    if (pa * pb < 0) { let lo2 = a + ((b - a) * (i - 1)) / steps, hi2 = x; for (let k = 0; k < 200; k++) { const m = (lo2 + hi2) / 2; f(lo2) * f(m) <= 0 ? (hi2 = m) : (lo2 = m); } out.push((lo2 + hi2) / 2); }
    pa = pb;
  }
  return out;
}
const SS = Object.fromEntries(Object.keys(PAR).map((k) => [k, allRoots((S) => mu[k](S) - D, 1e-6, S0)]));
const andrewsHigh = allRoots((S) => mu.Andrews(S) - D, S0, 2000);
const CT = Array.from({ length: 121 }, (_, i) => i * 2);
const cont = Object.fromEntries(Object.entries(PAR).map(([k, p]) => [k, run(p, D, CT, { B: 0.529, S: 2.31, P: 74.8 })]));
const at = (k, t) => cont[k][CT.indexOf(t)].free;

// ---- figures
const fig1 = chart({
  title: 'Substrate against time, from each printed parameter set',
  xLabel: 'time (h)', yLabel: 'ethanol S (kg m⁻³)',
  series: [
    { name: 'Monod', x: FINE, y: fine.Monod.map((v) => v.S) },
    { name: 'Andrews', x: FINE, y: fine.Andrews.map((v) => v.S), colour: 'var(--c-tools)' },
    { name: 'Monod-Yerusalimsky', x: FINE, y: fine['Monod-Yerusalimsky'].map((v) => v.S), colour: 'var(--ink)', dash: '5 4' },
    { name: 'paper, Table 1', x: T, y: Sd, kind: 'dots', size: 3.4, colour: 'var(--ink)' },
  ],
  xDomain: [0, 20], yDomain: [0, 46],
  desc: 'The Monod parameter set tracks the nine measured substrate values; the Andrews set runs the substrate to zero by 20 hours; the Monod-Yerusalimsky set barely falls at all, ending at 33 against the measured 2.31.',
});

const fig2 = chart({
  title: 'What the batch data says about the saturation constant',
  xLabel: 'saturation constant Ks (kg m⁻³)', yLabel: 'best fit RMSE on S (kg m⁻³)',
  series: [
    { name: 'RMSE of the refitted model', x: prof.map((r) => Math.log10(r.Ks)), y: prof.map((r) => r.rmse) },
    { name: 'steady state S* it implies (kg m⁻³)', x: prof.map((r) => Math.log10(r.Ks)), y: prof.map((r) => r.Sstar / 10), colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xFmt: (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(10 ** v) : ''),
  xTicks: [-2, -1, 0],
  yDomain: [0, 1.2],
  vlines: [{ x: Math.log10(0.215), text: 'printed Ks' }],
  hlines: [{ y: 2 * best.rmse, text: 'twice the best RMSE' }],
  desc: 'The root mean square error of the refitted model stays under twice its best value over a wide range of saturation constants, while the chemostat steady state those same constants imply (dashed, in tens of kg per cubic metre) rises in proportion.',
});

const fig3 = chart({
  title: 'The continuous phase at D = 0.05215 h⁻¹',
  xLabel: 'time after switchover (h)', yLabel: 'ethanol S (kg m⁻³)',
  series: [
    { name: 'Monod', x: CT, y: cont.Monod.map((v) => v.free) },
    { name: 'Andrews', x: CT, y: cont.Andrews.map((v) => v.free), colour: 'var(--c-tools)' },
    { name: 'Monod-Yerusalimsky', x: CT, y: cont['Monod-Yerusalimsky'].map((v) => v.free), colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [0, 240], yDomain: [0, 44],
  hlines: [{ y: 2.31, text: 'paper: 2.31' }, { y: 40.42, text: 'paper: 40.42' }, { y: 0.19, text: 'paper: 0.19' }],
  vlines: [{ x: 140, text: 'paper: settled by 140 h', left: true }],
  desc: 'Started from the end of the batch run and diluted at 0.05215 per hour, the Monod and Andrews sets settle within about 140 hours at 2.31 and 0.19 kg per cubic metre, matching the paper. The Monod-Yerusalimsky set is still climbing at 240 hours and passes the paper quoted 40.42 only later.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'batch', figure(fig1, "Figure 1. The nine substrate values of the paper's Table 1 (dots) against the batch courses produced by each of its three printed parameter sets, every curve integrated by the Pathway ODE builder from a mass-action mechanism written in the tool's own reaction language."));
md = inject(md, 'ident', figure(fig2, 'Figure 2. Refitting the maximum growth rate at each saturation constant: the fit quality (solid) hardly moves across two decades of Ks, while the continuous-culture steady state the same pair implies (dashed, divided by 10 to share the axis) moves in proportion to Ks.'));
md = inject(md, 'chemostat', figure(fig3, "Figure 3. The continuous phase, started from the measured 20 h state and diluted at the paper's own 0.05215 per hour. Monod and Andrews settle by about 140 h, as the paper says; the Monod-Yerusalimsky set has not settled after 240 h."));
fs.writeFileSync(ART, md);

console.log('RMSE', JSON.stringify(RM, null, 0));
console.log('bound substrate at 20 h', Object.fromEntries(Object.entries(batch).map(([k, v]) => [k, v[8].bound.toFixed(4)])));
console.log('batch ends', Object.fromEntries(Object.entries(batch).map(([k, v]) => [k, [v[8].X.toFixed(4), v[8].S.toFixed(3), v[8].P.toFixed(2)]])));
console.log('linearity: max |X - linear in S| =', devX.toFixed(4), ' max |P - linear in S| =', devP.toFixed(3));
console.log('endpoint yields Y =', ((Xd[8] - Xd[0]) / (Sd[0] - Sd[8])).toFixed(6), ' alpha =', ((Pd[8] - Pd[0]) / (Sd[0] - Sd[8])).toFixed(6));
console.log('ln X slope =', slope.toFixed(6), ' R2 =', R2.toFixed(7), ' endpoint rate =', (Math.log(Xd[8] / Xd[0]) / 20).toFixed(6));
console.log('profile', prof.map((r) => `${r.Ks}: mum ${r.mum.toFixed(5)} rmse ${r.rmse.toFixed(4)} S* ${r.Sstar.toFixed(3)}`).join('\n  '));
console.log('best', JSON.stringify(best), ' within 2x:', ok[0].Ks, 'to', ok[ok.length - 1].Ks, ' S* from', ok[0].Sstar.toFixed(3), 'to', ok[ok.length - 1].Sstar.toFixed(3));
console.log('steady states', JSON.stringify(SS), ' Andrews upper root', andrewsHigh.map((x) => x.toFixed(2)));
console.log('continuous S at 140 h:', Object.keys(PAR).map((k) => `${k} ${at(k, 140).toFixed(3)}`).join(', '));
console.log('continuous S at 240 h:', Object.keys(PAR).map((k) => `${k} ${at(k, 240).toFixed(3)}`).join(', '));
const muBatch = { Monod: (S, P) => (0.057 * S) / (0.215 + S), Andrews: (S, P) => (0.06 * S) / (0.028 + S + (S * S) / 1615), 'Monod-Yerusalimsky': (S, P) => ((2.193 * S) / (1616 + S)) * (35.357 / (35.357 + P)) };
console.log('mu at the first and last measured point:', Object.keys(PAR).map((k) => `${k} ${muBatch[k](Sd[0], Pd[0]).toFixed(5)} -> ${muBatch[k](Sd[8], Pd[8]).toFixed(5)}`).join(', '));
console.log('figure bytes', fig1.length, fig2.length, fig3.length);
