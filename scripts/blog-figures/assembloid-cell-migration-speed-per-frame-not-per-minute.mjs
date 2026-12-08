// Figures for src/blog/discoveries/assembloid-cell-migration-speed-per-frame-not-per-minute.md, made with the maths of
// the Cell tracker (src/lib/sci/cell-tracker.ts and cell-tracker3d.ts: path length, net displacement, straightness,
// speed, time-averaged MSD and the MSD = 2 n D tau^alpha fit).
// Run: node scripts/blog-figures/assembloid-cell-migration-speed-per-frame-not-per-minute.mjs
import fs from 'node:fs';
import { analyse3, trackMsdN } from '../../src/lib/sci/cell-tracker3d.ts';
import { msdFit } from '../../src/lib/sci/cell-tracker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/assembloid-cell-migration-speed-per-frame-not-per-minute.md', import.meta.url);

// Values from Weidman et al. (2026), Front. Cell Dev. Biol. 14: 1880548, doi:10.3389/fcell.2026.1880548 (CC BY).
// Medians over 336 EYFP+ and 337 tdTomato+ cells; frame interval 30 min; tracking in 3-D (n = 3).
const PAPER = [
  { name: 'EYFP+', path: 109.5, net: 49.2, speed: 3.65, varSpeed: 0.021, V: 0.0825, D: 0.317, alpha: 1.232 },
  { name: 'tdTomato+', path: 99.9, net: 41.9, speed: 3.33, varSpeed: 0.018, V: 0.0682, D: 0.276, alpha: 1.116 },
];
const DT = 30; // minutes between frames, from the paper's Table 1

// ---- the paper's own arithmetic
for (const p of PAPER) {
  const steps = p.path / p.speed, perMin = p.speed / DT, sd = Math.sqrt(p.varSpeed), tau = steps * DT;
  const msd = 2 * 3 * p.D * tau + (p.V * tau) ** 2;
  console.log(`${p.name}: path / speed = ${steps.toFixed(3)} frames; as a per-frame step that is ${perMin.toFixed(4)} um/min (${(perMin * 60).toFixed(2)} um/h)`);
  console.log(`   speed s.d. ${sd.toFixed(4)} um/min: CV ${(100 * sd / perMin).toFixed(0)} % against the per-minute reading, ${(100 * sd / p.speed).toFixed(1)} % against the printed number`);
  console.log(`   net / path = ${(p.net / p.path).toFixed(4)}; speed / V = ${(perMin / p.V).toFixed(2)} (per-minute) or ${(p.speed / p.V).toFixed(1)} (as printed)`);
  console.log(`   MSD fit at tau = ${tau} min: 6D tau = ${(6 * p.D * tau).toFixed(0)}, (V tau)^2 = ${((p.V * tau) ** 2).toFixed(0)}, rms = ${Math.sqrt(msd).toFixed(1)} um, rms / median net = ${(Math.sqrt(msd) / p.net).toFixed(2)}`);
  console.log(`   the same data fitted with the 2-D form 4 D tau would give D = ${(1.5 * p.D).toFixed(4)} um^2 per min`);
}

// ---- a synthetic population tuned to the two medians the paper prints, measured with the tool
const STEPS = 30, NCELL = 336, MEDSTEP = 3.65, SIGMA = 0.45, PHI = 0.85;
function build(seed, sigma = SIGMA, phi = PHI) {
  let s = seed >>> 0;
  const R = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const g = () => Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(2 * Math.PI * R());
  const tracks = [];
  for (let i = 0; i < NCELL; i++) {
    const step = MEDSTEP * Math.exp(sigma * g());
    let x = 0, y = 0, z = 0, th = 2 * Math.PI * R(), ph = Math.acos(2 * R() - 1);
    const spots = [{ id: i, frame: 0, x, y, z, q: 1, r: 1 }];
    for (let k = 1; k <= STEPS; k++) {
      th += phi * g(); ph += phi * 0.5 * g();
      x += step * Math.sin(ph) * Math.cos(th); y += step * Math.sin(ph) * Math.sin(th); z += step * Math.cos(ph);
      spots.push({ id: i, frame: k, x, y, z, q: 1, r: 1 });
    }
    tracks.push({ id: i + 1, spots, parents: [], children: [] });
  }
  return tracks;
}
const T = build(20261208);
const med = (a) => { const b = [...a].filter(Number.isFinite).sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const r30 = analyse3(T, { px: 1, dt: DT, zs: 1 }, false, 3);
const r1 = analyse3(T, { px: 1, dt: 1, zs: 1 }, false, 3);
const st = r30.stats;
const medPath = med(st.map((s) => s.path)), medNet = med(st.map((s) => s.net));
const medStraight = med(st.map((s) => s.straight));
console.log(`\nsimulated population (${NCELL} cells, ${STEPS} intervals of ${DT} min):`);
console.log(`  median path ${medPath.toFixed(1)} um, median net ${medNet.toFixed(1)} um`);
console.log(`  median of the per-cell ratios ${medStraight.toFixed(4)} vs ratio of the medians ${(medNet / medPath).toFixed(4)}`);
console.log(`  median speed with dt = 30 min: ${med(st.map((s) => s.speed)).toFixed(4)} um/min; with dt = 1 frame: ${med(r1.stats.map((s) => s.speed)).toFixed(4)} um/frame`);
console.log(`  ensemble D ${r30.ensFit.D.toFixed(4)} um^2/min, alpha ${r30.ensFit.alpha.toFixed(3)}; median per-cell D ${med(st.map((s) => s.D)).toFixed(4)}, alpha ${med(st.map((s) => s.alpha)).toFixed(3)}`);
// how far a median of ratios can sit from a ratio of medians, as the spread in cell speed grows
for (const sg of [0.2, 0.45, 0.7, 0.9]) {
  const q = analyse3(build(20261208, sg), { px: 1, dt: DT, zs: 1 }, false, 3).stats;
  const a = med(q.map((s) => s.straight)), b = med(q.map((s) => s.net)) / med(q.map((s) => s.path));
  console.log(`  spread sigma = ${sg}: median of ratios ${a.toFixed(4)}, ratio of medians ${b.toFixed(4)}, gap ${(a - b).toFixed(4)}`);
}
// alpha over the whole lag range instead of a quarter of the track
const allA = T.map((t) => {
  const co = [t.spots.map((s) => s.x), t.spots.map((s) => s.y), t.spots.map((s) => s.z)], fr = t.spots.map((s) => s.frame);
  const m = trackMsdN(co, fr, STEPS - 5);
  return msdFit(m.map((a) => a.lag * DT), m.map((a) => a.msd)).alpha;
});
console.log(`  median per-cell alpha over all lags instead of a quarter: ${med(allA).toFixed(3)}`);

// ---- Figure 1: ensemble MSD of the simulation against the paper's fitted model
const ens = r30.ensemble;
const taus = ens.map((p) => p.tau);
const fig1 = chart({
  title: 'Mean squared displacement: simulation and the paper’s fit',
  xLabel: 'Lag time τ (min)', yLabel: 'MSD (µm²)',
  desc: 'Ensemble mean squared displacement of a synthetic population tuned to the paper two medians, with the paper own fitted model of six D tau plus V tau squared drawn for comparison.',
  xDomain: [0, 900], yDomain: [0, 7500],
  series: [
    { name: 'Simulated population (our tracks)', x: taus, y: ens.map((p) => p.msd), kind: 'dots', size: 3 },
    { name: 'Paper’s fit, 6Dτ + (Vτ)²', x: taus, y: taus.map((t) => 6 * PAPER[0].D * t + (PAPER[0].V * t) ** 2), kind: 'line', colour: 'var(--c-tools)' },
    { name: 'Diffusion only, 6Dτ', x: taus, y: taus.map((t) => 6 * PAPER[0].D * t), kind: 'line', colour: 'var(--muted)', dash: '5 4' },
  ],
});

// ---- Figure 2: where a median of ratios sits against a ratio of medians
const all = st.map((s) => s.straight).filter(Number.isFinite).sort((a, b) => a - b);
const sorted = all.filter((_, i) => i % 3 === 0), pct = all.map((_, i) => (100 * (i + 0.5)) / all.length).filter((_, i) => i % 3 === 0);
const fig2 = chart({
  title: 'Directionality ratio, cell by cell',
  xLabel: 'Directionality ratio (net ÷ path)', yLabel: 'Cells at or below (%)',
  desc: 'Cumulative distribution of the per-cell directionality ratio in the simulated population. The median of the ratios is higher than the ratio of the two median lengths.',
  xDomain: [0, 1], yDomain: [0, 100],
  series: [{ name: 'Simulated cells', x: sorted, y: pct, kind: 'line', noLegend: true }],
  vlines: [{ x: medStraight, text: 'median of ratios', dy: 0 }, { x: medNet / medPath, text: 'ratio of medians', left: true, dy: 16 }],
  hlines: [{ y: 50 }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'msd', figure(fig1, 'Figure 1. Ensemble mean squared displacement of a synthetic 3-D population tuned only to the paper’s median path length and median net displacement, measured with the Cell tracker’s own MSD code (dots), against the paper’s own fitted drift-plus-diffusion model (solid) and its diffusion term alone (dashed). These are our tracks, not the paper’s data.'));
md = inject(md, 'ratio', figure(fig2, 'Figure 2. The per-cell directionality ratio across the same synthetic population. A median of per-cell ratios sits above the ratio of the two median lengths, which is why 0.50 and 49.2 ÷ 109.5 = 0.449 are not in conflict.'));
fs.writeFileSync(ART, md);
console.log('fig1', fig1.length, 'bytes; fig2', fig2.length, 'bytes');
