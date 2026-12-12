// Figures and numbers for src/blog/discoveries/mira-alma-hotspots-brightness-temperature-and-spectral-index-checked.md,
// made with the maths of the Interferometer uv-coverage tool (src/lib/sci/uvcover.ts: scales), the Radio telescope
// calculator (src/lib/sci/radiotel.ts: brightnessT) and the Blackbody calculator (src/lib/sci/blackbody.ts: planckNu). Run:
//   node scripts/blog-figures/mira-alma-hotspots-brightness-temperature-and-spectral-index-checked.mjs
import fs from 'node:fs';
import { scales } from '../../src/lib/sci/uvcover.ts';
import { brightnessT } from '../../src/lib/sci/radiotel.ts';
import { planckNu } from '../../src/lib/sci/blackbody.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mira-alma-hotspots-brightness-temperature-and-spectral-index-checked.md', import.meta.url);

// From the paper: Andriantsaralaza et al. (2026), A&A 716, A25, doi:10.1051/0004-6361/202661338 (CC BY 4.0).
// T_b = f F / (nu^2 theta_min theta_maj) with F in mJy, nu in GHz, sizes in mas; f = 1.76e9 (disc), 1.22e9 (Gaussian).
// Frequencies ~131.30 to 669.25 GHz; Band 6 ~225 GHz, Band 7 ~338 GHz, Band 9 mean ~666.24 GHz; resolution <= 60 mas;
// disc diameter ~40 to 48 mas; Band 6 disc flux ~117 to 105 mJy; disc T_b ~1600-2200 K; distance ~100 pc.
// Spectral indices: disc overall 2.05 +- 0.08, B4-B7 at maximum 2.11 +- 0.16, B6-B9 1.83 +- 0.10, B7-B9 1.62 +- 0.19;
// hot spot overall 1.86 +- 0.09. Hot-spot shifts: ~1.25 mas in five days (Band 6, Sept 2021), ~4 to ~12 mas within a
// week (Band 7); projected speed "at least 39 km/s"; hot spot ~8 x 7 mas in Band 6.
const MAS = Math.PI / 180 / 3600 / 1000, AU = 1.495978707e11, D_PC = 100;
const NU = { b4: 131.3, b6: 225, b7: 338, b9: 666.24 };
const R = {};

// 1. The brightness-temperature factors: 1 mJy, 1 GHz, 1 mas, for a uniform disc (solid angle pi theta^2 / 4) and a
// Gaussian (pi theta^2 / (4 ln 2)).
R.fDisc = brightnessT(1e-3, (Math.PI / 4) * MAS * MAS, 1e9);
R.fGauss = brightnessT(1e-3, (Math.PI / (4 * Math.LN2)) * MAS * MAS, 1e9);
// 2. Disc brightness temperature in Band 6 (our assumption: 225 GHz, a circular disc of the stated diameters).
R.Tdisc = {};
for (const th of [40, 44, 48]) for (const S of [117, 105]) R.Tdisc[`${th}mas_${S}mJy`] = brightnessT(S * 1e-3, (Math.PI / 4) * (th * MAS) ** 2, NU.b6 * 1e9);
// The hot spot in Band 6: the flux an 8 x 7 mas Gaussian component needs for a brightness temperature (the excess over
// the disc) of 8200 K, and that flux as a share of a 117 mJy disc.
R.SspotmJy = 8200 * 225 * 225 * 8 * 7 / R.fGauss; R.spotShare = R.SspotmJy / 117;
// 3. Resolution lambda/B_max for three longest baselines (our assumption: ALMA's long configurations reach about
// 3.6, 8.5 and 16.2 km); and the longest baseline that gives 60 mas in each band.
R.res = {}; for (const B of [3600, 8500, 16200]) R.res[B] = Object.fromEntries(Object.entries(NU).map(([k, f]) => [k, scales(f * 1e9, 15, B, 12).resolution * 1000]));
R.Bfor60 = Object.fromEntries(Object.entries(NU).map(([k, f]) => [k, (2.99792458e8 / (f * 1e9)) / (60 * MAS)]));
// 4. Spectral index of a single-temperature blackbody between band pairs.
const alpha = (T, n1, n2) => Math.log(planckNu(n2 * 1e9, T) / planckNu(n1 * 1e9, T)) / Math.log(n2 / n1);
R.alphaBB = {};
for (const T of [1600, 2000, 10200]) R.alphaBB[T] = { b4b9: alpha(T, 131.3, 669.25), b6b9: alpha(T, NU.b6, NU.b9), b7b9: alpha(T, NU.b7, NU.b9) };
const MEAS = [['Disc, all bands', 2.05, 0.08], ['Disc, B4 to B7 (max)', 2.11, 0.16], ['Disc, B6 to B9', 1.83, 0.10], ['Disc, B7 to B9', 1.62, 0.19], ['Hot spot, all', 1.86, 0.09]];
R.sigmaBelow = MEAS.map(([n, a, e]) => [n, (alpha(2000, 131.3, 669.25) - a) / e]);
// 5. Projected speed from a position shift at 100 pc: 1 mas = 0.1 au.
const v = (dmas, days) => dmas * 1e-3 * D_PC * AU / (days * 86400) / 1e3;
R.v125in5 = v(1.25, 5); R.v8in7 = v(8, 7); R.shiftFor39in7 = 39 * 1e3 * 7 * 86400 / (D_PC * AU) * 1e3; R.shiftFor39in5 = 39 * 1e3 * 5 * 86400 / (D_PC * AU) * 1e3;

// Figure 1: resolution against frequency
const fs_ = [], r1 = [], r2 = [], r3 = [];
for (let f = 100; f <= 700; f += 10) { fs_.push(f); r1.push(scales(f * 1e9, 15, 3600, 12).resolution * 1000); r2.push(scales(f * 1e9, 15, 8500, 12).resolution * 1000); r3.push(scales(f * 1e9, 15, 16200, 12).resolution * 1000); }
const f1 = figure(chart({
  title: 'ALMA resolution against frequency, and Mira’s size', xLabel: 'Frequency (GHz)', yLabel: 'λ / longest baseline (mas)',
  series: [
    { name: '3.6 km', colour: 'var(--muted)', x: fs_, y: r1 },
    { name: '8.5 km', colour: 'var(--c-tools)', x: fs_, y: r2, dash: '5 4' },
    { name: '16.2 km', colour: 'var(--c-blog)', x: fs_, y: r3 },
  ],
  xDomain: [100, 700], yDomain: [0, 100],
  hlines: [{ y: 44, text: 'star’s disc, about 44 mas' }, { y: 60, text: '60 mas' }, { y: 8, text: 'hot spot, about 8 mas' }],
  vlines: Object.values(NU).map((f) => ({ x: f, text: '' })),
  desc: `With a 16.2 km baseline the resolution is ${R.res[16200].b4.toFixed(0)} mas at 131 GHz and ${R.res[16200].b9.toFixed(1)} mas at 666 GHz.`,
}), `Figure 1. The uv-coverage tool's resolution, λ divided by the longest baseline, for three ALMA-like longest baselines (our assumption). Vertical lines mark Bands 4, 6, 7 and 9. A 60 mas beam needs ${(R.Bfor60.b4 / 1000).toFixed(1)} km at Band 4 but only ${(R.Bfor60.b9 / 1000).toFixed(1)} km at Band 9. The star's 40 to 48 mas disc is about one beam across; the 8 mas hot spot is much smaller than any beam here except the longest baselines at Band 9.`);

// Figure 2: measured spectral indices against a blackbody
const a2000 = alpha(2000, 131.3, 669.25);
const f2 = figure(chart({
  title: 'Spectral index: measured against a single blackbody', xLabel: 'Measurement (see caption)', yLabel: 'Spectral index α (flux ∝ ν^α)',
  series: [
    { name: 'Measured (±1σ)', kind: 'dots', size: 5, colour: 'var(--c-blog)', x: MEAS.map((_, i) => i + 1), y: MEAS.map((m) => m[1]), errors: MEAS.map((m) => m[2]) },
  ],
  xDomain: [0.4, 5.6], yDomain: [1.3, 2.4], xTicks: [1, 2, 3, 4, 5], xFmt: (v) => String(v),
  hlines: [{ y: a2000, text: `blackbody at 2000 K: ${a2000.toFixed(3)}` }],
  desc: MEAS.map((m) => `${m[0]} ${m[1]} ± ${m[2]}`).join('; '),
}), `Figure 2. The paper's spectral indices with their 1σ bars: 1 disc over all bands, 2 disc Bands 4 to 7 near maximum light, 3 disc Bands 6 to 9, 4 disc Bands 7 to 9, 5 the hot spot over all bands. The line is the Blackbody calculator's Planck curve at 2000 K between 131 and 669 GHz (α = ${a2000.toFixed(3)}; no band pair goes below ${Math.min(...Object.values(R.alphaBB[1600])).toFixed(3)} even at 1600 K). A single temperature cannot give α near 1.6 to 1.8 at these frequencies.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'beam', f1); md = inject(md, 'alpha', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
