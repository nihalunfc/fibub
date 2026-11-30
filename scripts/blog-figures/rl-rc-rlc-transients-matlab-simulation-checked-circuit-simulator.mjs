// Figures for src/blog/discoveries/rl-rc-rlc-transients-matlab-simulation-checked-circuit-simulator.md, made with the maths of
// the Circuit simulator (src/lib/sci/eng-circuit.ts).
// Run: node scripts/blog-figures/rl-rc-rlc-transients-matlab-simulation-checked-circuit-simulator.mjs
import fs from 'node:fs';
import { parseNetlist, transient, acSweep, bode, refinePeak } from '../../src/lib/sci/eng-circuit.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rl-rc-rlc-transients-matlab-simulation-checked-circuit-simulator.md', import.meta.url);

// Paper (Semenova, Kazazaeva and Sabychikova 2023, E3S Web of Conferences 389: 01045, doi:10.1051/e3sconf/202338901045,
// CC BY 4.0): RL relay winding E = 20 V, R = 50 ohm, L = 5 mH; RC circuit E = 20 V, R = 50 ohm, C = 10 uF; RLC with
// R = 50 ohm, L = 5 mH, C = 10 uF swept from 0.25 to 1.25 of a "critical" resistance it gives as about 50 ohm.
// Printed: i(tau) = 0.2529 A, simulated 0.2528 A; 70 % of 0.4 A = 0.28 A reached at 0.12 ms; u_C(10 tau) given as 19.86 V,
// simulated 19.85 V at t = 0.002949 s.
const E = 20, R = 50, L = 5e-3, C = 10e-6, I_INF = E / R;
const step = `V1 in 0 PULSE(0 ${E} 0 1n 1n 1 2)\n`;
const rl = transient(parseNetlist(`* RL\n${step}R1 in out ${R}\nL1 out 0 ${L}\n`), 1e-7, 1e-3, 'trap');
const rc = transient(parseNetlist(`* RC\n${step}R1 in out ${R}\nC1 out 0 ${C}\n`), 1e-6, 10e-3, 'trap');
const iL = (t) => rl.i.L1[Math.round(t / 1e-7)];
const uC = (t) => rc.v.out[Math.round(t / 1e-6)];
const tauRL = L / R, tauRC = R * C;
const firstCross = (ts, ys, level) => { for (let k = 1; k < ys.length; k++) if (ys[k] >= level) return ts[k - 1] + ((level - ys[k - 1]) / (ys[k] - ys[k - 1])) * (ts[k] - ts[k - 1]); return NaN; };
const t70 = firstCross(rl.t, rl.i.L1, 0.7 * I_INF);
const t1985 = firstCross(rc.t, rc.v.out, 19.85);
const nums = {
  tauRL, tauRC, iTau: +iL(tauRL).toFixed(4), iInf: I_INF, t70_ms: +(t70 * 1e3).toFixed(4),
  uC_5tau: +uC(5 * tauRC).toFixed(3), uC_10tau: +uC(10 * tauRC).toFixed(4), t1985_ms: +(t1985 * 1e3).toFixed(3),
  exact_5tau: +(E * (1 - Math.exp(-5))).toFixed(3), exact_10tau: +(E * (1 - Math.exp(-10))).toFixed(4),
  rcrit: +(2 * Math.sqrt(L / C)).toFixed(2), f0: +(1 / (2 * Math.PI * Math.sqrt(L * C))).toFixed(1), zetaAt50: +(R / 2 * Math.sqrt(C / L)).toFixed(3),
};
// RLC: capacitor voltage after a 20 V step, for R from 0.25 to 1.25 of the paper's 50 ohm.
const RS = [12.5, 25, 37.5, 50, 62.5];
const rlcRun = RS.map((r) => {
  const t = transient(parseNetlist(`* RLC\n${step}R1 in a ${r}\nL1 a b ${L}\nC1 b 0 ${C}\n`), 1e-6, 6e-3, 'trap');
  const peak = Math.max(...t.v.b), zeta = (r / 2) * Math.sqrt(C / L), exact = zeta < 1 ? Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) : 0;
  const tpk = t.t[t.v.b.indexOf(peak)];
  return { r, zeta: +zeta.toFixed(3), overshoot: +(((peak - E) / E) * 100).toFixed(2), exact: +(exact * 100).toFixed(2), tpk_ms: +(tpk * 1e3).toFixed(3), t };
});
// Resonance from the AC sweep of the same series circuit at R = 50 ohm (capacitor-voltage peak does not need to be at f0 for overdamped), use the current-style output across R instead.
const rlcAc = parseNetlist(`* RLC AC\nV1 in 0 AC 1\nL1 in a ${L}\nC1 a out ${C}\nR1 out 0 ${R}\n`);
const pk = refinePeak(rlcAc, 'out', 600, 900);
nums.acPeak = +pk.f.toFixed(1); nums.acPeakDb = +pk.db.toFixed(3);
console.log(JSON.stringify({ nums, rlc: rlcRun.map(({ t, ...r }) => r) }, null, 1));

// Figure 1: RL current and RC voltage as a fraction of their final value, against time in time constants.
const taus = Array.from({ length: 101 }, (_, i) => i * 0.06);
const fig1 = chart({
  title: 'RL and RC rise on one curve', xLabel: 'Time in time constants (t / tau)', yLabel: 'Fraction of final value',
  series: [
    { name: 'RL current (tau 0.1 ms)', kind: 'line', x: taus, y: taus.map((k) => iL(k * tauRL) / I_INF) },
    { name: 'RC voltage (tau 0.5 ms)', kind: 'line', dash: '5 4', x: taus, y: taus.map((k) => uC(k * tauRC) / E) },
  ],
  xDomain: [0, 6], yDomain: [0, 1.05], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1],
  hlines: [{ y: 1 - Math.exp(-1), text: '63.2 % at one tau' }],
  desc: `Plotted against time in time constants, the RL current and the RC voltage lie on the same curve: ${nums.iTau} A (63.2 %) of the final 0.4 A after one 0.1 ms, and ${nums.uC_5tau} V after five RC time constants.`,
  height: 280,
});
// Figure 2: RLC capacitor voltage, five resistances.
const tms = Array.from({ length: 121 }, (_, i) => i * 0.05);
const pick = (t) => tms.map((ms) => t.v.b[Math.round((ms * 1e-3) / 1e-6)]);
const fig2 = chart({
  title: 'Capacitor voltage after a 20 V step, five resistances', xLabel: 'Time (ms)', yLabel: 'Capacitor voltage (V)',
  series: rlcRun.map((o, k) => ({ name: `${o.r} ohm`, kind: 'line', x: tms, y: pick(o.t), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)', 'var(--c-blog)'][k], dash: k === 4 ? '2 3' : k === 3 ? '6 3' : undefined })),
  xDomain: [0, 6], yDomain: [0, 30], yTicks: [0, 5, 10, 15, 20, 25, 30],
  hlines: [{ y: E, text: 'final 20 V' }],
  desc: `At 12.5 ohm the capacitor overshoots the 20 V step by ${rlcRun[0].overshoot} %, at 25 ohm by ${rlcRun[1].overshoot} %, at 37.5 ohm by ${rlcRun[2].overshoot} %; at 50 and 62.5 ohm it creeps up without overshoot because the critical resistance is ${nums.rcrit} ohm.`,
  height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tau', figure(fig1, 'Figure 1. The RL current and the RC voltage of the paper\'s circuits, simulated with the Circuit simulator\'s maths and plotted against time divided by their own time constants. Both follow 1 minus e to the minus t over tau.'));
  md = inject(md, 'rlc', figure(fig2, 'Figure 2. A series RLC circuit with the paper\'s L of 5 mH and C of 10 uF, driven by a 20 V step for five resistances. Our step response stands in for the paper\'s discharge run; the damping behaviour is the same.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
