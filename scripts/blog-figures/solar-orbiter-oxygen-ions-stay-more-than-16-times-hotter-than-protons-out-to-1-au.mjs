// Figures for src/blog/discoveries/solar-orbiter-oxygen-ions-stay-more-than-16-times-hotter-than-protons-out-to-1-au.md,
// made with the maths of the Plasma waves tool (src/lib/sci/plasma-waves.ts).
// Run: node scripts/blog-figures/solar-orbiter-oxygen-ions-stay-more-than-16-times-hotter-than-protons-out-to-1-au.mjs
import fs from 'node:fs';
import { makePlasma, omegaC, vth, alfvenSpeed, characteristics, QE } from '../../src/lib/sci/plasma-waves.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/solar-orbiter-oxygen-ions-stay-more-than-16-times-hotter-than-protons-out-to-1-au.md', import.meta.url);

// "Paper" = Rivera et al. (2025), ApJL 990, L60, doi:10.3847/2041-8213/adfa97 (CC BY 4.0).
export const PAPER = {
  massProp: 16,              // T(O6+)/T(p) for equal thermal speeds ("mass-proportional")
  ratio03: [30, 40],         // observed ratio at 0.3 au "falls between 30 and 40"
  ratio1: 21.3,              // Tracy et al. (2016) value at 1 au, which the paper's 1 au average falls within
  oExp: -4 / 3,              // O6+ cools adiabatically, T ~ r^(-4/3), 0.3 to 1 au
  drift: [0.4, 0.8], drift0: 0.55, superA: 1.3, // differential flow in units of V_A; some periods 30 % above V_A
  vAexample: 62,             // km/s, one interval in Appendix C
  corona: { T: 2e8, r: 3.5 },  // O5+ in a polar coronal hole reaches about 2e8 K by 3.5 solar radii (UVCS, as cited)
};
const AU = (r) => r;
// Mass of the O-16 nucleus with two electrons left (O6+), in u: 15.994915 - 6 x 0.000548580
const mO6 = 15.994915 - 6 * 0.00054858, mP = 1.007276;

// Implied proton temperature exponent: ratio(r) = ratio03 * (r/0.3)^(oExp - pExp), ending at 21.3 at 1 au.
const pExp = (r03) => PAPER.oExp - Math.log(PAPER.ratio1 / r03) / Math.log(1 / 0.3);
export const R = { pExp30: pExp(30), pExp35: pExp(35), pExp40: pExp(40) };
// Thermal speed ratio sqrt((T_O/T_p) * m_p/m_O), with the tool's vth on two species at the same temperature scale.
const spAt = (TpEV, ratio) => [{ name: 'p', q: QE, m: mP * 1.66053906660e-27, n: 1, T: TpEV * QE }, { name: 'O6+', q: 6 * QE, m: mO6 * 1.66053906660e-27, n: 1, T: ratio * TpEV * QE }];
const vr = (ratio) => { const [p, o] = spAt(10, ratio); return vth(o) / vth(p); };
R.vthRatio = { mp: vr(16), at1au: vr(21.3), at03lo: vr(30), at03hi: vr(40) };
R.massPropExact = mO6 / mP; // the exact mass ratio, so "mass-proportional" is really 15.88, not 16
// Cyclotron frequencies in the Plasma waves tool, with the inputs given in "Check it yourself":
// ne = 5e6 m^-3, B = 5e-9 T (our round 1 au values), ion 1 = protons (share 0.99), ion 2 = O6+ (share 0.01).
const tool = (B) => makePlasma(5e6, [{ A: mP, Z: 1, frac: 0.99 }, { A: mO6, Z: 6, frac: 0.01 }], 10, 10);
const sp1 = tool(5e-9);
const ch = characteristics(sp1, 5e-9).filter((c) => c.kind === 'cyclotron').map((c) => ({ name: c.name, f: c.w / (2 * Math.PI) }));
R.cyc1au = ch; R.fp = Math.abs(omegaC(sp1[1], 5e-9)) / (2 * Math.PI); R.fO = Math.abs(omegaC(sp1[2], 5e-9)) / (2 * Math.PI); R.fRatio = R.fO / R.fp;
R.vA1au = alfvenSpeed(sp1, 5e-9) / 1e3;
R.drift = { lo: PAPER.drift[0] * PAPER.vAexample, hi: PAPER.drift[1] * PAPER.vAexample, mid: PAPER.drift0 * PAPER.vAexample, sup: PAPER.superA * PAPER.vAexample };
// Thermal speed of O5+ at 2e8 K (the coronal-hole value the paper cites), with the tool's vth.
R.vthO5corona = vth({ name: 'O5+', q: 5 * QE, m: (15.994915 - 5 * 0.00054858) * 1.66053906660e-27, n: 1, T: 1.380649e-23 * PAPER.corona.T }) / 1e3;
R.vthO5coronaAt1MK = vth({ name: 'O5+', q: 5 * QE, m: (15.994915 - 5 * 0.00054858) * 1.66053906660e-27, n: 1, T: 1.380649e-23 * 1e6 }) / 1e3;

// Figure 1: T(O6+)/T(p) from 0.3 to 1 au if O6+ cools adiabatically and the ratio ends at 21.3.
const rs = []; for (let r = 0.3; r <= 1.0001; r += 0.01) rs.push(+r.toFixed(2));
const prof = (r03) => rs.map((r) => r03 * (r / 0.3) ** (PAPER.oExp - pExp(r03)));
const f1 = figure(chart({
  title: 'Oxygen-to-proton temperature ratio, 0.3 to 1 au', xLabel: 'Distance from the Sun (au)', yLabel: 'T(O⁶⁺) / T(p)',
  series: [
    { name: 'Starts at 40', x: rs, y: prof(40) },
    { name: 'Starts at 30', x: rs, y: prof(30), dash: '5 4' },
    { name: 'Both adiabatic', x: rs, y: rs.map(() => 35) },
  ],
  xDomain: [0.3, 1], yDomain: [0, 45], hlines: [{ y: 16, text: 'mass-proportional, 16' }],
  desc: `For the ratio to fall from 30 to 40 at 0.3 au to 21.3 at 1 au while oxygen cools adiabatically, protons must cool as r to the power ${R.pExp40.toFixed(2)} to ${R.pExp30.toFixed(2)}: slower than adiabatic, so they are being heated.`,
}), `Figure 1. The ratio between the paper's two end points, assuming oxygen ions cool as r⁻⁴ᐟ³ (as the paper finds) and the proton temperature follows a single power law. The flat line is what would happen if protons cooled adiabatically too. The ratio stays above 16 (equal thermal speeds) all the way.`);

// Figure 2: cyclotron frequencies of protons, alphas and O6+ against field strength (Plasma waves tool maths).
const Bs = []; for (let b = 2; b <= 60.001; b += 1) Bs.push(b);
const fc = (A, Z) => Bs.map((b) => Math.abs(omegaC({ q: Z * QE, m: A * 1.66053906660e-27 }, b * 1e-9)) / (2 * Math.PI));
const f2 = figure(chart({
  title: 'Ion cyclotron frequencies in the solar wind', xLabel: 'Magnetic field (nT)', yLabel: 'Cyclotron frequency (Hz)',
  series: [
    { name: 'Protons', x: Bs, y: fc(mP, 1) },
    { name: 'Alphas (He²⁺)', x: Bs, y: fc(4.001506, 2), dash: '5 4' },
    { name: 'Oxygen O⁶⁺', x: Bs, y: fc(mO6, 6) },
  ],
  xDomain: [0, 60], yDomain: [0, 1], vlines: [{ x: 5, text: '≈1 au' }, { x: 40, text: '≈0.3 au' }],
  desc: `O6+ gyrates at ${R.fRatio.toFixed(3)} of the proton frequency, below the alphas, so outward ion-cyclotron waves meet its resonance first.`,
}), `Figure 2. Cyclotron frequency qB/(2πm) from the Plasma waves tool's maths. The fields of 5 and 40 nT marked at 1 and 0.3 au are our round values, not the paper's. O⁶⁺ has the lowest frequency of the three, so wave energy cascading up from low frequencies reaches its resonance first, one standard explanation for its preferential heating.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ratio', f1); md = inject(md, 'cyclotron', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
