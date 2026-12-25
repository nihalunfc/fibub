// Figures and numbers for src/blog/discoveries/pds-70-inner-dust-disk-early-solar-system-steady-dust-mass-and-drift-time-checked.md,
// made with the maths of the ODE solver (src/lib/sci/ode.ts: parseSystem, rk45), the Function grapher's expression
// engine (src/lib/sci/expr.ts) and the Kepler orbits tool (src/lib/sci/kepler.ts: orbit, MU). Run:
//   node scripts/blog-figures/pds-70-inner-dust-disk-early-solar-system-steady-dust-mass-and-drift-time-checked.mjs
import fs from 'node:fs';
import { parseSystem, rk45 } from '../../src/lib/sci/ode.ts';
import { parse, compile } from '../../src/lib/sci/expr.ts';
import { orbit, MU, AU_PER_YR_KMS } from '../../src/lib/sci/kepler.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pds-70-inner-dust-disk-early-solar-system-steady-dust-mass-and-drift-time-checked.md', import.meta.url);

// From the paper: Deienno, Morbidelli, Nesvorny (2026), ApJL 1013, L7, doi:10.3847/2041-8213/aebe26 (CC BY 4.0).
// v_visc = 1.5 alpha (H/r)^2 v_K; v_drift = (1/alpha)(v_frag/c_s)^2 eta v_K; H/r 0.05, v_K = 2 pi au/yr, eta 1.8e-3,
// v_frag 1 m/s, c_s ~1500 m/s, balance at alpha ~5e-4 and ~1e-5 au/yr, ~0.1 My to reach the star from ~1 au.
// Median dust production 0.03-0.14 Mearth/My, up to 0.13-0.34; surviving dust 0.01-0.03; PDS 70 inner disk 0.04-0.31.
// PDS 70: 0.76 Msun, 5.4 My, planets at ~20 and ~34 au, inner disk edge 11-16 au; Jupiter at 5.47 au, Saturn in 3:2.
// Our extensions: summing both inward speeds, H/r and eta constant with radius, an inner edge at 0.05 au.
const R = {};
const visc = compile(parse('1.5*a*h^2*2*pi'), ['a', 'h']), drift = compile(parse('(1/a)*(f/c)^2*n*2*pi'), ['a', 'f', 'c', 'n']);
const V = (a) => visc([a, 0.05]), D = (a) => drift([a, 1, 1500, 1.8e-3]);
R.cs = 0.05 * 2 * Math.PI * AU_PER_YR_KMS * 1000;
const aStar = Math.sqrt((1 / 1500) ** 2 * 1.8e-3 / (1.5 * 0.0025));
R.balance = { alpha: aStar, v: V(aStar), kyr: 1e-3 / V(aStar), atPaper: [V(5e-4), D(5e-4)], sumKyr: 1e-3 / (V(aStar) + D(aStar)) };
// Travel time from 1 au to 0.05 au with v_visc ~ r^-1/2 and v_drift ~ r^+1/2 (constant H/r), as an ODE for r(t).
const travel = (a) => { const s = parseSystem(`t1' = -1/(v/sqrt(x1) + d*sqrt(x1))\nx1' = -1\nv = ${V(a)}\nd = ${D(a)}`); const r = rk45(s.make(Object.fromEntries(s.params.map((p) => [p.name, p.value]))), 0, [0, 1], 0.95, { rtol: 1e-9 }); return Math.abs(r.y.at(-1)[0]); };
R.travelKyr = Object.fromEntries([1e-4, aStar, 5e-4, 1e-3, 1e-2].map((a) => [a.toPrecision(3), { simple: 1e-3 / (V(a) + D(a)), integrated: travel(a) / 1000 }]));
// Dust budget M' = P - M/tau (My, Earth masses), solved with the ODE tool's engine.
const run = (P, tau, t1 = 5, M0 = 0) => { const s = parseSystem(`M' = P - M/tau\nP = ${P}\ntau = ${tau}`); return rk45(s.make({ P, tau }), 0, [M0], t1, { rtol: 1e-8, tEval: undefined }); };
const last = (P, tau) => run(P, tau).y.at(-1)[0];
R.steady = Object.fromEntries([0.03, 0.14, 0.13, 0.34].map((P) => [P, { tau0_1: last(P, 0.1), tau0_046: last(P, 0.046) }]));
R.t95 = 0.1 * Math.log(20); R.after03 = run(0, 0.1, 0.3, 0.034).y.at(-1)[0];
R.needP = { low: 0.04 / 0.1, high: 0.31 / 0.1 }; R.needTau = { atMedian: 0.04 / 0.14, atMax: 0.04 / 0.34 };
R.ages = 5.4 / 0.1; R.ground = [0.14 * 5, 0.14 * 5 / 2.1]; R.replace = 0.04 / 0.1 * 5.4;
const T = (a, M) => orbit(a, Math.sqrt(MU * M / a), MU * M).T;
R.pds = { Tb: T(20, 0.76), Tc: T(34, 0.76), ratio: T(34, 0.76) / T(20, 0.76) };
R.saturn = 5.47 * 1.5 ** (2 / 3);
R.scale = { inner: 20 / 5.47, outer: 34 / R.saturn, ring: [11 / 2, 16 / 2] };

const as = []; for (let l = -4.3; l <= -2.3; l += 0.05) as.push(10 ** l);
const f1 = figure(chart({
  title: 'How fast dust near 1 au moves inward', xLabel: 'Turbulence strength α (log scale)', yLabel: 'Inward speed (10⁻⁵ au per year)',
  series: [
    { name: 'gas flow', colour: 'var(--c-tools)', dash: '6 4', x: as.map(Math.log10), y: as.map((a) => V(a) * 1e5) },
    { name: 'dust drift', colour: 'var(--muted)', dash: '6 4', x: as.map(Math.log10), y: as.map((a) => D(a) * 1e5) },
    { name: 'both together', colour: 'var(--c-blog)', x: as.map(Math.log10), y: as.map((a) => (V(a) + D(a)) * 1e5) },
  ],
  vlines: [{ x: Math.log10(aStar), text: 'α = 4.6 × 10⁻⁴' }], xDomain: [-4.3, -2.3], yDomain: [0, 12],
  xTicks: [-4, -3.5, -3, -2.5], xFmt: (v) => ({ '-4': '10⁻⁴', '-3.5': '3 × 10⁻⁴', '-3': '10⁻³', '-2.5': '3 × 10⁻³' }[v]),
  desc: 'The two speeds are equal at alpha 4.6e-4, where their sum is lowest and dust lives longest.',
}), `Figure 1. The paper's two speed formulas, drawn with the Function grapher's expression engine. They cross at α = ${(aStar * 1e4).toFixed(1)} × 10⁻⁴ and ${(V(aStar) * 1e5).toFixed(2)} × 10⁻⁵ au a year, which is also where their sum is smallest, so dust there survives longest.`);
const line = (P, tau) => { const s = run(P, tau, 1); const x = [], y = []; for (let t = 0; t <= 1.0001; t += 0.025) { let i = s.t.findIndex((q) => q >= t - 1e-12); if (i < 1) i = 1; const w = (t - s.t[i - 1]) / (s.t[i] - s.t[i - 1]); x.push(+t.toFixed(3)); y.push(Math.max(0, s.y[i - 1][0] + w * (s.y[i][0] - s.y[i - 1][0]))); } return { x, y }; };
const f2 = figure(chart({
  title: 'Dust that survives when it is lost in 0.1 million years', xLabel: 'Time (million years)', yLabel: 'Dust mass (Earth masses)',
  series: [
    { name: 'top rate, 0.34 a My', colour: 'var(--c-tools)', ...line(0.34, 0.1) },
    { name: 'top median, 0.14', colour: 'var(--c-blog)', ...line(0.14, 0.1) },
    { name: 'low median, 0.03', colour: 'var(--muted)', ...line(0.03, 0.1) },
  ],
  hlines: [{ y: 0.04, text: 'PDS 70 inner disk, lowest estimate 0.04' }], xDomain: [0, 1], yDomain: [0, 0.05],
  desc: 'Steady dust masses of 0.003, 0.014 and 0.034 Earth masses, all below the 0.04 lower limit for PDS 70.',
}), `Figure 2. The dust budget M′ = P − M/τ with τ = 0.1 million years, solved with the ODE solver's engine for three of the paper's production rates. Each levels off at P × τ within about ${R.t95.toFixed(1)} million years: ${last(0.03, 0.1).toFixed(3)}, ${last(0.14, 0.1).toFixed(3)} and ${last(0.34, 0.1).toFixed(3)} Earth masses. Even the highest stays just under the lowest estimate for PDS 70.`);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'speeds', f1); md = inject(md, 'budget', f2); fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
