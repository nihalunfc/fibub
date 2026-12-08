// Figures for src/blog/discoveries/neutron-mean-life-helium-sensitivity-freeze-out-and-decay.md
// Maths: src/lib/sci/bbn-network.ts (the BBN network tool). Nothing is hand-typed: every point is a network run
// or one of the tool's own freeze-out helpers.
import { readFileSync, writeFileSync } from 'node:fs';
import { runBBN, npEquilibrium } from '../../src/lib/sci/bbn-network.ts';
import { chart, figure, inject } from './svg.mjs';

const FILE = new URL('../../src/blog/discoveries/neutron-mean-life-helium-sensitivity-freeze-out-and-decay.md', import.meta.url);
const KB_MEV = 8.617333262e-11;              // MeV per kelvin
const ETA = 6.115, NEFF = 3.044, TAU0 = 878.4;   // the paper's BBN+CMB eta10, standard N_eff, PDG 2022 mean life

// ---- Figure 1: Yp against the neutron mean life, network against the paper's power law ----
const taus = [];
for (let t = 858; t <= 932.0001; t += 6) taus.push(+t.toFixed(1));
const yps = taus.map((taun) => runBBN({ eta10: ETA, neff: NEFF, taun }).Yp);
const base = runBBN({ eta10: ETA, neff: NEFF, taun: TAU0 });
const law = taus.map((t) => base.Yp * (t / TAU0) ** 0.730);
const worst = Math.max(...yps.map((y, i) => Math.abs(y - law[i])));
console.log('Yp(878.4) =', base.Yp.toFixed(5), ' largest gap to the 0.730 law over 858-932 s =', worst.toExponential(2));

const fig1 = figure(chart({
  title: 'Primordial helium against the neutron mean life',
  xLabel: 'Neutron mean life τn (s)', yLabel: 'Helium mass fraction Yp',
  xTicks: [860, 870, 880, 890, 900, 910, 920, 930],
  yDomain: [0.2425, 0.2585],
  bands: [{ x0: 854, x1: 886, text: 'BBN+CMB 870 ± 16 s' }],
  vlines: [{ x: TAU0, text: 'PDG 878.4 s' }],
  series: [
    { name: 'BBN network', x: taus, y: yps.map((v) => +v.toFixed(6)) },
    { name: 'ΔYp/Yp = 0.730 Δτn/τn', x: taus, y: law.map((v) => +v.toFixed(6)), dash: '5 4' },
  ],
  desc: 'Helium mass fraction from the BBN network rises from 0.2425 at 858 s to 0.2577 at 932 s, and the paper’s 0.730 power law lies on top of it.',
}), `Figure 1. Helium-4 mass fraction from the full network (solid) against the paper's one-line sensitivity law anchored at τn = 878.4 s (dashed), at η10 = ${ETA} and N_eff = ${NEFF}. The two never differ by more than ${worst.toExponential(1)}. The band is the paper's BBN+CMB mean life, 870 ± 16 s.`);

// ---- Figure 2: the neutron-to-proton ratio, network against weak equilibrium and against free decay ----
const r = base;
const pts = [];
for (let i = 0; i < r.t.length; i++) if (r.t[i] > 0.008 && r.t[i] < 500) pts.push(i);
const step = Math.ceil(pts.length / 150), idx = pts.filter((_, k) => k % step === 0);
const lg = (v) => +Math.log10(v).toFixed(3);
const xs = idx.map((i) => lg(r.t[i]));
const net = idx.map((i) => lg(Math.max(1e-6, r.Y[0][i] / r.Y[1][i])));
const eq = idx.map((i) => lg(Math.max(1e-6, npEquilibrium(r.T9[i]))));
// free decay of the n/p ratio from the paper's freeze-out point: n/p at T_f = 0.84 MeV in equilibrium, then neutrons decay
const T9f = 0.84 / (1e9 * KB_MEV), npF = npEquilibrium(T9f), XnF = npF / (1 + npF);
let tF = 0; for (let i = 0; i < r.T9.length; i++) if (r.T9[i] <= T9f) { tF = r.t[i]; break; }
const decay = idx.map((i) => { const X = XnF * Math.exp(-(r.t[i] - tF) / TAU0); return lg(Math.max(1e-6, X / (1 - X))); });
console.log('t at T = 0.84 MeV =', tF.toFixed(3), 's; equilibrium n/p there = 1/' + (1 / npF).toFixed(4), '; network n/p there = 1/' + (1 / (r.Y[0][pts.find((i) => r.T9[i] <= T9f)] / r.Y[1][pts.find((i) => r.T9[i] <= T9f)])).toFixed(4));

const fig2 = figure(chart({
  title: 'Neutrons per proton: solved network, equilibrium and free decay',
  xLabel: 'Time after the big bang (s, log scale)', yLabel: 'n / p (log scale)',
  xTicks: [-2, -1, 0, 1, 2],
  xFmt: (t) => (t === -2 ? '0.01' : t === -1 ? '0.1' : t === 0 ? '1' : t === 1 ? '10' : '100'),
  yDomain: [-2.4, -0.1],
  yFmt: (t) => (Math.abs(t + 2) < 1e-9 ? '0.01' : Math.abs(t + 1) < 1e-9 ? '0.1' : Math.abs(t) < 1e-9 ? '1' : (10 ** t).toPrecision(2)),
  vlines: [{ x: lg(tF), text: '0.84 MeV' }, { x: lg(322), text: '322 s', left: true, dy: 14 }],
  series: [
    { name: 'network', x: xs, y: net },
    { name: 'weak equilibrium', x: xs, y: eq, dash: '5 4' },
    { name: 'free decay', x: xs, y: decay, dash: '2 3' },
  ],
  desc: 'The solved neutron-to-proton ratio leaves weak equilibrium before 1 second and then falls only by free neutron decay, until nucleosynthesis near 200 seconds removes the neutrons.',
}), `Figure 2. The neutron-to-proton ratio from the network run (solid), the weak-equilibrium value exp(−Δm/T) at the same instant (dashed) and free neutron decay started from the equilibrium value at 0.84 MeV (dotted). The solved ratio parts company with equilibrium well before 0.84 MeV, so the paper's 1/4.66 is a lower neutron count than the network has at that temperature.`);

let md = readFileSync(FILE, 'utf8');
md = inject(md, 'sens', fig1);
md = inject(md, 'np', fig2);
writeFileSync(FILE, md);
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
