// Figures for src/blog/discoveries/xenon-transient-rk4-step-size-caps-the-neutron-flux.md, made with the
// maths of the ODE solver (src/lib/sci/ode.ts: parseSystem, rk4 and the adaptive rk45).
// Run: node scripts/blog-figures/xenon-transient-rk4-step-size-caps-the-neutron-flux.mjs
import fs from 'node:fs';
import { parseSystem, rk4, rk45 } from '../../src/lib/sci/ode.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/xenon-transient-rk4-step-size-caps-the-neutron-flux.md', import.meta.url);

// --- Inputs, all from the paper's Table 1 and text: Ding, Z. (2018), MATEC Web of Conferences 186: 01004,
// doi:10.1051/matecconf/201818601004 (CC BY 4.0). Iodine-135 and xenon-135 yields and decay constants, the
// xenon microscopic absorption cross-section, the 0.008 cm^-1 macroscopic cross-section, the printed thermal
// flux, and the run of 70 steps of 3600 s.
const gI = 0.061, gX = 0.003, lI = 2.874e-5, lX = 2.027e-5, sX = 2.75e-18, SIG = 0.008;
const PHI_PRINTED = 4.42e20;        // cm^-2 s^-1 as Table 1 prints it
const H = 3600, STEPS = 70, TEND = H * STEPS;
const U = 1e15;                     // our scale: one unit = 1e15 atoms per cm3 (the solver stops above 1e12)

// The system as it is typed into the tool, in scaled units. a and b are the two fission source terms
// (gamma * Sigma * phi / U) and c is the burn-out rate sigma * phi.
const SRC = `lI = 2.874e-5
lX = 2.027e-5
a = 0
b = 0
c = 0
I' = a - lI*I
X' = b + lI*I - lX*X - c*X`;
const sys = parseSystem(SRC);
const make = (phi) => sys.make({ a: (gI * SIG * phi) / U, b: (gX * SIG * phi) / U, c: sX * phi });
const equil = (phi) => [(gI * SIG * phi) / U / lI, ((gI + gX) * SIG * phi) / U / (lX + sX * phi)];

// Exact solution of the shut-down system (two linear equations, no flux).
const exact = (t, I0, X0) => [I0 * Math.exp(-lI * t), X0 * Math.exp(-lX * t) + ((lI * I0) / (lI - lX)) * (Math.exp(-lX * t) - Math.exp(-lI * t))];
const dXdt = (t, I0, X0) => { const [I, X] = exact(t, I0, X0); return lI * I - lX * X; };
const peakT = (I0, X0) => { let a = 1, b = 4e5; for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (dXdt(m, I0, X0) > 0) a = m; else b = m; } return (a + b) / 2; };
const ASYMPTOTE = Math.log(lI / lX) / (lI - lX);          // the burn-out limit, flux-free
const RK4_LIMIT = 2.7852935634368; // largest |lambda|h for which classic RK4 is stable on y' = -lambda y
const fluxCap = (RK4_LIMIT / H - lX) / sX;

// --- What each flux implies.
const row = (phi) => {
  const [I0, X0] = equil(phi), tp = peakT(I0, X0), Xp = exact(tp, I0, X0)[1];
  return { phi, burn: sX * phi, lamH: (sX * phi + lX) * H, Ieq: I0 * U, Xeq: X0 * U, tpH: tp / 3600, Xp: Xp * U, ratio: Xp / X0, rho: ((sX * Xp * U) / SIG) * 1e5 };
};
const FLUXES = [4.42e12, 4.42e13, 1e14, fluxCap, 4.42e14, 1.9645e15, 4.42e16, PHI_PRINTED];
const rows = FLUXES.map(row);
// Invert: which flux gives the paper's reported peak time and peak poisoning?
const solve = (f, target, lo = 1e11, hi = 1e22) => { for (let k = 0; k < 300; k++) { const m = Math.sqrt(lo * hi); if (f(row(m)) < target) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
const fluxFor11h = solve((r) => r.tpH, 11.0);
const fluxFor5e5 = solve((r) => r.rho, 5e5);
const fluxFor3x = solve((r) => r.ratio, 3);

// --- RK4 against the exact solution, shut-down phase (the error does not depend on the flux).
const err = (steps, phi = 4.42e13) => {
  const [I0, X0] = equil(phi), r = rk4(make(0), 0, [I0, X0], TEND, steps);
  if (r.stopped) return { stopped: r.stopped, worst: NaN };
  let worst = 0, at = 0;
  r.t.forEach((t, k) => { const e = exact(t, I0, X0); for (const i of [0, 1]) if (e[i] > 0) { const d = Math.abs(r.y[k][i] - e[i]) / e[i]; if (d > worst) { worst = d; at = t; } } });
  return { worst, at, h: TEND / steps };
};
const ERRS = [70, 140, 280, 560, 1120].map((s) => err(s));
// The operating phase, started from nothing, with the step the paper used.
const operate = (phi) => { const r = rk4(make(phi), 0, [0, 0], TEND, STEPS); return { phi, lamH: (sX * phi + lX) * H, stopped: !!r.stopped, end: r.stopped ? NaN : r.y.at(-1)[1] * U, eq: equil(phi)[1] * U }; };
const OPS = [PHI_PRINTED, 4.42e16, 4.42e15, 4.42e14, fluxCap, 4.42e13, 4.42e12].map(operate);
// The adaptive method as a reference on the same decay.
const refRun = (() => { const [I0, X0] = equil(4.42e13), r = rk45(make(0), 0, [I0, X0], TEND, { rtol: 1e-10, atol: 1e-14 }); const e = exact(TEND, I0, X0); return { steps: r.steps, rejected: r.rejected, rel: Math.abs(r.y.at(-1)[1] - e[1]) / e[1] }; })();

// --- Figure 1: xenon after shutdown, three fluxes, scaled to each one's own operating level.
const TS = Array.from({ length: 141 }, (_, i) => (i * TEND) / 140);
const SHOW = [4.42e12, 4.42e13, fluxCap];
const curves = SHOW.map((phi) => { const [I0, X0] = equil(phi); return { phi, y: TS.map((t) => +(exact(t, I0, X0)[1] / X0).toFixed(4)), tp: peakT(I0, X0) / 3600 }; });
const fig1 = chart({
  title: 'Xenon-135 after shutdown, as a multiple of its operating level',
  xLabel: 'Hours since shutdown', yLabel: 'Xenon ÷ xenon while running',
  series: curves.map((c, i) => ({ name: `flux ${c.phi.toExponential(2)}`, kind: 'line', x: TS.map((t) => t / 3600), y: c.y })),
  xDomain: [0, 70], yDomain: [0, 13],
  vlines: curves.map((c, i) => ({ x: +c.tp.toFixed(2), text: `${c.tp.toFixed(2)} h`, dy: i * 15 })),
  desc: 'Xenon-135 after a shutdown, divided by its level while the reactor was running, for three thermal fluxes in neutrons per square centimetre per second. The dashed lines mark the peak. The higher the flux the later and the larger the peak.',
  height: 300,
});

// --- Figure 2: when the peak comes, against flux, with the paper's own step size as a ceiling.
const PH = Array.from({ length: 121 }, (_, i) => 1e12 * 10 ** ((i * 5) / 120));
const fig2 = chart({
  title: 'When the xenon peak comes, against the flux',
  xLabel: 'Thermal flux (neutrons cm⁻² s⁻¹)', yLabel: 'Hours from shutdown to the peak',
  series: [{ name: '', noLegend: true, kind: 'line', x: PH.map((p) => Math.log10(p)), y: PH.map((p) => +row(p).tpH.toFixed(3)) }],
  xDomain: [12, 17], xTicks: [12, 13, 14, 15, 16, 17], xFmt: (v) => `1e${v}`,
  yDomain: [0, 13],
  hlines: [{ y: +ASYMPTOTE / 3600, text: `limit ${(ASYMPTOTE / 3600).toFixed(2)} h` }, { y: 11, text: 'paper: about 11 h' }],
  vlines: [{ x: +Math.log10(fluxCap).toFixed(3), text: `${fluxCap.toExponential(2)}: the 3600 s step gives up`, left: true, dy: 40 }],
  desc: `Hours from shutdown to the xenon peak, against thermal flux. The peak time rises from about 3 hours at 1e12 to its limit of ${(ASYMPTOTE / 3600).toFixed(2)} hours. The dashed vertical line is the largest flux at which classic RK4 with a 3600 second step is stable.`,
  height: 300,
});

console.log(JSON.stringify({
  burnPrinted: sX * PHI_PRINTED, lamHPrinted: (sX * PHI_PRINTED + lX) * H,
  rk4StepLimitAtPrintedFlux: RK4_LIMIT / (sX * PHI_PRINTED + lX),
  fluxCap, asymptoteH: ASYMPTOTE / 3600, fluxFor11h, fluxFor5e5, fluxFor3x,
  rows: rows.map((r) => ({ phi: r.phi.toExponential(3), burn: r.burn.toExponential(4), lamH: r.lamH.toExponential(4), Ieq: r.Ieq.toExponential(4), Xeq: r.Xeq.toExponential(4), tpH: +r.tpH.toFixed(3), Xp: r.Xp.toExponential(4), ratio: +r.ratio.toFixed(3), rho: r.rho.toExponential(4) })),
  errs: ERRS.map((e) => ({ h: e.h, worstPct: e.worst * 100, at: e.at })),
  errRatios: ERRS.slice(1).map((e, i) => +(ERRS[i].worst / e.worst).toFixed(2)),
  ops: OPS.map((o) => ({ phi: o.phi.toExponential(3), lamH: o.lamH.toExponential(4), stopped: o.stopped, end: Number.isNaN(o.end) ? null : o.end.toExponential(4), eq: o.eq.toExponential(4) })),
  refRun,
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'decay', figure(fig1, 'Figure 1. Xenon-135 after a shutdown, divided by its level while the reactor was running, worked out from the paper’s own decay constants and yields at three thermal fluxes. The dashed lines mark the peak. A low flux gives a small peak after about three and a half hours; only a flux above about 1e14 pushes the peak out to the “about 11 hours” the paper reports.'));
  md = inject(md, 'peak', figure(fig2, 'Figure 2. Hours from shutdown to the xenon peak against thermal flux, from the paper’s decay constants. The peak time climbs to a ceiling of 11.45 hours, which is reached once xenon burn-up is much faster than iodine decay. The vertical line is the largest flux at which the paper’s own 3600-second RK4 step is stable, so the shaded region to its right is unavailable to the method it used.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
