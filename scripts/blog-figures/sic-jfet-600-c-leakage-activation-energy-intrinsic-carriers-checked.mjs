// Figures and numbers for src/blog/discoveries/sic-jfet-600-c-leakage-activation-energy-intrinsic-carriers-checked.md,
// made with the maths of the Carrier concentration tool (src/lib/sci/carriers.ts: varshni, effDos, intrinsic, solve,
// intrinsicTemperature). Run:
//   node scripts/blog-figures/sic-jfet-600-c-leakage-activation-energy-intrinsic-carriers-checked.mjs
import fs from 'node:fs';
import { varshni, effDos, intrinsic, solve, intrinsicTemperature, KB } from '../../src/lib/sci/carriers.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sic-jfet-600-c-leakage-activation-energy-intrinsic-carriers-checked.md', import.meta.url);

// From the paper: Kaneko, Shibata, Kimoto (2026), APL Electronic Devices 2(3), doi:10.1063/5.0346734 (CC BY 4.0).
// 4H-SiC gap 3.26 eV; double-well p-JFET off-state leakage ~3e-5 mA/mm at 873 K; activation energies 0.39 eV
// (semi-insulating substrate) and 1.28 eV (double well); lower bound Eg/2 = 1.5-1.6 eV; leakage below the detection
// limit up to 473 K, a floor from 573 K; channel 1e18, wells 1.2e16 (n) and 7e15 (p), epilayer 1e15 cm^-3.
// Our assumptions for the material inputs (rounded literature-style values, not from the paper): 4H-SiC Varshni
// alpha 0.65 meV/K, beta 1300 K, with Eg0 3.2966 eV so Eg(300 K) = 3.260 eV; density-of-states masses 0.77 (electrons,
// three valleys) and 1.0 (holes), giving Nc and Nv near 1.7e19 and 2.5e19 at 300 K; Al acceptor 0.20 eV deep.
// Silicon for comparison: Eg0 1.17, alpha 0.473 meV/K, beta 636 K, masses 1.08 and 0.81.
const SIC = { Eg0: 3.2966, alpha: 6.5e-4, beta: 1300, me: 0.77, mh: 1.0 };
const SI = { Eg0: 1.17, alpha: 4.73e-4, beta: 636, me: 1.08, mh: 0.81 };
const ni = (m, T) => intrinsic(effDos(m.me, T), effDos(m.mh, T), varshni(T, m.Eg0, m.alpha, m.beta), T);
const eg = (m, T) => varshni(T, m.Eg0, m.alpha, m.beta);
const slope = (f, a, b) => -KB * Math.log(f(b) / f(a)) / (1 / b - 1 / a); // Arrhenius activation energy between a and b
const R = {};
R.Eg0 = SIC.Eg0; R.Nc300 = effDos(SIC.me, 300); R.Nv300 = effDos(SIC.mh, 300);
R.Eg = { 300: eg(SIC, 300), 573: eg(SIC, 573), 873: eg(SIC, 873) };
R.halfGap = { 573: R.Eg[573] / 2, 873: R.Eg[873] / 2 };
R.ni = {}; R.niSi = {};
for (const T of [300, 473, 573, 673, 873]) { R.ni[T] = ni(SIC, T); R.niSi[T] = ni(SI, T); }
R.niRatio300 = R.niSi[300] / R.ni[300];
R.EaNi = slope((T) => ni(SIC, T), 573, 873); // generation current ~ ni
R.EaNi2 = slope((T) => ni(SIC, T) ** 2, 573, 873); // diffusion current ~ ni^2
R.riseNi = ni(SIC, 873) / ni(SIC, 573);
R.rise = {}; for (const E of [0.39, 1.28]) R.rise[E] = Math.exp((-E / KB) * (1 / 873 - 1 / 573));
// Leakage extrapolated down from 3e-5 mA/mm at 873 K with the measured 1.28 eV and with the ni slope.
const leak = (E, T) => 3e-5 * Math.exp((-E / KB) * (1 / T - 1 / 873));
R.leak = {}; for (const T of [473, 573, 673]) R.leak[T] = { meas: leak(1.28, T), ni: leak(R.EaNi, T) };
R.siVsDw673 = 1e-3 / leak(1.28, 673);
// Where each layer would turn intrinsic (ni = net doping).
const d = (Nd, Na) => ({ Nd, Ed: 0.05, gd: 2, Na, Ea: 0.2, ga: 4 });
R.Ti = { epi: intrinsicTemperature(SIC, d(1e15, 0)), pwell: intrinsicTemperature(SIC, d(0, 7e15)), nwell: intrinsicTemperature(SIC, d(1.2e16, 0)), channel: intrinsicTemperature(SIC, d(0, 1e18), 10, 4000), siEpi: intrinsicTemperature(SI, d(1e15, 0)) };
// Holes in the 1e18 Al-doped channel (Al 0.20 eV deep, our assumption): incomplete ionisation.
R.channel = {}; for (const T of [300, 573, 873]) { const s = solve(T, SIC, d(0, 1e18)); R.channel[T] = { p: s.p, share: s.NaIon / 1e18 }; }

// Figure 1: ni against temperature for SiC and Si, with the doping levels.
const Ts = []; for (let T = 250; T <= 1000; T += 5) Ts.push(T);
const f1 = figure(chart({
  title: 'Intrinsic carriers: 4H-SiC against silicon', xLabel: 'Temperature (K)', yLabel: 'log₁₀ nᵢ (cm⁻³)',
  series: [
    { name: '4H-SiC', colour: 'var(--c-blog)', x: Ts, y: Ts.map((T) => Math.log10(ni(SIC, T))) },
    { name: 'silicon', colour: 'var(--c-tools)', dash: '6 4', x: Ts, y: Ts.map((T) => Math.log10(ni(SI, T))) },
  ],
  hlines: [{ y: 15, text: 'epilayer doping 10¹⁵' }],
  vlines: [{ x: 873, text: '873 K (600 °C)', left: true }],
  xDomain: [250, 1000], yDomain: [-10, 20], yTicks: [-10, -5, 0, 5, 10, 15, 20],
  desc: `At 873 K SiC has ni ${R.ni[873].toExponential(1)} per cm³, below its 1e15 doping; silicon passes 1e15 at ${R.Ti.siEpi.toFixed(0)} K.`,
}), `Figure 1. The intrinsic carrier density from the Carrier concentration tool's maths with our 4H-SiC and silicon inputs. Silicon doped at 10¹⁵ cm⁻³ turns intrinsic near ${R.Ti.siEpi.toFixed(0)} K and stops behaving like a transistor; 4H-SiC with the same doping would not until about ${R.Ti.epi.toFixed(0)} K. At 873 K the SiC curve sits at ${R.ni[873].toExponential(1)} cm⁻³, four orders of magnitude below the epilayer doping.`);

// Figure 2: Arrhenius picture: leakage pinned to 3e-5 mA/mm at 873 K, with the measured 1.28 eV and the ni-limited slope.
const inv = []; for (let x = 1000 / 900; x <= 1000 / 450; x += 0.01) inv.push(x);
const f2 = figure(chart({
  title: 'Off-state leakage slopes, pinned at 873 K', xLabel: '1000 / T (1/K)', yLabel: 'log₁₀ leakage (mA/mm)',
  series: [
    { name: 'measured slope 1.28 eV', colour: 'var(--c-blog)', x: inv, y: inv.map((x) => Math.log10(leak(1.28, 1000 / x))) },
    { name: `nᵢ-limited (${R.EaNi.toFixed(2)} eV)`, colour: 'var(--c-tools)', dash: '6 4', x: inv, y: inv.map((x) => Math.log10(3e-5 * ni(SIC, 1000 / x) / ni(SIC, 873))) },
    { name: 'deep levels 0.39 eV', colour: 'var(--muted)', dash: '2 3', x: inv, y: inv.map((x) => Math.log10(leak(0.39, 1000 / x))) },
  ],
  vlines: [{ x: 1000 / 573, text: '573 K: floor appears' }],
  xDomain: [1000 / 900, 1000 / 450], yDomain: [-16, -3],
  desc: `Between 573 and 873 K, the measured 1.28 eV slope rises ${R.rise[1.28].toFixed(0)} times; ni-limited leakage would rise ${R.riseNi.toExponential(1)} times.`,
}), `Figure 2. Lines of constant activation energy through the paper's off-state leakage of about 3 × 10⁻⁵ mA/mm at 873 K: the measured 1.28 eV of the double-well device, the slope of nᵢ itself from the tool (${R.EaNi.toFixed(2)} eV between 573 and 873 K, steeper than Eg/2 because the gap shrinks and the band densities grow with temperature), and the 0.39 eV of the semi-insulating-substrate device. Only the 873 K anchor and the slopes come from the paper; the curves are our extrapolation.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ni', f1); md = inject(md, 'arrhenius', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v), 1));
