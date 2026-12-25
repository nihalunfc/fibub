// Figures for src/blog/discoveries/telegraph-model-mrna-slow-switching-moments-zero-inflated-poisson.md, made with
// the maths of the Gillespie simulator (src/lib/sci/sbssa.ts: channels, ssa, moments, poisson) and the reaction
// language it shares with the Pathway ODE builder (src/lib/sci/sbode.ts).
// Run: node scripts/blog-figures/telegraph-model-mrna-slow-switching-moments-zero-inflated-poisson.mjs
import fs from 'node:fs';
import { parseModel, simulate } from '../../src/lib/sci/sbode.ts';
import { channels, ssa, startCounts, moments, poisson } from '../../src/lib/sci/sbssa.ts';
import { rng } from '../../src/lib/sci/sbnet.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/telegraph-model-mrna-slow-switching-moments-zero-inflated-poisson.md', import.meta.url);

// ---- The paper's model and its closed-form raw moments (Tan, Wu and Sun 2026, Mathematics 14(6): 1074) ----
// Promoter OFF <-> ON at lam and gam; transcription at nu while ON; mRNA decay at del. All rates are divided by
// del, so del = 1 throughout, as the paper states.
const M1 = (p) => (p.nu * p.lam) / (p.del * (p.lam + p.gam));
const A = (p) => (p.nu * (p.del + p.lam)) / (p.del * (p.del + p.lam + p.gam));
const Bq = (p) => (p.nu ** 2 * (p.del + p.lam) * (2 * p.del + p.lam)) / (p.del ** 2 * (p.del + p.lam + p.gam) * (2 * p.del + p.lam + p.gam));
const Cq = (p) => (p.nu ** 3 * (p.del + p.lam) * (2 * p.del + p.lam) * (3 * p.del + p.lam)) / (p.del ** 3 * (p.del + p.lam + p.gam) * (2 * p.del + p.lam + p.gam) * (3 * p.del + p.lam + p.gam));
function exact(p) {
  const m1 = M1(p), a = A(p), b = Bq(p), c = Cq(p);
  const m2 = m1 * (1 + a), m3 = m1 * (1 + 3 * a + b), m4 = m1 * (1 + 7 * a + 6 * b + c);
  const va = m2 - m1 ** 2, sd = Math.sqrt(va);
  return {
    m1, m2, m3, m4, a, b, c, va, sd, fano: va / m1,
    fanoFormula: 1 + (p.nu * p.gam) / ((p.lam + p.gam) * (p.del + p.lam + p.gam)),
    skew: (m3 - 3 * m1 * m2 + 2 * m1 ** 3) / sd ** 3,
    exkurt: (m4 - 4 * m1 * m3 + 6 * m1 ** 2 * m2 - 3 * m1 ** 4) / va ** 2 - 3,
  };
}
// The slow-switching limit: a -> nu/del, b -> (nu/del)^2, c -> (nu/del)^3, which are the raw moments of a
// zero-inflated Poisson: zero with probability 1 - q, else Poisson(bg).
function zip(p) {
  const bg = p.nu / p.del, q = p.lam / (p.lam + p.gam);
  const m1 = q * bg, m2 = q * (bg + bg ** 2), m3 = q * (bg + 3 * bg ** 2 + bg ** 3), m4 = q * (bg + 7 * bg ** 2 + 6 * bg ** 3 + bg ** 4);
  const va = m2 - m1 ** 2, sd = Math.sqrt(va);
  return { bg, q, m1, m2, m3, m4, va, sd, fano: va / m1, skew: (m3 - 3 * m1 * m2 + 2 * m1 ** 3) / sd ** 3, exkurt: (m4 - 4 * m1 * m3 + 6 * m1 ** 2 * m2 - 3 * m1 ** 4) / va ** 2 - 3 };
}

// ---- The case we simulate ----
const P = { lam: 0.01, gam: 0.01, nu: 30, del: 1 };
const E = exact(P), Z = zip(P);
const varIdentity = Math.abs(E.a - E.m1 - ((P.nu * P.gam) / ((P.lam + P.gam) * (P.del + P.lam + P.gam)))); // must be 0

// Mean against the ODE of the same model, for a sanity check on the reaction text.
const TEXT = `Goff <-> Gon : lam, gam\nGon -> Gon + M : nu\nM -> : del\nlam = ${P.lam}\ngam = ${P.gam}\nnu = ${P.nu}\ndel = ${P.del}\nGoff = 1\nGon = 0\nM = 0`;
const model = parseModel(TEXT);
const iM = model.species.indexOf('M');
const ode = simulate(model, model.params, [0, 100, 1000, 5000]);
const odeFinal = ode[ode.length - 1][iM];

// ---- Exact stochastic simulation: long runs, sampled after a burn-in ----
const ch = channels(model), x0 = startCounts(model);
const BURN = 2000, STEP = 25, PER = 4000, RUNS = 3;
const times = [0, ...Array.from({ length: PER }, (_, i) => BURN + (i + 1) * STEP)];
let counts = [], events = 0;
for (let r = 0; r < RUNS; r++) {
  const out = ssa(ch, model.params, x0, times, rng(7 + r), 4e7);
  events += out.events;
  counts = counts.concat(out.samples.slice(1).map((s) => s[iM]));
}
const mo = moments(counts);
const se = Math.sqrt(mo.variance / counts.length);
// Histogram, and the zero-inflated Poisson it should follow.
const CAP = 70;
const obs = new Array(CAP + 1).fill(0);
for (const v of counts) obs[Math.min(CAP, v)]++;
const pmf = Array.from({ length: CAP + 1 }, (_, n) => (n === 0 ? 1 - Z.q + Z.q * poisson(0, Z.bg) : Z.q * poisson(n, Z.bg)));
const tv = 0.5 * obs.reduce((s, o, n) => s + Math.abs(o / counts.length - pmf[n]), 0);
const zeros = (100 * obs[0]) / counts.length;

// ---- How slow does switching have to be for the zero-inflated Poisson to hold? ----
const ws = Array.from({ length: 81 }, (_, i) => 10 ** (-3 + (i * 4) / 80));
const sweep = ws.map((w) => {
  const p = { ...P, lam: w, gam: w }, ex = exact(p), zp = zip(p);
  return { w, fanoErr: 100 * (zp.fano / ex.fano - 1), skewErr: 100 * (zp.skew / ex.skew - 1), kurtErr: 100 * (zp.exkurt / ex.exkurt - 1), fano: ex.fano, skew: ex.skew, kurt: ex.exkurt, zf: zp.fano };
});
const within = (key, pc) => { const ok = sweep.filter((d) => Math.abs(d[key]) <= pc); return ok.length ? +ok[ok.length - 1].w.toPrecision(3) : null; };

// ---- Which way does the kurtosis go? Sweep the share of time the promoter spends on. ----
const alphas = [0.25, 1, 3, 9, 30, 100];
const byAlpha = alphas.map((al) => { const q = zip({ ...P, lam: 1, gam: al }); return { alpha: al, q: +q.q.toFixed(4), mean: +q.m1.toFixed(3), fano: +q.fano.toFixed(2), skew: +q.skew.toFixed(3), exkurt: +q.exkurt.toFixed(3) }; });
// Where does the excess kurtosis change sign, at a burst size of nu/del = 30?
let loA = 0.1, hiA = 100;
for (let i = 0; i < 80; i++) { const mid = Math.sqrt(loA * hiA); (zip({ ...P, lam: 1, gam: mid }).exkurt < 0 ? loA = mid : hiA = mid); }
const signAlpha = Math.sqrt(loA * hiA), signQ = 1 / (1 + signAlpha);

// ---- One trajectory, to show the bursts ----
const trTimes = Array.from({ length: 601 }, (_, i) => (i * 1200) / 600);
const traj = ssa(ch, model.params, x0, trTimes, rng(99), 4e7).samples.map((s) => s[iM]);

// ---- Charts ----
const fig1 = chart({
  title: 'mRNA counts from the exact simulation, against a zero-inflated Poisson', xLabel: 'mRNA molecules', yLabel: 'Share of samples (%)',
  series: [
    { name: 'Gillespie simulation', kind: 'dots', x: obs.map((_, n) => n), y: obs.map((o) => +((100 * o) / counts.length).toFixed(3)), size: 2.4 },
    { name: 'Zero-inflated Poisson', kind: 'line', x: pmf.map((_, n) => n), y: pmf.map((v) => +(100 * v).toFixed(3)) },
  ],
  xDomain: [0, CAP], yDomain: [0, 55],
  desc: `A histogram of ${counts.length.toLocaleString('en')} mRNA counts from the exact stochastic simulation, with the zero-inflated Poisson the paper's slow-switching moments imply: a spike of ${zeros.toFixed(1)} per cent at zero and a Poisson bump centred on 30.`,
  height: 285,
});

const fig2 = chart({
  title: 'Error of the zero-inflated Poisson as switching speeds up', xLabel: 'Switching rate λ = γ, in units of the decay rate (log scale)', yLabel: 'Error of the approximation (%)',
  series: [
    { name: 'Fano factor', kind: 'line', x: sweep.map((d) => Math.log10(d.w)), y: sweep.map((d) => +d.fanoErr.toFixed(3)) },
    { name: 'Skewness', kind: 'line', x: sweep.map((d) => Math.log10(d.w)), y: sweep.map((d) => +d.skewErr.toFixed(3)) },
    { name: 'Excess kurtosis', kind: 'line', x: sweep.map((d) => Math.log10(d.w)), y: sweep.map((d) => +d.kurtErr.toFixed(3)) },
  ],
  xDomain: [-3, 1], yDomain: [-10, 120],
  xTicks: [-3, -2, -1, 0, 1], xFmt: (v) => (v < 0 ? `0.${'0'.repeat(-v - 1)}1` : String(10 ** v)),
  hlines: [{ y: 0, text: '' }, { y: 5, text: '5 %' }],
  desc: 'The zero-inflated Poisson overstates the Fano factor, skewness and excess kurtosis once the promoter switches faster than about a hundredth of the mRNA decay rate.',
  height: 285,
});

const fig3 = chart({
  title: 'One promoter, one thousand decay times', xLabel: 'Time (in mRNA lifetimes)', yLabel: 'mRNA molecules',
  series: [{ name: '', noLegend: true, kind: 'line', x: trTimes, y: traj }],
  xDomain: [0, 1200], yDomain: [0, Math.max(...traj) + 5],
  hlines: [{ y: +P.nu.toFixed(0), text: 'ν/δ = 30' }, { y: +E.m1.toFixed(1), text: `mean ${E.m1.toFixed(0)}` }],
  desc: `A single exact trajectory of the telegraph model at a switching rate of 0.01: the count sits near zero while the promoter is off and near 30 while it is on, which is why the distribution is a spike plus a bump rather than a single peak.`,
  height: 270,
});

console.log(JSON.stringify({
  exact: { m1: +E.m1.toFixed(4), a: +E.a.toFixed(4), b: +E.b.toFixed(2), c: +E.c.toFixed(1), va: +E.va.toFixed(3), sd: +E.sd.toFixed(3), fano: +E.fano.toFixed(4), fanoFormula: +E.fanoFormula.toFixed(4), skew: +E.skew.toFixed(4), exkurt: +E.exkurt.toFixed(4) },
  varIdentity, odeFinal: +odeFinal.toFixed(4),
  zipv: { bg: Z.bg, q: Z.q, m1: +Z.m1.toFixed(4), va: +Z.va.toFixed(3), fano: +Z.fano.toFixed(4), skew: +Z.skew.toFixed(4), exkurt: +Z.exkurt.toFixed(4) },
  sim: { samples: counts.length, events, mean: +mo.mean.toFixed(3), se: +se.toFixed(3), variance: +mo.variance.toFixed(2), fano: +mo.fano.toFixed(3), zeros: +zeros.toFixed(2), tv: +tv.toFixed(4), max: Math.max(...counts) },
  zipPredZeros: +(100 * pmf[0]).toFixed(2),
  byAlpha, signAlpha: +signAlpha.toFixed(3), signQ: +signQ.toFixed(4),
  within: { fano5: within('fanoErr', 5), fano1: within('fanoErr', 1), skew5: within('skewErr', 5), kurt5: within('kurtErr', 5) },
  at: [0.001, 0.01, 0.1, 1].map((w) => { const p = { ...P, lam: w, gam: w }, ex = exact(p), zp = zip(p); return { w, fano: +ex.fano.toFixed(3), zipFano: +zp.fano.toFixed(3), skew: +ex.skew.toFixed(4), zipSkew: +zp.skew.toFixed(4), kurt: +ex.exkurt.toFixed(4), zipKurt: +zp.exkurt.toFixed(4) }; }),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'hist', figure(fig1, `Figure 1. ${counts.length.toLocaleString('en')} mRNA counts from the Gillespie simulator's exact stochastic simulation of the paper's model at a switching rate of 0.01, against the zero-inflated Poisson its slow-switching moments imply. No fitting: the curve is the prediction.`));
  md = inject(md, 'err', figure(fig2, 'Figure 2. How far the zero-inflated Poisson is from the paper’s exact moments, as the promoter switches faster. Worked out from the closed forms, not simulated.'));
  md = inject(md, 'traj', figure(fig3, 'Figure 3. One exact trajectory over 1,200 mRNA lifetimes, from the same simulator. The promoter spends about half its time off, and the count collapses towards zero each time it does.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
