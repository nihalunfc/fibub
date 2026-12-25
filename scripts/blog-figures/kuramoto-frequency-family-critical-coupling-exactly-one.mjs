// Figures for src/blog/discoveries/kuramoto-frequency-family-critical-coupling-exactly-one.md, made with the maths
// of the Kuramoto model tool (src/lib/sci/kuramoto-model.ts: freqPdf, g0, kcTheory, rTheory, rLorentz, sampleFreqs,
// buildNetwork, the Kuramoto integrator).
// Run: node scripts/blog-figures/kuramoto-frequency-family-critical-coupling-exactly-one.mjs
import fs from 'node:fs';
import * as KM from '../../src/lib/sci/kuramoto-model.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/kuramoto-frequency-family-critical-coupling-exactly-one.md', import.meta.url);
const PI = Math.PI;
const dist = (kind, width, capMult = 20) => ({ kind, width, centre: 1, cap: capMult * width });

// --- the paper's family g_n(w) = c_n / (w^(2n) + Delta^(2n)) with the width rule from its Figure 4 caption ---
// Normalising gives c_n = n Delta^(2n-1) sin(pi/2n) / pi, hence g_n(0) = n sin(pi/2n) / (pi Delta)
// and Kc = 2/(pi g_n(0)) = 2 Delta / (n sin(pi/2n)).
const DeltaRule = (n) => (n / 2) * Math.sin(PI / (2 * n));
const g0n = (n, D) => (n * Math.sin(PI / (2 * n))) / (PI * D);
const Kcn = (n, D) => 2 / (PI * g0n(n, D));

const NS = Array.from({ length: 24 }, (_, i) => i + 1);
const fig1 = chart({
  title: 'The paper’s width rule holds the critical coupling at 1', xLabel: 'Family index n', yLabel: 'Value',
  series: [
    { name: 'Critical coupling Kc', kind: 'line', x: NS, y: NS.map((n) => +Kcn(n, DeltaRule(n)).toFixed(6)) },
    { name: 'Half-width Δ(n)', kind: 'line', x: NS, y: NS.map((n) => +DeltaRule(n).toFixed(4)), colour: 'var(--c-tools)' },
    { name: 'Density at zero g(0)', kind: 'line', x: NS, y: NS.map((n) => +g0n(n, DeltaRule(n)).toFixed(6)), colour: 'var(--ink)', dash: '4 3' },
  ],
  xDomain: [1, 24], yDomain: [0, 1.15],
  hlines: [{ y: PI / 4, text: 'π/4 = 0.7854' }],
  desc: 'With the width rule Delta = (n/2) sin(pi/2n) the critical coupling stays at exactly 1 and the density at zero stays at 2/pi for every member of the family, while the half-width itself rises from 0.5 towards pi/4.',
  height: 290,
});

// --- the paper's Figure 1 case: n = 1 (a Lorentzian), Delta = 1, no delay ---
const GAMMA = 1;
const KS = Array.from({ length: 46 }, (_, i) => 1 + i * 0.2);           // 1.0 to 10.0
const oa = KS.map((K) => +KM.rLorentz(GAMMA, K).toFixed(4));
const capped = KS.map((K) => +KM.rTheory(dist('lorentz', GAMMA, 20), K).toFixed(4));
// a finite-size run at the paper's N = 1000, with the tool's own default cut-off
const N = 1000, net = KM.buildNetwork({ kind: 'all', k: 0, p: 0, A: 0, matrix: '' }, N, 1);
const om = KM.sampleFreqs(dist('lorentz', GAMMA, 20), N, 7, 'quantile');
const SIMK = [1, 2, 3, 4, 6, 8];
const sim = SIMK.map((K) => {
  const s = new KM.Kuramoto(om, net, KM.initialPhases(N, 'random', 3), { K, alpha: 0, D: 0, m: 0, dt: 0.01 }, 5);
  s.steps(4000);
  return +s.averageR(40).toFixed(4);
});
const fig2 = chart({
  title: 'Order parameter against coupling, Lorentzian of half-width 1', xLabel: 'Coupling K', yLabel: 'Order parameter r',
  series: [
    { name: 'Exact √(1 − 2γ/K)', kind: 'line', x: KS, y: oa },
    { name: 'Cut-off 20 × width', kind: 'line', x: KS, y: capped, colour: 'var(--c-tools)', dash: '5 3' },
    { name: 'N = 1000 run', kind: 'dots', x: SIMK, y: sim, size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [0, 10], yDomain: [0, 1],
  vlines: [{ x: 2, text: 'Kc = 2γ = 2' }],
  desc: 'The long-time order parameter against the coupling for a Lorentzian of half-width 1. The exact curve starts at K = 2 and reaches 0.7071 at K = 4. The tool default cut-off of 20 widths lifts the curve slightly, and a 1000-oscillator simulation lands on the cut-off curve, not the exact one.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'family', figure(fig1, `Figure 1. The paper's own width rule Δ = (n/2) sin(π/2n), from its Figure 4 caption, worked through the critical-coupling formula Kc = 2/(π g(0)). The density at zero comes out at 2/π = 0.63662 and the critical coupling at exactly 1 for every n, while the half-width itself climbs from 0.5 at n = 1 towards π/4 in the uniform limit.`));
md = inject(md, 'order', figure(fig2, `Figure 2. The order parameter against coupling for the paper's Figure 1 case (n = 1, half-width 1, no delay). Solid: the exact result √(1 − 2γ/K), which gives 0 at K = 1 and 0.70711 at K = 4. Dashed: the same self-consistency integral with fibub's default Lorentzian cut-off of 20 widths. Dots: a 1000-oscillator run, which follows the dashed curve, so the whole gap is the cut-off and not finite size.`));
fs.writeFileSync(ART, md);

// --- everything the article quotes ---
console.log('n, Delta(n), g_n(0), Kc');
for (const n of [1, 2, 5, 10, 100, 1000]) console.log(' ', n, DeltaRule(n).toFixed(8), g0n(n, DeltaRule(n)).toFixed(10), Kcn(n, DeltaRule(n)).toFixed(12));
console.log('2/pi =', (2 / PI).toFixed(10), ' pi/4 =', (PI / 4).toFixed(10));
for (const c of [20, 200, 2000]) console.log(`tool lorentz width 0.5, cut-off x${c}: g0 ${KM.g0(dist('lorentz', 0.5, c)).toFixed(8)}, Kc ${KM.kcTheory(dist('lorentz', 0.5, c)).toFixed(8)}`);
console.log('tool uniform width pi/4: Kc', KM.kcTheory(dist('uniform', PI / 4)).toFixed(10), '(closed form 4w/pi =', (4 * (PI / 4) / PI).toFixed(10) + ')');
console.log('tool parabola width 1: Kc', KM.kcTheory(dist('parabola', 1)).toFixed(8), '(8w/3pi =', (8 / (3 * PI)).toFixed(8) + ')');
for (const c of [20, 2000]) console.log(`Fig1 case, cut-off x${c}: Kc ${KM.kcTheory(dist('lorentz', 1, c)).toFixed(6)}, r(K=1) ${KM.rTheory(dist('lorentz', 1, c), 1).toFixed(6)}, r(K=4) ${KM.rTheory(dist('lorentz', 1, c), 4).toFixed(6)}`);
console.log('rLorentz(1, 4) =', KM.rLorentz(1, 4).toFixed(8), ' 1/sqrt2 =', (1 / Math.SQRT2).toFixed(8));
console.log('simulation N=1000:', SIMK.map((K, i) => `K=${K} r=${sim[i]}`).join('  '));
console.log('  exact at those K:', SIMK.map((K) => +KM.rLorentz(1, K).toFixed(4)).join(', '));
console.log('  cut-off theory  :', SIMK.map((K) => +KM.rTheory(dist('lorentz', 1, 20), K).toFixed(4)).join(', '));
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
