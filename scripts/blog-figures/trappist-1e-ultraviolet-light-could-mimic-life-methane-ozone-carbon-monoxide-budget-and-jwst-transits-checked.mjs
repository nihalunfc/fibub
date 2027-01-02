// Figures and numbers for src/blog/discoveries/trappist-1e-ultraviolet-light-could-mimic-life-methane-ozone-carbon-monoxide-budget-and-jwst-transits-checked.md, made with the
// maths of the Transmission spectra tool (src/lib/sci/transmission-spectra.ts), the Gas law calculator (gas.ts) and the
// Em spectrum tool (photon energy). Run: node scripts/blog-figures/trappist-1e-ultraviolet-light-could-mimic-life-methane-ozone-carbon-monoxide-budget-and-jwst-transits-checked.mjs
import fs from 'node:fs';
import * as S from '../../src/lib/sci/transmission-spectra.ts';
import { solveIdeal } from '../../src/lib/sci/gas.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/trappist-1e-ultraviolet-light-could-mimic-life-methane-ozone-carbon-monoxide-budget-and-jwst-transits-checked.md', import.meta.url);
// From the paper (Sneed et al. 2026, ApJ 1013, 146, CC BY 4.0): 1 bar, 0.1 bar CO2, surface 288.4 K, stratosphere 180 K,
// star 2566 K; CO deposition velocity 1.2e-4 cm/s with life and 1.0e-8 without; O2 5.3 % without life, ~390 ppm with;
// CO "three to four orders of magnitude lower" with life. Planet and star: Agol et al. (2021) via the NASA Exoplanet
// Archive: 0.920 R_E, 0.692 M_E, star 0.1192 R_sun, transit 0.9293 h. Distance 12.43 pc, J 11.354, K 10.296.
// Our assumptions: 90 % N2 + 10 % CO2 (mu 29.6), band widths 0.3, 0.2, 0.6 um and heights 2-6 H, 25 m2, 30 % efficiency,
// R = 50, a 10 ppm floor per transit, white noise, a well-known continuum.
const mol = solveIdeal({ P: 1e5, V: 1e-6, T: 288.4 }).n, n = mol * 6.02214076e23; // molecules in 1 cm3 at the surface
const V = { life: 1.2e-4, none: 1e-8 }, mix = (flux, v) => flux / (v * n);
const MU = 0.9 * 28.0134 + 0.1 * 44.0095, g = S.gravity(0.692 * S.M_EARTH, 0.92 * S.R_EARTH), H = S.scaleHeight(180, 29.6, g);
const Rp = 0.92 * S.R_EARTH, Rs = 0.1192 * S.R_SUN, one = S.featureSize(H, Rp, Rs) * 1e6;
const BANDS = { CH4: ['CH₄', 3.3, 0.3, 0.6, 5.3], CO: ['CO', 4.65, 0.2, 0.6, 5.3], O3: ['O₃', 9.65, 0.6, 5, 12] };
const sigma1 = (b, h) => { const [name, centre, fwhm, lo, hi] = BANDS[b]; return S.bandSignificance({ Rp, H, Rs, alpha: 0, lamRef: 1, refP: 0.1, bands: [{ name, centre, fwhm, height: h }] }, { area: 25, eff: 0.3, duration: 0.9293, transits: 1, floorPpm: 10, Teff: 2566, Rs, dist: 12.43 * S.PC }, lo, hi, 50, 0); };
const need = (b, h, s = 5) => (s / sigma1(b, h)) ** 2;
const R = { n, MU, ratio: V.life / V.none, orders: Math.log10(V.life / V.none), mix: [1e9, 1e10, 1e11].map((f) => [f, mix(f, V.none), mix(f, V.life) * 1e6]), flux1pc: 0.01 * V.none * n, lifeAtThat: 0.01 * V.none / V.life * 1e6, o2ratio: 0.053 / 390e-6,
  g, H: H / 1e3, one, depth: (Rp / Rs) ** 2 * 1e6, H250: S.featureSize(S.scaleHeight(249.7, 29.6, g), Rp, Rs) * 1e6, tsm: S.tsm(0.92, 0.692, 249.7, 0.1192, 11.354).value, h2: S.featureSize(S.scaleHeight(180, 2.3, g), Rp, Rs) * 1e6,
  need: Object.fromEntries(Object.keys(BANDS).map((b) => [b, [2, 4, 6].map((h) => [h, h * one, sigma1(b, h), Math.ceil(need(b, h)), Math.ceil(need(b, h, 3))])])), perYear: 365.25 / 6.101013, eV: [120, 175, 312.5].map((w) => 1239.84198 / w) };
const fl = []; for (let k = 8; k <= 11.001; k += 0.25) fl.push(k);
const ser = (v) => fl.map((k) => +Math.log10(mix(10 ** k, v)).toFixed(3));
const f1 = figure(chart({
  title: 'Carbon monoxide near the ground', xLabel: 'CO reaching the ground (log₁₀ per cm² per s)', yLabel: 'CO share of the air (log₁₀)',
  series: [{ name: 'no life', colour: 'var(--c-tools)', x: fl, y: ser(V.none) }, { name: 'CO-eating microbes', colour: 'var(--c-blog)', dash: '6 4', x: fl, y: ser(V.life) }],
  xDomain: [8, 11], yDomain: [-8, 0], xTicks: [8, 9, 10, 11], yTicks: [-8, -6, -4, -2, 0], yFmt: (v) => String(v).replace('-', '−'),
  desc: 'Two parallel lines a factor of 12,000 apart: for the same supply of carbon monoxide, microbes hold it 4.08 orders of magnitude lower.',
}), 'Figure 1. Our balance, not the paper\'s chemistry model: if the ground is the only place CO is lost, its level is supply ÷ (deposition speed × air density). With the paper\'s two speeds the lines sit 12,000 times apart whatever the supply. On the left axis −2 is 1 % and −6 is one part per million.');
const hs = []; for (let h = 1.5; h <= 8.001; h += 0.25) hs.push(h);
const f2 = figure(chart({
  title: 'Transits JWST would need for 5σ', xLabel: 'Height of the band (scale heights)', yLabel: 'Transits',
  series: Object.keys(BANDS).map((b, i) => ({ name: `${BANDS[b][0]} ${BANDS[b][1]} µm`, colour: ['var(--c-tools)', 'var(--c-blog)', 'var(--ink)'][i], dash: [undefined, '6 4', '2 3'][i], x: hs, y: hs.map((h) => +Math.log10(need(b, h)).toFixed(3)) })),
  hlines: [{ y: Math.log10(R.perYear), text: '' }], xDomain: [1.5, 8], yDomain: [0.5, 3.5], xTicks: [2, 4, 6, 8], yTicks: [1, 2, 3], yFmt: (v) => (10 ** v).toLocaleString('en'),
  desc: 'Ozone needs the most transits, then carbon monoxide, then methane; at four scale heights 187, 93 and 29.',
}), `Figure 2. Transits needed with photon noise and a 10 ppm floor only. The band heights are our assumption; each scale height is ${one.toFixed(1)} ppm. Ozone is the hardest of the three, because the star is faint at 9.7 µm. The dashed level line marks ${R.perYear.toFixed(0)} transits, one full year of them.`);
let md = fs.readFileSync(ART, 'utf8'); md = inject(md, 'co', f1); md = inject(md, 'transits', f2); fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v)));
