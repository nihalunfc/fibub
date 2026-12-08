// Figures for src/blog/discoveries/microplastics-bottled-water-ftir-bands-pe-from-pp.md, made with the maths of the
// Spectrum viewer (src/lib/sci/spectrum-viewer.ts: parseJcamp, decodeXyData, guessYKind, convertY, reverseX,
// findPeaks, normaliseTrace), the same functions the tool page calls.
// Run: node scripts/blog-figures/microplastics-bottled-water-ftir-bands-pe-from-pp.mjs
import fs from 'node:fs';
import * as V from '../../src/lib/sci/spectrum-viewer.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/microplastics-bottled-water-ftir-bands-pe-from-pp.md', import.meta.url);

// From the paper: Khoiriyah S, Handoko CT, Syaputra MD, Mazlan, Arisandi P, Aprilianti R (2026), BIO Web of
// Conferences 227, 02006, doi:10.1051/bioconf/202622702006 (CC BY 4.0). Stated settings: ATR mode,
// "resolution: 4 cm-1, and number of sample scans: 48", range 4000-650 cm-1 (the paper calls it a "wavelength
// range"), signal-to-noise ratio ">= 5". Band positions it names, with the polymers it assigns them to.
const SETTINGS = { resolution: 4, scans: 48, from: 4000, to: 650, snr: 5 };
const PAPER_BANDS = [
  { at: 3400, what: 'O-H', polymer: 'water or hydroxyl, not assigned to a polymer' },
  { at: 2900, what: 'aliphatic C-H', polymer: 'PE or PP' },
  { at: 1715, what: 'C=O ester', polymer: 'PET' },
  { at: 1550, what: 'aromatic C=C', polymer: 'PS', range: [1500, 1600] },
  { at: 1425, what: 'C-H bending', polymer: 'not assigned', range: [1400, 1450] },
  { at: 1200, what: 'C-O / C-N', polymer: 'nylon or PU', range: [1100, 1300] },
  { at: 870, what: 'aromatic bending', polymer: 'PS' },
  { at: 730, what: 'aromatic bending', polymer: 'PS', range: [700, 900] },
];
// The crystalline polyethylene CH2 rocking doublet (Krimm, Liang and Sutherland 1956): two bands 11 cm-1 apart.
const PE_DOUBLET = [731, 720], SPLIT = PE_DOUBLET[0] - PE_DOUBLET[1];
const PP_METHYL = 1376;   // the methyl bending band that separates polypropylene from polyethylene

// ---- A JCAMP-DX scaffold written by us from the band list above, so the real reader does the reading.
// Band = [centre cm-1, peak absorbance, FWHM cm-1]. The absorbances and widths are OURS, chosen to be typical of
// an ATR spectrum of a mixed plastic particle; nothing here is the paper's measurement.
const SCAFFOLD = [[3400, 0.25, 160], [2918, 0.80, 22], [2850, 0.60, 20], [1715, 0.35, 28], [1463, 0.45, 14],
  [1376, 0.12, 12], [1240, 0.18, 30], [1100, 0.15, 40], [870, 0.08, 16], [731, 0.22, 8], [720, 0.22, 8]];
const lorentz = (x, c, fwhm) => 1 / (1 + ((x - c) / (fwhm / 2)) ** 2);
const STEP = 1, NPT = (SETTINGS.from - SETTINGS.to) / STEP + 1;
const absorb = [];
for (let i = 0; i < NPT; i++) { const v = SETTINGS.to + i * STEP; absorb.push(0.01 + SCAFFOLD.reduce((s, [c, a, w]) => s + a * lorentz(v, c, w), 0)); }
const YF = 1e-5, dataLines = [];
for (let i = 0; i < NPT; i += 8) dataLines.push(`${SETTINGS.to + i * STEP} ${absorb.slice(i, i + 8).map((v) => Math.round(v / YF)).join(' ')}`);
const JCAMP = ['##TITLE=fibub scaffold from the paper\'s band list', '##JCAMP-DX=4.24', '##DATA TYPE=INFRARED SPECTRUM',
  '##XUNITS=1/CM', '##YUNITS=ABSORBANCE', `##FIRSTX=${SETTINGS.to}`, `##LASTX=${SETTINGS.to + (NPT - 1) * STEP}`,
  `##NPOINTS=${NPT}`, '##XFACTOR=1', `##YFACTOR=${YF}`, '##XYDATA=(X++(Y..Y))', ...dataLines, '##END='].join('\n');
const sp = V.parseJcamp(JCAMP)[0];
const read = { n: sp.x.length, xUnits: sp.xUnits, yUnits: sp.yUnits, kind: V.guessYKind(sp), reverseX: V.reverseX(sp), warnings: sp.warnings };
const pctT = V.convertY(sp.y, 'absorbance', 'transmittance').map((v) => v * 100);

// Peaks the tool finds, in absorbance and as dips in per cent transmittance.
const pkA = V.findPeaks(sp.y, 0.02).map((p) => ({ at: sp.x[p.i], prom: +p.prom.toFixed(4) }));
const pkT = V.findPeaks(pctT.map((v) => -v), 0.5).map((p) => ({ at: sp.x[p.i], prom: +p.prom.toFixed(3) }));
const rankA = [...pkA].sort((a, b) => b.prom - a.prom).map((p) => p.at);
const rankT = [...pkT].sort((a, b) => b.prom - a.prom).map((p) => p.at);

// ---- The resolution question, with its exact answers.
// Two equal Lorentzians split by d show two maxima only while FWHM < d sqrt(3); two equal Gaussians only while
// FWHM < d sqrt(2 ln 2). Both follow from the sign of the second derivative at the midpoint.
const LOR_CRIT = SPLIT * Math.sqrt(3), GAU_CRIT = SPLIT * Math.sqrt(2 * Math.log(2));
const doublet = (fwhm, shape = 'lor', A0 = 0.6, lo = 660, hi = 800, step = 0.5) => {
  const s = fwhm / (2 * Math.sqrt(2 * Math.log(2))), x = [], y = [];
  for (let v = lo; v <= hi + 1e-9; v += step) {
    x.push(+v.toFixed(4));
    y.push(A0 * PE_DOUBLET.reduce((t, c) => t + (shape === 'lor' ? lorentz(v, c, fwhm) : Math.exp(-((v - c) ** 2) / (2 * s * s))), 0));
  }
  return { x, y };
};
const peaksAt = (fwhm, shape) => V.findPeaks(doublet(fwhm, shape).y, 1e-9).length;
// The dip between the two maxima, as a fraction of the higher maximum: zero exactly at the critical width.
const valley = (fwhm, shape) => {
  const t = doublet(fwhm, shape), mid = t.y[t.x.indexOf(725.5)] ?? t.y[Math.round(t.y.length / 2)];
  const top = Math.max(...t.y);
  return (top - mid) / top;
};
const WID = []; for (let w = 4; w <= 30; w += 0.5) WID.push(w);
const resolveTable = [6, 10, 15, 19, 19.1, 22, 30].map((w) => ({ fwhm: w, lorPeaks: peaksAt(w, 'lor'), gauPeaks: peaksAt(w, 'gau') }));

// ---- What transmittance does to a band's apparent strength.
const depth = (A) => 100 * (1 - 10 ** -A);
const AS = []; for (let i = 0; i <= 150; i++) AS.push(i / 50);
const satTable = [0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3].map((A) => ({ A, depthPct: +depth(A).toFixed(3) }));

// ---- Wavenumbers as wavelengths, since the paper calls its range a wavelength range.
const um = (w) => 1e4 / w;
const asWavelength = [SETTINGS.from, 3400, 2900, 1715, PP_METHYL, ...PE_DOUBLET, SETTINGS.to].map((w) => ({ cm1: w, um: +um(w).toFixed(4) }));
const resAsUm = { at730: +(um(728) - um(732)).toFixed(4), at3400: +(um(3398) - um(3402)).toFixed(5), splitUm: +(um(720) - um(731)).toFixed(4) };

// ---- Figure 1: the scaffold, read back by the tool and shown as transmittance.
const keep = sp.x.map((v, i) => i).filter((i) => i % 7 === 0 || Math.min(...[2918, 2850, 1715, 1463, 1376, 1240, 1100, 870, 731, 720, 3400].map((c) => Math.abs(sp.x[i] - c))) <= 3);
const fig1 = chart({
  title: 'The paper’s band list, read back as a spectrum',
  xLabel: 'Wavenumber (cm⁻¹), as infrared spectra are drawn', yLabel: 'Transmittance (%)',
  series: [{ name: 'our scaffold, converted by the tool', kind: 'line', x: keep.map((i) => -sp.x[i]), y: keep.map((i) => +pctT[i].toFixed(2)) }],
  xDomain: [-SETTINGS.from, -SETTINGS.to], yDomain: [0, 105], xFmt: (t) => String(Math.round(-t)),
  vlines: [{ x: -2918, text: '2918', left: true }, { x: -1715, text: '1715' }, { x: -725, text: '731/720' }],
  desc: 'A spectrum built from the band positions the paper names, written into a JCAMP-DX file and read back by the Spectrum viewer, then converted from absorbance to per cent transmittance by the tool itself.',
  height: 290,
});

// ---- Figure 2: the polyethylene doublet at three band widths.
const w1 = 8, w2 = +LOR_CRIT.toFixed(3), w3 = 30;
const t1 = doublet(w1), t2 = doublet(w2), t3 = doublet(w3);
const fig2 = chart({
  title: 'Polyethylene’s 731 and 720 cm⁻¹ pair, at three band widths',
  xLabel: 'Wavenumber (cm⁻¹)', yLabel: 'Absorbance (our scaffold)',
  series: [
    { name: `FWHM 8 cm⁻¹: two bands`, kind: 'line', x: t1.x, y: t1.y.map((v) => +v.toFixed(4)) },
    { name: `FWHM ${w2} cm⁻¹: just merged`, kind: 'line', x: t2.x, y: t2.y.map((v) => +v.toFixed(4)), dash: '5 4' },
    { name: `FWHM 30 cm⁻¹: one band`, kind: 'line', x: t3.x, y: t3.y.map((v) => +v.toFixed(4)) },
  ],
  xDomain: [690, 765], yDomain: [0, 0.75],
  desc: 'Two equal bands 11 wavenumbers apart. At 8 wavenumbers wide the viewer finds two peaks; at 19.05 wide, exactly 11 times the square root of 3, they merge into one.',
  height: 290,
});

// ---- Figure 3: the dip between the two peaks against band width, with both exact crossings.
const fig3 = chart({
  title: 'Where the pair stops being two peaks',
  xLabel: 'Band width, FWHM (cm⁻¹)', yLabel: 'Dip between the peaks ÷ peak height',
  series: [
    { name: 'Lorentzian bands', kind: 'line', x: WID, y: WID.map((w) => +Math.max(0, valley(w, 'lor')).toFixed(4)) },
    { name: 'Gaussian bands', kind: 'line', x: WID, y: WID.map((w) => +Math.max(0, valley(w, 'gau')).toFixed(4)) },
  ],
  xDomain: [4, 30], yDomain: [0, 0.55],
  vlines: [{ x: +GAU_CRIT.toFixed(3), text: '11√(2 ln 2) = 12.95', left: true }, { x: +LOR_CRIT.toFixed(3), text: '11√3 = 19.05' }],
  desc: 'The dip between the two maxima, as a fraction of the peak height, against band width. It reaches zero exactly at 11 times the square root of 2 ln 2 for Gaussian bands and 11 times the square root of 3 for Lorentzian ones.',
  height: 290,
});

console.log(JSON.stringify({ read, pkA, pkT, rankA, rankT, LOR_CRIT, GAU_CRIT, resolveTable, satTable, asWavelength, resAsUm,
  bandCount: PAPER_BANDS.length, settings: SETTINGS, jcampBytes: JCAMP.length }, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'scaffold', figure(fig1, 'Figure 1. A spectrum written from the band positions the paper names, saved as a JCAMP-DX file by us and then read, unit-checked, flipped right to left and converted from absorbance to per cent transmittance by the Spectrum viewer itself. The band strengths and widths are ours; the positions are the paper’s.'));
  md = inject(md, 'doublet', figure(fig2, 'Figure 2. The crystalline polyethylene pair at 731 and 720 cm⁻¹, drawn at three band widths. The viewer’s peak finder reports two peaks for the narrow case and one for the wide case; the dashed middle trace is the exact boundary, a width of 11√3 = 19.05 cm⁻¹.'));
  md = inject(md, 'merge', figure(fig3, 'Figure 3. The dip between the two maxima against band width. It vanishes at exactly 11√(2 ln 2) = 12.95 cm⁻¹ for Gaussian bands and 11√3 = 19.05 cm⁻¹ for Lorentzian bands, so peakier bands survive broadening for longer.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
