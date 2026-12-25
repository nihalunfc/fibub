// Figures for src/blog/discoveries/comet-encke-nucleus-328-k-subaru-mid-infrared-hotter-than-fast-spinning-balance.md,
// made with the maths of Earth's energy budget (src/lib/sci/earth-energy.ts) and the Blackbody calculator
// (src/lib/sci/blackbody.ts).
// Run: node scripts/blog-figures/comet-encke-nucleus-328-k-subaru-mid-infrared-hotter-than-fast-spinning-balance.mjs
import fs from 'node:fs';
import { budget, SIGMA, S0 } from '../../src/lib/sci/earth-energy.ts';
import { planckLam, WIEN_LAM } from '../../src/lib/sci/blackbody.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/comet-encke-nucleus-328-k-subaru-mid-infrared-hotter-than-fast-spinning-balance.md', import.meta.url);
// From the paper (Ootsubo et al. 2026, AJ 172, 299, doi:10.3847/1538-3881/aea614, CC BY 4.0), abstract: r_h 1.09 AU,
// Δ 0.27 AU, filters 8.8-24.5 µm, colour temperature 328 ± 7 K, a/b 2.26, a 3.6 km, b 1.6 km (emissivity 1).
// Albedo 0.05 is the earlier value the paper quotes (Fernández et al. 2000). Emissivity 1 as in the paper.
const rh = 1.09, A = 0.05, Tobs = 328, dT = 7, FILTERS = [8.8, 10.5, 11.7, 12.4, 18.8, 24.5];
const S = (r) => S0 / (r * r);
const fast = (r) => budget(A, 0, S(r)).Te;                         // spread over the whole sphere: S/4
const sub = (r) => Math.pow(((1 - A) * S(r)) / SIGMA, 0.25);        // the point under the Sun, no heat carried away: S/1
const res = {
  S: S(rh).toFixed(1), fast1: fast(1).toFixed(1), fast: fast(rh).toFixed(1), sub: sub(rh).toFixed(1),
  ratio: ((Tobs / fast(rh)) ** 4).toFixed(2), share: (4 / (Tobs / fast(rh)) ** 4).toFixed(2),
  rFast328: Math.sqrt(((1 - A) * S0) / (4 * SIGMA * Tobs ** 4)).toFixed(3),
  wienNm: ((WIEN_LAM / Tobs) * 1e9).toFixed(0), wienLo: ((WIEN_LAM / (Tobs + dT)) * 1e6).toFixed(2), wienHi: ((WIEN_LAM / (Tobs - dT)) * 1e6).toFixed(2),
  rel: FILTERS.map((l) => [l, (planckLam(l * 1e-6, Tobs) / planckLam(WIEN_LAM / Tobs, Tobs)).toFixed(3)]),
  sqrtab: Math.sqrt(3.6 * 1.6).toFixed(2), veq: Math.cbrt(3.6 * 1.6 * 1.6).toFixed(2), C: (Tobs - 273.15).toFixed(0),
  fastPeri: fast(0.34).toFixed(0), subPeri: sub(0.34).toFixed(0), fastAph: fast(4.09).toFixed(0),
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: temperature against distance from the Sun for the two limiting cases, with the Subaru measurement.
const rs = Array.from({ length: 191 }, (_, i) => 0.3 + i * 0.02);
const fig1 = chart({
  title: 'Encke at 1.09 AU: 328 K, between the two textbook limits', xLabel: 'Distance from the Sun (AU)', yLabel: 'Temperature (K)',
  series: [
    { name: 'Point under the Sun (no heat spread)', kind: 'line', x: rs, y: rs.map(sub) },
    { name: 'Evenly heated, fast spinner', kind: 'line', x: rs, y: rs.map(fast), colour: 'var(--c-tools)' },
    { name: 'Subaru, 2003: 328 ± 7 K', kind: 'dots', x: [rh, rh, rh], y: [Tobs - dT, Tobs, Tobs + dT], colour: 'var(--ink)' },
  ],
  xDomain: [0.3, 4.1], yDomain: [100, 700], yTicks: [100, 200, 300, 400, 500, 600, 700], xTicks: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4],
  desc: `Equilibrium temperature of a dark (albedo 0.05) nucleus against distance from the Sun. At 1.09 AU the point under the Sun reaches ${res.sub} K and an evenly heated sphere ${res.fast} K; Subaru measured 328 plus or minus 7 K.`,
  height: 290,
});
// Figure 2: the 328 K Planck curve and the six Subaru filters.
const ls = Array.from({ length: 261 }, (_, i) => 4 + i * 0.1);
const pk = planckLam(WIEN_LAM / Tobs, Tobs);
const fig2 = chart({
  title: 'A 328 K body glows brightest at 8.8 µm, where the filters sit', xLabel: 'Wavelength (µm)', yLabel: 'Brightness (share of the peak)',
  series: [{ name: '328 K', kind: 'line', x: ls, y: ls.map((l) => planckLam(l * 1e-6, Tobs) / pk), noLegend: true }],
  xDomain: [4, 30], yDomain: [0, 1.05], yTicks: [0, 0.25, 0.5, 0.75, 1], vlines: FILTERS.map((l) => ({ x: l, text: String(l) })),
  desc: `Planck curve for 328 K, normalised to its peak at ${(WIEN_LAM / Tobs * 1e6).toFixed(2)} micrometres, with the Subaru COMICS filters at 8.8, 10.5, 11.7, 12.4, 18.8 and 24.5 micrometres marked.`,
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'temp', figure(fig1, `Figure 1. How warm a dark nucleus (albedo 0.05, emissivity 1) gets in sunlight at each distance from the Sun, from the Stefan–Boltzmann balance in fibub's Earth's energy budget maths: the point directly under the Sun if no heat flows sideways (upper line) and a fast-spinning, evenly heated body (lower line). The dots are the Subaru colour temperature, 328 ± 7 K at 1.09 AU. A recomputation, not a thermal model fitted to the data.`));
  md = inject(md, 'planck', figure(fig2, `Figure 2. The Planck curve for 328 K from the Blackbody calculator's maths, with the six Subaru/COMICS filters marked. The peak falls at ${(WIEN_LAM / Tobs * 1e6).toFixed(2)} µm, so the 8 to 25 µm filters bracket it on both sides, which is what pins the temperature down.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
