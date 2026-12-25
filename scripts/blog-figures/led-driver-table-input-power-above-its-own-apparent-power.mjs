// Figures for src/blog/discoveries/led-driver-table-input-power-above-its-own-apparent-power.md, made with the
// maths of the LCR phasors tool (src/lib/sci/lcr-phasors.ts: impedance, current, phase, power factor and power).
// Run: node scripts/blog-figures/led-driver-table-input-power-above-its-own-apparent-power.mjs
import fs from 'node:fs';
import { lcr } from '../../src/lib/sci/lcr-phasors.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/led-driver-table-input-power-above-its-own-apparent-power.md', import.meta.url);

// Values printed in Table 1 of Lapsongphon and Pullteap (2018), MATEC Web of Conferences 192: 02067 (CC BY 4.0).
const COLS = [
  { id: 'Reference driver', Vin: 225, Iin: 0.47, Pin: 106.72, Vout: 71.66, Iout: 1.4, Pout: 100.32, eta: 0.94, PF: 0.96, THD: 0.17 },
  { id: 'Modified flyback', Vin: 225, Iin: 0.47, Pin: 106.36, Vout: 71.88, Iout: 1.39, Pout: 99.91, eta: 0.9393, PF: 0.95, THD: 0.1703 },
];
const F = 50; // Thailand mains frequency
const BIGC = 1; // 1 F: X_C = 3.2 mOhm at 50 Hz, so the tool's series capacitor is negligible (a plain R-L circuit)

const audit = COLS.map((c) => {
  const S = c.Vin * c.Iin;
  const Z = c.Vin / (c.Pin / (c.PF * c.Vin)), R = Z * c.PF, X = Math.sqrt(Z * Z - R * R), L = X / (2 * Math.PI * F);
  const tool = lcr(R, L, BIGC, F, c.Vin);
  const cos1 = c.PF * Math.sqrt(1 + c.THD ** 2), I1 = (c.Pin / (c.PF * c.Vin)) / Math.sqrt(1 + c.THD ** 2);
  const Z1 = c.Vin / I1, R1 = Z1 * cos1, X1 = Math.sqrt(Z1 * Z1 - R1 * R1), L1 = X1 / (2 * Math.PI * F);
  const fund = lcr(R1, L1, BIGC, F, c.Vin);
  return {
    id: c.id, S, VoutIout: c.Vout * c.Iout, etaFromP: (c.Pout / c.Pin) * 100, pfImplied: c.Pin / S,
    IinNeeded: c.Pin / (c.PF * c.Vin), VinNeeded: c.Pin / (c.PF * c.Iin), PinIfPFright: S * c.PF,
    etaIfPFright: (c.Pout / (S * c.PF)) * 100, pfAt255: c.Pin / (255 * c.Iin), pfBestRounding: c.Pin / (c.Vin * (c.Iin + 0.005)),
    distCeiling: 1 / Math.sqrt(1 + c.THD ** 2), cos1, phi1: (Math.acos(cos1) * 180) / Math.PI,
    equiv: { R, L, Z, I: tool.I, pf: tool.pf, P: tool.P, phi: (tool.phi * 180) / Math.PI },
    fundEquiv: { R: R1, L: L1, I: fund.I, pf: fund.pf, P: fund.P },
  };
});

// Figure 1: the input current the table's own numbers require.
const Is = Array.from({ length: 161 }, (_, i) => 0.4 + i * 0.001);
const fig1 = chart({
  title: 'Power factor the table implies, against input current', xLabel: 'Input current I_in (A rms)', yLabel: 'P_in / (V_in × I_in)',
  series: COLS.map((c, k) => ({ name: c.id, kind: 'line', x: Is, y: Is.map((I) => +(c.Pin / (c.Vin * I)).toFixed(5)), colour: k ? 'var(--c-tools)' : 'var(--c-blog)' })),
  xDomain: [0.4, 0.56], yDomain: [0.85, 1.2],
  bands: [{ x0: 0.465, x1: 0.475, text: 'printed 0.47 A' }],
  hlines: [{ y: 1, text: 'ceiling: P cannot exceed V × I' }, { y: 0.96, text: 'printed power factor 0.96' }],
  vlines: [{ x: +audit[0].IinNeeded.toFixed(4), text: '0.494 A' }, { x: +audit[1].IinNeeded.toFixed(4), text: '0.498 A', dy: 16 }],
  desc: 'The ratio of the printed input power to volts times amps, as the input current is varied. At the printed 0.47 A the ratio is above 1, which no circuit can do; the printed power factor of 0.96 is reached only near 0.494 A.',
  height: 290,
});

// Figure 2: the tool's own power and apparent power for a series R-L circuit on the paper's 225 V supply.
const Ls = Array.from({ length: 121 }, (_, i) => i * 0.01);
const R0 = audit[0].equiv.R;
const rows = Ls.map((L) => lcr(R0, L, BIGC, F, 225));
const fig2 = chart({
  title: 'LCR phasors: real power never passes apparent power', xLabel: 'Inductance in series with 437.2 Ω (H)', yLabel: 'Power on a 225 V, 50 Hz supply',
  series: [
    { name: 'Apparent power V × I (VA)', kind: 'line', x: Ls, y: rows.map((s) => +(225 * s.I).toFixed(4)) },
    { name: 'Real power V I cos φ (W)', kind: 'line', x: Ls, y: rows.map((s) => +s.P.toFixed(4)) },
  ],
  xDomain: [0, 1.2], yDomain: [0, 120],
  hlines: [{ y: 105.75, text: "the paper's 225 V × 0.47 A = 105.75 VA" }],
  vlines: [{ x: +audit[0].equiv.L.toFixed(4), text: '0.406 H: the equivalent circuit' }],
  desc: 'For a resistor of 437.2 ohms in series with an inductor on a 225 V, 50 Hz supply, the apparent power and the real power both fall as the inductance grows, and the real power curve stays below the apparent power curve everywhere.',
  height: 290,
});

// Figure 3: the ceiling the paper's own current distortion puts on the total power factor.
const Ts = Array.from({ length: 121 }, (_, i) => i * 0.005);
const fig3 = chart({
  title: 'What 17 % current distortion allows', xLabel: 'Current distortion THD_i', yLabel: 'Total power factor',
  series: [
    { name: 'Ceiling with a perfect phase (1/√(1+THD²))', kind: 'line', x: Ts, y: Ts.map((t) => +(1 / Math.sqrt(1 + t * t)).toFixed(5)) },
    { name: 'With cos φ₁ = 0.974 (what the table needs)', kind: 'line', x: Ts, y: Ts.map((t) => +(audit[0].cos1 / Math.sqrt(1 + t * t)).toFixed(5)) },
  ],
  xDomain: [0, 0.6], yDomain: [0.8, 1.01],
  hlines: [{ y: 0.96, text: 'printed 0.96' }],
  vlines: [{ x: 0.17, text: 'printed THD_i 17 %' }],
  xFmt: (v) => `${Math.round(v * 100)} %`,
  desc: 'The highest total power factor a load with a given current distortion can reach, against the distortion. At 17 per cent distortion the ceiling is 0.986, so a total power factor of 0.96 needs a displacement factor of 0.974.',
  height: 290,
});

console.log(JSON.stringify(audit.map((a) => ({
  id: a.id, S: +a.S.toFixed(3), VoutIout: +a.VoutIout.toFixed(4), etaFromP: +a.etaFromP.toFixed(3),
  pfImplied: +a.pfImplied.toFixed(5), IinNeeded: +a.IinNeeded.toFixed(4), VinNeeded: +a.VinNeeded.toFixed(2),
  PinIfPFright: +a.PinIfPFright.toFixed(3), etaIfPFright: +a.etaIfPFright.toFixed(2), pfAt255: +a.pfAt255.toFixed(4),
  pfBestRounding: +a.pfBestRounding.toFixed(4), distCeiling: +a.distCeiling.toFixed(5), cos1: +a.cos1.toFixed(5),
  phi1: +a.phi1.toFixed(3),
  equiv: { R: +a.equiv.R.toFixed(3), L: +a.equiv.L.toFixed(6), Z: +a.equiv.Z.toFixed(3), I: +a.equiv.I.toFixed(6), pf: +a.equiv.pf.toFixed(6), P: +a.equiv.P.toFixed(4), phi: +a.equiv.phi.toFixed(3) },
  fundEquiv: { R: +a.fundEquiv.R.toFixed(3), L: +a.fundEquiv.L.toFixed(6), I: +a.fundEquiv.I.toFixed(6), pf: +a.fundEquiv.pf.toFixed(6), P: +a.fundEquiv.P.toFixed(4) },
})), null, 1));
let maxRatio = 0;
for (let r = 1; r <= 200; r++) for (let k = 1; k <= 60; k++) { const s = lcr(r * 5, k * 0.02, BIGC, F, 225); maxRatio = Math.max(maxRatio, s.P / (225 * s.I)); }
console.log('highest real/apparent over 12,000 R-L circuits:', maxRatio);

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pf', figure(fig1, 'Figure 1. The power factor Table 1 implies, P_in / (V_in × I_in), as the input current is varied. The shaded strip is the printed 0.47 A with one unit in its last decimal place either way; the dashed ceiling at 1.00 is what no load can pass. The printed 0.96 and 0.95 need about 0.494 A and 0.498 A. Built from the printed values with the LCR phasors maths.'));
  md = inject(md, 'pq', figure(fig2, 'Figure 2. The LCR phasors tool run across 121 inductances in series with 437.2 Ω on a 225 V, 50 Hz supply. The real power it reports stays under the apparent power at every point; the two meet only at zero inductance.'));
  md = inject(md, 'thd', figure(fig3, 'Figure 3. The highest total power factor a load can reach for a given current distortion, and the curve for the displacement factor of 0.974 that Table 1 needs. Our calculation from the paper\'s printed distortion figure.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
