// Spectrum viewer: the JCAMP-DX reader, the absorbance/transmittance conversion, the axis rules and peak picking
// by prominence, pinned to exact identities. Added with the blog article "Microplastics in bottled water: the FTIR
// bands that tell PE from PP" (src/blog/discoveries/microplastics-bottled-water-ftir-bands-pe-from-pp.md), on the
// band list and instrument settings printed by Khoiriyah S, Handoko CT, Syaputra MD, Mazlan, Arisandi P,
// Aprilianti R (2026), BIO Web of Conferences 227, 02006, doi:10.1051/bioconf/202622702006 (CC BY 4.0).
import * as V from '../../src/lib/sci/spectrum-viewer.ts';

const lorentz = (x, c, fwhm) => 1 / (1 + ((x - c) / (fwhm / 2)) ** 2);
const gauss = (x, c, fwhm) => { const s = fwhm / (2 * Math.sqrt(2 * Math.log(2))); return Math.exp(-((x - c) ** 2) / (2 * s * s)); };

export default async (check, h) => {
  // ---- Absorbance and transmittance are exact inverses, and the decade points are exact.
  const A = [0, 1, 2, 3, 0.30102999566398114];
  const T = V.convertY(A, 'absorbance', 'transmittance');
  check('spectrum-viewer: absorbance 0, 1, 2, 3 are transmittances 1, 0.1, 0.01, 0.001', T[0] === 1 && T[1] === 0.1 && Math.abs(T[2] - 0.01) < 1e-17 && Math.abs(T[3] - 0.001) < 1e-18);
  h.near('spectrum-viewer: absorbance log10(2) is exactly half transmittance', T[4], 0.5, 1e-15);
  const back = V.convertY(T.map((v) => v * 100), 'transmittance-pct', 'absorbance');
  check('spectrum-viewer: per cent transmittance converts back to absorbance', back.every((v, i) => Math.abs(v - A[i]) < 1e-14));
  h.near('spectrum-viewer: 10 % transmittance is absorbance 1 exactly', V.convertY([10], 'transmittance-pct', 'absorbance')[0], 1, 1e-15);
  check('spectrum-viewer: a non-positive transmittance has no absorbance', Number.isNaN(V.convertY([0], 'transmittance-pct', 'absorbance')[0]));

  // ---- A JCAMP-DX file in the (X++(Y..Y)) form, built from the band list the paper prints. The band strengths and
  // widths are ours; the centres are the paper's, plus the two polyethylene rocking bands at 731 and 720 cm-1.
  const BANDS = [[3400, 0.25, 160], [2918, 0.80, 22], [2850, 0.60, 20], [1715, 0.35, 28], [1463, 0.45, 14],
    [1376, 0.12, 12], [1240, 0.18, 30], [1100, 0.15, 40], [870, 0.08, 16], [731, 0.22, 8], [720, 0.22, 8]];
  const LO = 650, HI = 4000, N = HI - LO + 1, YF = 1e-5, y = [];
  for (let i = 0; i < N; i++) { const v = LO + i; y.push(0.01 + BANDS.reduce((s, [c, a, w]) => s + a * lorentz(v, c, w), 0)); }
  const lines = [];
  for (let i = 0; i < N; i += 8) lines.push(`${LO + i} ${y.slice(i, i + 8).map((v) => Math.round(v / YF)).join(' ')}`);
  const file = ['##TITLE=fibub scaffold', '##JCAMP-DX=4.24', '##DATA TYPE=INFRARED SPECTRUM', '##XUNITS=1/CM',
    '##YUNITS=ABSORBANCE', `##FIRSTX=${LO}`, `##LASTX=${HI}`, `##NPOINTS=${N}`, '##XFACTOR=1', `##YFACTOR=${YF}`,
    '##XYDATA=(X++(Y..Y))', ...lines, '##END='].join('\n');
  const sp = V.parseJcamp(file);
  check('spectrum-viewer: the scaffold reads as one spectrum with every point', sp.length === 1 && sp[0].x.length === N && sp[0].warnings.length === 0);
  check('spectrum-viewer: header fields are read, not guessed', sp[0].xUnits === '1/CM' && sp[0].yUnits === 'ABSORBANCE' && sp[0].x[0] === LO && sp[0].x[N - 1] === HI && sp[0].kind === 'line');
  check('spectrum-viewer: the y kind and the axis direction are read correctly', V.guessYKind(sp[0]) === 'absorbance' && V.reverseX(sp[0]) === true && V.reverseX({ xUnits: 'NANOMETERS', dataType: 'UV/VIS SPECTRUM' }) === false);
  h.rel('spectrum-viewer: YFACTOR is applied', sp[0].y[sp[0].x.indexOf(2918)], Math.round(y[2918 - LO] / YF) * YF, 1e-12);
  // Every band centre comes back, and the ranking by absorbance differs from the ranking by transmittance depth.
  const found = V.findPeaks(sp[0].y, 0.02).map((p) => sp[0].x[p.i]);
  check('spectrum-viewer: all eleven band centres are found', found.join() === BANDS.map((b) => b[0]).sort((a, b) => a - b).join());
  const pct = V.convertY(sp[0].y, 'absorbance', 'transmittance').map((v) => v * 100);
  const dips = V.findPeaks(pct.map((v) => -v), 0.5);
  check('spectrum-viewer: a monotonic conversion neither creates nor destroys a peak', dips.map((p) => sp[0].x[p.i]).join() === found.join());
  const rank = (ps) => [...ps].sort((a, b) => b.prom - a.prom).map((p) => sp[0].x[p.i]).join();
  check('spectrum-viewer: transmittance depth ranks the bands differently from absorbance', rank(V.findPeaks(sp[0].y, 0.02)) === '2918,2850,1463,1715,731,3400,1240,1100,1376,720,870' && rank(dips) === '2918,1463,1715,2850,731,3400,1240,1100,1376,870,720');

  // ---- Resolving a pair of equal bands d apart. Two maxima survive only while FWHM < d sqrt(3) for Lorentzian
  // bands and FWHM < d sqrt(2 ln 2) for Gaussian ones (the sign of the second derivative at the midpoint).
  const D = 11, LOR = D * Math.sqrt(3), GAU = D * Math.sqrt(2 * Math.log(2));
  h.rel('spectrum-viewer: the Lorentzian limit for an 11 cm-1 split is 11 root 3', LOR, 19.05255888325765, 1e-15);
  h.rel('spectrum-viewer: the Gaussian limit for an 11 cm-1 split is 11 root (2 ln 2)', GAU, 12.951510247670221, 1e-15);
  const pair = (fwhm, f) => { const out = []; for (let v = 660; v <= 800 + 1e-9; v += 0.5) out.push(0.6 * (f(v, 731, fwhm) + f(v, 720, fwhm))); return out; };
  const nPeaks = (fwhm, f) => V.findPeaks(pair(fwhm, f), 1e-9).length;
  check('spectrum-viewer: the Lorentzian pair splits below 11 root 3 and merges above it', nPeaks(19, lorentz) === 2 && nPeaks(19.1, lorentz) === 1 && nPeaks(6, lorentz) === 2 && nPeaks(30, lorentz) === 1);
  check('spectrum-viewer: the Gaussian pair splits below 11 root (2 ln 2) and merges above it', nPeaks(12.9, gauss) === 2 && nPeaks(13, gauss) === 1 && nPeaks(10, gauss) === 2);
  // The same pair searched downwards in per cent transmittance must behave identically.
  const dipsOf = (fwhm, f) => V.findPeaks(V.convertY(pair(fwhm, f), 'absorbance', 'transmittance').map((v) => -v * 100), 1e-9).length;
  check('spectrum-viewer: the same boundary holds for transmittance dips', dipsOf(19, lorentz) === 2 && dipsOf(19.1, lorentz) === 1);

  // ---- Normalisation and the two-column reader.
  const nm = V.normaliseTrace([1, 2, 3], [2, -6, 3], 'max');
  check('spectrum-viewer: normalise by the largest absolute value', nm.join() === '0.3333333333333333,-1,0.5');
  const mm = V.normaliseTrace([1, 2, 3], [2, 6, 4], 'minmax');
  check('spectrum-viewer: min-max normalisation puts the ends at 0 and 1', mm[0] === 0 && mm[1] === 1 && mm[2] === 0.5);
  const cols = V.parseColumns('700 0.1\n701 0.2\n702 0.15\n', 'two columns');
  check('spectrum-viewer: a two-column paste reads as one spectrum', cols.length === 1 && cols[0].x.join() === '700,701,702' && cols[0].y.join() === '0.1,0.2,0.15');
  check('spectrum-viewer: the CSV writer keeps the pairs', V.toCsv({ x: [700, 701], y: [0.1, 0.2] }, 'cm-1', 'A') === 'cm-1,A\n700,0.1\n701,0.2');
};
