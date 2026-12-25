// Figures for src/blog/discoveries/mertis-mercury-thermal-infrared-noon-peak-4-micron-night-23-micron-why-7-to-40.md,
// made with the maths of the EM spectrum explorer (src/lib/sci/em-spectrum.ts) and the Blackbody calculator
// (src/lib/sci/blackbody.ts).
// Run: node scripts/blog-figures/mertis-mercury-thermal-infrared-noon-peak-4-micron-night-23-micron-why-7-to-40.mjs
import fs from 'node:fs';
import { planckLam, bandFraction, WIEN_LAM, SIGMA, KB } from '../../src/lib/sci/blackbody.ts';
import { photon } from '../../src/lib/sci/em-spectrum.ts';
import { S0 } from '../../src/lib/sci/earth-energy.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mertis-mercury-thermal-infrared-noon-peak-4-micron-night-23-micron-why-7-to-40.md', import.meta.url);
// From the paper (Hiesinger et al. 2020, Space Sci Rev 216, 110, doi:10.1007/s11214-020-00732-4, CC BY 4.0):
// spectrometer (TIS) 7-14 µm, 78 channels, spectral resolution up to 90 nm; radiometer (TIR) 7-40 µm, two channels;
// about 500 m resolution globally; surface from about -150 °C (midnight) to 450 °C (noon); uncooled microbolometer
// 160 × 120 pixels of 35 µm; detector held to 10 mK within 20-40 °C; 3,068.5 g, 9.9-12.4 W.
// Not from the paper: Bond albedo 0.088 (NASA Mercury fact sheet), perihelion/aphelion 0.307499/0.466697 AU.
const Tn = -150 + 273.15, Td = 450 + 273.15, A = 0.088;
const flux = (T, l1, l2) => SIGMA * T ** 4 * bandFraction(l1 * 1e-6, l2 * 1e-6, T);
const kTeV = (T) => (KB * T) / 1.602176634e-19;
const sub = (r, eps) => Math.pow(((1 - A) * S0) / (r * r) / (eps * SIGMA), 0.25);
const res = {
  wien: { night: ((WIEN_LAM / Tn) * 1e6).toFixed(2), noon: ((WIEN_LAM / Td) * 1e6).toFixed(3) },
  frac: { night714: bandFraction(7e-6, 14e-6, Tn).toFixed(4), night740: bandFraction(7e-6, 40e-6, Tn).toFixed(4), noon714: bandFraction(7e-6, 14e-6, Td).toFixed(4), noon740: bandFraction(7e-6, 40e-6, Td).toFixed(4), nightLong40: bandFraction(40e-6, 1, Tn).toFixed(4) },
  flux: { night714: flux(Tn, 7, 14).toFixed(3), night740: flux(Tn, 7, 40).toFixed(2), noon714: flux(Td, 7, 14).toFixed(0), noon740: flux(Td, 7, 40).toFixed(0) },
  contrast714: (flux(Td, 7, 14) / flux(Tn, 7, 14)).toFixed(0), contrast740: (flux(Td, 7, 40) / flux(Tn, 7, 40)).toFixed(0),
  photon: [7, 14, 40].map((l) => { const p = photon(l * 1e-6); return [l, p.eV.toFixed(4), (p.f / 1e12).toFixed(2), (p.eV / kTeV(293.15)).toFixed(2), (p.eV / kTeV(313.15)).toFixed(2)]; }),
  kT20: kTeV(293.15).toFixed(4), kT40: kTeV(313.15).toFixed(4),
  channel: (7000 / 78).toFixed(1), R7: (7000 / 90).toFixed(0), R14: (14000 / 90).toFixed(0),
  sub: { peri1: sub(0.307499, 1).toFixed(1), peri09: sub(0.307499, 0.9).toFixed(1), aph1: sub(0.466697, 1).toFixed(1), aph09: sub(0.466697, 0.9).toFixed(1) },
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: Planck curves for noon and midnight, each scaled to its own peak, with the MERTIS bands marked.
const ls = Array.from({ length: 300 }, (_, i) => 1 + i * 0.2);
const norm = (T) => ls.map((l) => planckLam(l * 1e-6, T) / planckLam(WIEN_LAM / T, T));
const fig1 = chart({
  title: 'Noon peaks at 4 µm, midnight at 23.5 µm', xLabel: 'Wavelength (µm)', yLabel: 'Brightness (share of each peak)',
  series: [
    { name: 'Noon, 450 °C (723 K)', kind: 'line', x: ls, y: norm(Td) },
    { name: 'Midnight, −150 °C (123 K)', kind: 'line', x: ls, y: norm(Tn), colour: 'var(--c-tools)' },
  ],
  bands: [{ x0: 7, x1: 14, text: 'spectrometer' }],
  vlines: [{ x: 40, text: 'radiometer to 40 µm' }],
  xDomain: [0, 60], yDomain: [0, 1.05], xTicks: [0, 7, 14, 20, 30, 40, 50, 60], yTicks: [0, 0.25, 0.5, 0.75, 1],
  desc: `Planck curves for Mercury's noon (723 K) and midnight (123 K) surface, each scaled to its own peak, at ${res.wien.noon} and ${res.wien.night} micrometres. The MERTIS spectrometer covers 7 to 14 micrometres and its radiometer 7 to 40.`,
  height: 290,
});
// Figure 2: share of the emitted power inside each MERTIS band, against surface temperature.
const Ts = Array.from({ length: 133 }, (_, i) => 90 + i * 5);
const fig2 = chart({
  title: 'How much of the glow each MERTIS band catches', xLabel: 'Surface temperature (K)', yLabel: 'Share of emitted power (%)',
  series: [
    { name: 'Radiometer, 7–40 µm', kind: 'line', x: Ts, y: Ts.map((T) => 100 * bandFraction(7e-6, 40e-6, T)) },
    { name: 'Spectrometer, 7–14 µm', kind: 'line', x: Ts, y: Ts.map((T) => 100 * bandFraction(7e-6, 14e-6, T)), colour: 'var(--c-tools)' },
  ],
  vlines: [{ x: Tn, text: 'midnight' }, { x: Td, text: 'noon' }],
  xDomain: [90, 750], yDomain: [0, 100], xTicks: [100, 200, 300, 400, 500, 600, 700], yTicks: [0, 20, 40, 60, 80, 100],
  desc: `Share of a black body's power between 7 and 14 micrometres and between 7 and 40 micrometres. At 123 K the spectrometer band holds ${(100 * res.frac.night714).toFixed(1)} percent and the radiometer band ${(100 * res.frac.night740).toFixed(1)} percent.`,
  height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'planck', figure(fig1, `Figure 1. Planck curves from fibub's Blackbody calculator maths for Mercury's surface at noon (450 °C) and midnight (−150 °C), the extremes the paper gives, each scaled to its own peak. The shaded strip is the spectrometer's 7 to 14 µm range; the dashed line is the radiometer's upper limit at 40 µm. In absolute terms the noon surface is thousands of times brighter in this band.`));
md = inject(md, 'share', figure(fig2, `Figure 2. The share of a black body's emitted power that falls inside each MERTIS band, for surface temperatures from 90 to 750 K, from bandFraction() in fibub's blackbody maths. The 7 to 14 µm band catches at most 47.5 %, for a surface near 380 K; the 7 to 40 µm radiometer band peaks at 88 % near 253 K and still keeps more than half of the glow of a surface as cold as Mercury's night.`));
fs.writeFileSync(ART, md);
