// Figures for src/blog/discoveries/geminids-crack-thermal-stress-20-kelvin-surface-heating-before-melting.md,
// made with the maths of the Thermal mismatch tool (src/lib/sci/thermalstress.ts) and the Heat conduction solver
// (src/lib/sci/phconduct.ts).
// Run: node scripts/blog-figures/geminids-crack-thermal-stress-20-kelvin-surface-heating-before-melting.mjs
import fs from 'node:fs';
import { filmStress } from '../../src/lib/sci/thermalstress.ts';
import { slab1D } from '../../src/lib/sci/phconduct.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/geminids-crack-thermal-stress-20-kelvin-surface-heating-before-melting.md', import.meta.url);
// From the paper (Henych et al. 2026, A&A 706, A26, doi:10.1051/0004-6361/202557701, CC BY 4.0), Sect. 3:
// Lamé parameters λ 17.2 GPa, μ 17.6 GPa; α 8.5e-6 /K; c 850 J/(kg K); K 1 W/(m K); bulk density 2260 kg/m³;
// tensile strength 10 MPa; start 293 K; melting about 1800 K; entry speed 36.0 km/s at zenith distance 43.5°.
const lam = 17.2, mu = 17.6, alpha = 8.5e-6, c = 850, K = 1, rho = 2260, sigT = 10, T0 = 293, Tmelt = 1800, v = 36.0, zd = 43.5;
const E = (mu * (3 * lam + 2 * mu)) / (lam + mu);     // GPa
const nu = lam / (2 * (lam + mu));
const kappa = K / (rho * c);                           // m²/s
// The hot skin as a "film" (CTE α) on a cold core that does not expand (CTE 0): σ = E/(1−ν) (0 − αΔT), compression.
const skin = (dT) => filmStress(E * 1000, nu, { a0: alpha }, { a0: 0 }, 20, 20 + dT).sigma; // MPa
const perK = -skin(1);
const dTten = sigT / perK, dTgri = (8 * sigT) / perK, dTmelt = Tmelt - T0;
// Heat soaking into a flat surface held hot (upper bound on the depth): Heat conduction solver, 5 mm slab, far side insulated.
const times = [0.25, 1, 3.2];
const sl = slab1D({ L: 0.005, k: K, alpha: kappa, T0: 0, left: { type: 'fixed', T: 1 }, right: { type: 'insulated' }, tEnd: 3.2, n: 201, steps: 6400, times });
const depthAt = (prof, f) => { const xs = sl.x; for (let i = 1; i < xs.length; i++) if (prof[i] < f) return xs[i - 1] + (xs[i] - xs[i - 1]) * (prof[i - 1] - f) / (prof[i - 1] - prof[i]); return NaN; };
const pathTo = (h) => (200 - h) / Math.cos((zd * Math.PI) / 180);
const res = {
  E: E.toFixed(1), nu: nu.toFixed(3), biax: (E / (1 - nu)).toFixed(1), perK: perK.toFixed(3),
  dTten: dTten.toFixed(1), dTgri: dTgri.toFixed(0), dTmelt, stressAtMelt: perK * dTmelt,
  kappa: kappa.toExponential(3),
  half: sl.profiles.map((p) => [p.t, (depthAt(p.T, 0.5) * 1000).toFixed(2), (depthAt(p.T, 0.1) * 1000).toFixed(2)]),
  diffLen: times.map((t) => [t, (2 * Math.sqrt(kappa * t) * 1000).toFixed(2)]),
  path116: pathTo(116).toFixed(1), t116: (pathTo(116) / v).toFixed(2), tScale: (7 / Math.cos((zd * Math.PI) / 180) / v).toFixed(2),
  rhoAir50: (50 / (v * 1000) ** 2).toExponential(2), rhoAir150: (150 / (v * 1000) ** 2).toExponential(2),
  bar1500: 1500 * perK,
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: compressive stress in the skin against surface heating, with the two failure levels and the melting point.
const dts = Array.from({ length: 161 }, (_, i) => i * 10);
const fig1 = chart({
  title: 'A Geminid skin reaches its strength long before it melts', xLabel: 'Surface warming above the cold core (K)', yLabel: 'Compression in the skin (MPa)',
  series: [{ name: 'σ = E α ΔT / (1 − ν)', kind: 'line', x: dts, y: dts.map((d) => -skin(d)), noLegend: true }],
  xDomain: [0, 1600], yDomain: [0, 800], yTicks: [0, 200, 400, 600, 800], xTicks: [0, 500, 1000, 1500], xFmt: (t) => String(t),
  vlines: [{ x: dTten, text: `${Math.round(dTten)} K` }, { x: dTgri, text: `${Math.round(dTgri)} K` }, { x: dTmelt, text: 'melts' }],
  desc: `Biaxial compression in a thin heated surface layer on a cold core, ${perK.toFixed(3)} MPa per kelvin. It reaches 10 MPa after ${dTten.toFixed(0)} K of warming and 80 MPa after ${dTgri.toFixed(0)} K; melting needs about ${dTmelt} K.`,
  height: 280,
});
// Figure 2: how far the heat gets in 0.25, 1 and 3.2 s.
const fig2 = chart({
  title: 'In a few seconds the heat reaches only a millimetre or two', xLabel: 'Depth below the surface (mm)', yLabel: 'Share of the surface warming',
  series: sl.profiles.map((p, i) => ({ name: `after ${p.t} s`, kind: 'line', x: sl.x.map((x) => x * 1000), y: p.T, colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  xDomain: [0, 5], yDomain: [0, 1], yTicks: [0, 0.25, 0.5, 0.75, 1], xTicks: [0, 1, 2, 3, 4, 5],
  desc: `Temperature rise inside a flat surface suddenly held hot, as a share of the surface rise, after 0.25, 1 and 3.2 seconds, for conductivity 1 W per metre kelvin, density 2260 and heat capacity 850. Half the surface warming reaches ${res.half.map((h) => h[1]).join(', ')} mm.`,
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'stress', figure(fig1, `Figure 1. Compression in a thin, hot surface skin held by a cold core, from the Thin film formula in fibub's Thermal mismatch maths with the paper's material values (E ${res.E} GPa and ν ${res.nu} from its Lamé parameters, α 8.5 × 10⁻⁶ /K). The marks show 10 MPa (the paper's tensile strength, at ${dTten.toFixed(0)} K), 80 MPa (Griffith's limit for biaxial compression, eight times the tensile strength, at ${dTgri.toFixed(0)} K) and melting. A recomputation of the scale of the effect, not the paper's full spherical model.`));
  md = inject(md, 'depth', figure(fig2, `Figure 2. How deep heat gets into a flat surface suddenly held hot, from the Heat conduction solver's maths (Crank–Nicolson, 5 mm slab, far side insulated) with the paper's conductivity, density and heat capacity. A sudden, held surface temperature is the fastest case, so these depths are upper bounds; the paper's own model gives a skin of about 1 mm.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
