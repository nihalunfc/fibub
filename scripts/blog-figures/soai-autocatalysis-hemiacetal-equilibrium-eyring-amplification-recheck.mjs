// Figures for src/blog/discoveries/soai-autocatalysis-hemiacetal-equilibrium-eyring-amplification-recheck.md, made with the maths of
// the Chiral amplification lab (src/lib/sci/chiralamp.ts), the Reaction kinetics fitter (src/lib/sci/kinetics.ts: Eyring analysis)
// and the Dilution calculator (src/lib/sci/solution.ts).
// Run: node scripts/blog-figures/soai-autocatalysis-hemiacetal-equilibrium-eyring-amplification-recheck.mjs   (rewrites the charts inside the article)
// Paper (Trapp 2020, Frontiers in Chemistry 8: 615800, doi:10.3389/fchem.2020.615800, CC BY): hemiacetal yields and K from 1H NMR in neat
// methanol-d (9 % -> K 0.0040 per M; 95 % -> 0.7733 and 0.7722), Eyring parameters (formation dH 26.3 kJ/mol, dS -195 J/(mol K);
// decomposition 47.7, -112), van't Hoff values (dG0 3 kJ/mol, dH0 -15.6, dS0 -62.5), k1 4.1e-3 and k-1 1.3e-2 at 293 K, simulation start:
// 25 mM aldehyde, 2 mM product with ee 1, 10, 50 or 99 %.
// Ours (assumptions): the methanol-d density and molar mass (0.888 g/mL, 36.07 g/mol, CD3OD), the temperature grid and 3 % noise of the
// simulated rate constants, the autocatalysis model of the Chiral amplification lab (a teaching model, NOT the paper's kinetic network) with K = 50.
import { readFileSync, writeFileSync } from 'node:fs';
import { fromGperL } from '../../src/lib/sci/solution.ts';
import { arrhenius } from '../../src/lib/sci/kinetics.ts';
import { soaiRounds } from '../../src/lib/sci/chiralamp.ts';
import { dGat, lnK } from '../../src/lib/sci/thermo.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/soai-autocatalysis-hemiacetal-equilibrium-eyring-amplification-recheck.md', import.meta.url);
const R = 8.314462618, KB_H = 1.380649e-23 / 6.62607015e-34, T0 = 293;
const f = (v, d = 4) => +v.toFixed(d);

// 1. Methanol concentration implied by the paper's K and yields: K = x / ((1 - x) c)  =>  c = x / ((1 - x) K).
const impl = (x, K) => x / ((1 - x) * K);
const cMeOH = fromGperL(888, 'M', 36.07); // neat CD3OD: 888 g/L over 36.07 g/mol
const Kof = (x, c = cMeOH) => x / ((1 - x) * c);
// 5 mg benzaldehyde in 0.5 mL: 10 g/L
const benz = fromGperL(10, 'mM', 106.12); // 5 mg in 0.5 mL = 10 g/L

// 2. Eyring numbers from the paper's activation parameters.
const kEy = (dH, dS, T) => KB_H * T * Math.exp(dS / R - (dH * 1000) / (R * T));
const kf = kEy(26.3, -195, T0), kd = kEy(47.7, -112, T0);
const dGf = dGat(26.3, -195, T0), dGd = dGat(47.7, -112, T0), dG0eyr = dGf - dGd, dG0vh = dGat(-15.6, -62.5, T0);
const Keyr = Math.exp(lnK(dG0eyr, T0)), Kvh = Math.exp(lnK(dG0vh, T0)), Krat = 4.1e-3 / 1.3e-2;
const dG0rat = -R * T0 * Math.log(Krat) / 1000;

// 3. A simulated temperature series for the decomposition step (our grid, 3 % noise), read by the tool's Eyring fit.
let seed = 4242; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) - 0.5;
const Ts = [253, 263, 273, 283, 293, 303, 313];
const ks = Ts.map((T) => kEy(47.7, -112, T) * (1 + 0.03 * 2 * rnd()));
const ar = arrhenius(Ts, ks);
const xs = Ts.map((T) => 1000 / T), ys = Ts.map((T, i) => Math.log(ks[i] / T));
const xl = [1000 / 315, 1000 / 251];
// the Eyring line from the fit: ln(k/T) = ln(kB/h) + dS/R - dH/(R T)
const lineY = xl.map((x) => Math.log(KB_H) + ar.dS / R - (ar.dH * x) / (R * 1000));

const fig1 = chart({
  title: 'Eyring plot of simulated decomposition rates', xLabel: '1000 / T (1/K)', yLabel: 'ln (k / T)',
  series: [
    { name: 'Simulated k (3 % noise)', kind: 'dots', x: xs.map((v) => f(v, 4)), y: ys.map((v) => f(v, 4)), size: 3.5 },
    { name: 'Eyring fit', kind: 'line', x: xl.map((v) => f(v, 4)), y: lineY.map((v) => f(v, 4)), colour: 'var(--c-tools)' },
  ], height: 260,
  desc: `Eyring plot: ln(k/T) against 1000/T for seven simulated rate constants between 253 and 313 K, with the fitted straight line. The fit gives an activation enthalpy of ${ar.dH / 1000 > 0 ? f(ar.dH / 1000, 1) : ''} kJ/mol.`,
});

// 4. Autocatalysis tool: starting ee 1, 10, 50, 99 %, seed share 8 % (2 mM of 25 mM), K = 50, eight batches.
const KA = 50, SEED = 2 / 25, RUNS = [0.01, 0.1, 0.5, 0.99];
const rounds = RUNS.map((e) => soaiRounds(e, 5, SEED, KA));
const bx = [0, 1, 2, 3, 4, 5];
const cols = ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)'];
const fig2 = chart({
  title: 'Excess (ee) after each batch, Chiral amplification lab', xLabel: 'Batch number', yLabel: 'ee of the product (%)',
  series: rounds.flatMap((r, j) => [
    { name: `Start ${RUNS[j] * 100} % ee`, kind: 'line', x: bx, y: r.map((v) => f(v * 100, 2)), colour: cols[j] },
    { name: '', noLegend: true, kind: 'dots', x: bx, y: r.map((v) => f(v * 100, 2)), colour: cols[j], size: 3 },
  ]), yDomain: [0, 105], xDomain: [0, 5], height: 270,
  desc: 'Product ee after each batch of the lab\'s autocatalysis model, for starting excesses of 1, 10, 50 and 99 per cent, with a seed share of 8 per cent and K = 50. All runs climb to nearly 100 per cent within three batches.',
});

let md = readFileSync(ART, 'utf8');
md = inject(md, 'eyring', figure(fig1, 'Figure 1. Rate constants we simulated from the paper\'s decomposition parameters (dots, 3 % noise on a made-up temperature grid) and the Reaction kinetics fitter\'s Eyring line. An illustration, not the paper\'s measurements.'));
md = inject(md, 'rounds', figure(fig2, 'Figure 2. The Chiral amplification lab\'s teaching model of autocatalysis (K = 50, seed 8 % of each batch, our assumptions) started from the paper\'s four initial excesses. This is not the paper\'s kinetic network.'));
writeFileSync(ART, md);

console.log('c MeOH', f(cMeOH, 3), 'benz mM', f(benz, 2), 'hemiacetal at 9 % mM', f(0.09 * benz, 2));
console.log('implied c: benz', f(impl(0.09, 0.0040), 2), '4H', f(impl(0.95, 0.7733), 2), '4', f(impl(0.95, 0.7722), 2));
console.log('K from yields', f(Kof(0.09), 5), f(Kof(0.95), 4), f(Kof(0.11), 4));
console.log('Eyring kf, kd at 293', kf.toExponential(3), kd.toExponential(3), 'ratio to paper', f(kf / 4.1e-3, 3), f(kd / 1.3e-2, 3));
console.log('dG‡ f,d', f(dGf, 2), f(dGd, 2), 'dG0 eyring', f(dG0eyr, 3), 'vH', f(dG0vh, 3), 'from k1/k-1', f(dG0rat, 3));
console.log('K eyring', f(Keyr, 4), 'vH', f(Kvh, 4), 'ratio', f(Krat, 4), 'kf/kd', f(kf / kd, 4));
console.log('Eyring fit dH', f(ar.dH / 1000, 2), '+-', f(ar.seDH / 1000, 2), 'dS', f(ar.dS, 1), '+-', f(ar.seDS, 1), 'dG293', f((ar.dH - 293 * ar.dS) / 1000, 2));
console.log('dS eyring-diff', -195 - -112, 'dH eyring-diff', 26.3 - 47.7);
console.log('ee rounds', rounds.map((r) => r.map((v) => f(v * 100, 1)).join(' ')).join(' | '));
console.log('sizes', fig1.length, fig2.length);
const kr = ks.map((k) => +k.toPrecision(3)), a2 = arrhenius(Ts, kr);
console.log('pairs (C, k)', Ts.map((T, i) => `${T - 273.15} ${kr[i]}`).join('; '));
console.log('tool reading of rounded pairs: dH', f(a2.dH / 1000, 2), 'dS', f(a2.dS, 1), 'Ea', f(a2.ea / 1000, 2), 'dG298', f(a2.dG298 / 1000, 2));
