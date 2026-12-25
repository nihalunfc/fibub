// Figures and numbers for src/blog/discoveries/north-sea-offshore-wind-farms-move-1-1-mt-mud-settling-and-shear-checked.md,
// made with the maths of the Stokes' law tool (src/lib/sci/stokes.ts: fall, timeToFall), the Function grapher's
// expression engine (src/lib/sci/expr.ts: parse, compile) for the wake formula, and the Uncertainty calculator's
// quadrature rule for a ratio. Run:
//   node scripts/blog-figures/north-sea-offshore-wind-farms-move-1-1-mt-mud-settling-and-shear-checked.mjs
import fs from 'node:fs';
import { fall, timeToFall } from '../../src/lib/sci/stokes.ts';
import { parse, compile } from '../../src/lib/sci/expr.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/north-sea-offshore-wind-farms-move-1-1-mt-mud-settling-and-shear-checked.md', import.meta.url);

// From the paper: Chen, Christiansen, Porz, Miao, Ma, Schrum, Zhang (2026), Communications Earth & Environment 7,
// doi:10.1038/s43247-026-03390-6 (CC BY 4.0). Mud < 0.063 mm; silt settling velocity 0.05 mm/s and critical shear
// stress 0.2 Pa in the reference run, 0.01-0.4 mm/s and 0.05-0.2 Pa across the sensitivity runs (Table 3);
// wind deficit alpha 10 % (5-10 %), wake decay length sigma 30 km (5-70 km), wakes 'up to 70 km'; Table 1 means:
// North Sea mud 1103.1 +- 292.3 kt/yr, POC 45.2 +- 13.7 kt/yr; German Bight mud 580.1 +- 146.3 kt/yr, POC 17.6 +- 4.6;
// natural North Sea sedimentation 13-23.5 Mt/yr; river input ~10 Mt/yr mud and ~0.4 Mt C/yr POC, of which ~0.15 Mt
// and 0.006 Mt C/yr are retained; local net mud gain up to 508 g/m2/yr (~0.6 mm).
// Our assumptions, not the paper's: quartz grains 2650 kg/m3, sea water 1027 kg/m3 and 1.4e-3 Pa s (about 10 C),
// a 30 m water column, a residual drift of 2 cm/s, von Karman constant 0.41, water density 1027 for u* = sqrt(tau/rho).
const RS = 2650, RW = 1027, ETA = 1.4e-3, DEPTH = 30, DRIFT = 0.02, KAPPA = 0.41;
const R = {};
// Stokes: grain diameter that settles at a given speed (v grows as r^2, so scale from one fall() call).
const ref = fall(1e-5, RS, RW, ETA);
const dFromV = (v) => 2 * 1e-5 * Math.sqrt(v / ref.vt);
R.silt = [0.01, 0.05, 0.1, 0.2, 0.4].map((mm) => {
  const v = mm * 1e-3, d = dFromV(v), f = fall(d / 2, RS, RW, ETA);
  return { ws: mm, dUm: d * 1e6, re: f.re, days30m: timeToFall(f.vt, f.tau, DEPTH) / 86400, driftKm: (timeToFall(f.vt, f.tau, DEPTH) * DRIFT) / 1000 };
});
const f63 = fall(31.5e-6, RS, RW, ETA); R.ws63 = f63.vt * 1e3; R.re63 = f63.re;
// Shear: friction velocity at the critical stress, and the Rouse number P = ws / (kappa u*).
R.ustar = [0.05, 0.1, 0.2].map((tau) => ({ tau, ustarMm: Math.sqrt(tau / RW) * 1e3 }));
const P = (wsMm, tau) => (wsMm * 1e-3) / (KAPPA * Math.sqrt(tau / RW));
R.rouse = { ref: P(0.05, 0.2), worst: P(0.4, 0.05), sand1: P(1.0, 0.2) };
// Wake: the paper's centre-line deficit alpha * exp(-x / sigma), evaluated with the Function grapher's engine.
const wake = compile(parse('a*exp(-x/s)'), ['x', 'a', 's']);
R.wake = { at30: wake([30, 10, 30]), at70: wake([70, 10, 30]), onePct: 30 * Math.log(10), onePct5: 5 * Math.log(10), onePct70: 70 * Math.log(10) };
// Budget arithmetic.
const ratio = (a, sa, b, sb) => { const q = a / b; return { q, s: q * Math.hypot(sa / a, sb / b) }; };
R.gbShareMud = ratio(580.1, 146.3, 1103.1, 292.3); R.gbSharePoc = ratio(17.6, 4.6, 45.2, 13.7);
R.pocShare = 45.2 / 1103.1; R.vsNatural = [1103.1 / 23500, 1103.1 / 13000];
R.retainMud = 0.15 / 10; R.retainPoc = 0.006 / 0.4;
R.bulk = 0.508 / 0.6e-3; R.porosity = 1 - R.bulk / RS; // kg/m3 of dry mud per m3 of deposit
R.upper = (1103.1 + 292.3) / 1000;

// Figure 1: Stokes settling speed against grain size, with the paper's silt range.
const ds = []; for (let lg = 0; lg <= Math.log10(80); lg += 0.02) ds.push(10 ** lg);
const f1 = figure(chart({
  title: 'Stokes settling speed of quartz grains in cold sea water', xLabel: 'Grain diameter (µm, log scale)', yLabel: 'log₁₀ settling speed (mm/s)',
  series: [
    { name: 'Stokes, 2650 in 1027 kg/m³', colour: 'var(--c-blog)', x: ds.map(Math.log10), y: ds.map((d) => Math.log10(fall(d * 5e-7, RS, RW, ETA).vt * 1e3)) },
    { name: 'paper’s silt settling speeds', colour: 'var(--c-tools)', kind: 'dots', size: 4, x: R.silt.map((s) => Math.log10(s.dUm)), y: R.silt.map((s) => Math.log10(s.ws)) },
  ],
  vlines: [{ x: Math.log10(63), text: 'mud limit 63 µm', left: true }],
  xDomain: [0, Math.log10(80)], yDomain: [-3, 1], xTicks: [0, Math.log10(2), Math.log10(5), 1, Math.log10(20), Math.log10(50)], xFmt: (v) => String(Math.round(10 ** v)), yTicks: [-3, -2, -1, 0, 1],
  desc: `The paper's 0.01 to 0.4 mm/s silt speeds match Stokes grains of ${R.silt[0].dUm.toFixed(1)} to ${R.silt[4].dUm.toFixed(1)} µm.`,
}), `Figure 1. Settling speed from the Stokes' law tool's maths for quartz grains (our 2650 kg/m³) in sea water at about 10 °C (our 1027 kg/m³, 1.4 × 10⁻³ Pa s). The dots place the paper's silt settling speeds, 0.01 to 0.4 mm/s, on the line: they are grains of ${R.silt[0].dUm.toFixed(1)} to ${R.silt[4].dUm.toFixed(1)} µm, all inside the paper's mud class (below 63 µm, which would sink at ${R.ws63.toFixed(2)} mm/s).`);

// Figure 2: wake deficit with distance for the paper's decay lengths.
const xs = []; for (let x = 0; x <= 120; x += 1) xs.push(x);
const f2 = figure(chart({
  title: 'Wind speed deficit behind a farm: 10 % × e^(−x/σ)', xLabel: 'Distance downwind (km)', yLabel: 'Wind speed deficit (%)',
  series: [5, 30, 70].map((s, i) => ({ name: `σ = ${s} km`, colour: ['var(--muted)', 'var(--c-blog)', 'var(--c-tools)'][i], dash: i === 1 ? undefined : '6 4', x: xs, y: xs.map((x) => wake([x, 10, s])) })),
  hlines: [{ y: 1, text: '1 % deficit' }], vlines: [{ x: R.wake.onePct, text: `${R.wake.onePct.toFixed(0)} km` }],
  xDomain: [0, 120], yDomain: [0, 10.5],
  desc: `With the reference sigma of 30 km the deficit falls to 1 % at ${R.wake.onePct.toFixed(1)} km.`,
}), `Figure 2. The paper's centre-line wake formula, a 10 % wind speed deficit decaying as e^(−x/σ), drawn with the Function grapher's expression engine for the shortest, reference and longest decay lengths it tested. With the reference σ = 30 km the deficit is still ${R.wake.at30.toFixed(1)} % at 30 km and drops below 1 % at ${R.wake.onePct.toFixed(0)} km, matching the "up to 70 km" wakes the paper cites.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'stokes', f1); md = inject(md, 'wake', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
