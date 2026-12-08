// Figures for src/blog/discoveries/yebes-40m-k-ka-receiver-jy-per-kelvin-implies-41-5-m-dish.md, made with the maths of
// the Radio telescope calculator (src/lib/sci/radiotel.ts: scope() for the beam, the effective area, the K/Jy gain, the
// SEFD and the radiometer equation).
// Run: node scripts/blog-figures/yebes-40m-k-ka-receiver-jy-per-kelvin-implies-41-5-m-dish.mjs
import fs from 'node:fs';
import { scope, KB, C } from '../../src/lib/sci/radiotel.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/yebes-40m-k-ka-receiver-jy-per-kelvin-implies-41-5-m-dish.md', import.meta.url);

// Inputs from the paper: Lopez-Perez et al. (2026), A&A 705, A17 (CC BY). Its Table 6 prints, for each 1 GHz step of
// the K/Ka band, the half-power beam width (arcsec), the forward efficiency, the aperture efficiency, the main-beam
// efficiency and the Jy/K conversion of the Yebes 40 m telescope. The table's own footnote says the beam width is
// 1.14 lambda/D from physical-optics simulations of the illumination.
// Columns: frequency (GHz), HPBW ("), eta_A, eta_MB, Jy/K, Jy/K uncertainty.
const T6 = [
  [18.5, 95.3, 0.579, 0.669, 3.52, 0.21],
  [19.5, 90.4, 0.558, 0.645, 3.64, 0.35],
  [20.5, 86.0, 0.539, 0.623, 3.78, 0.22],
  [21.5, 82.0, 0.529, 0.612, 3.86, 0.10],
  [22.5, 78.4, 0.523, 0.604, 3.91, 0.07],
  [23.5, 75.0, 0.519, 0.600, 3.93, 0.06],
  [24.5, 72.0, 0.509, 0.588, 4.02, 0.05],
  [25.5, 69.2, 0.514, 0.594, 3.97, 0.06],
  [26.5, 66.5, 0.483, 0.558, 4.22, 0.05],
  [27.5, 64.1, 0.475, 0.549, 4.30, 0.07],
  [28.5, 61.9, 0.471, 0.545, 4.33, 0.07],
  [29.5, 59.8, 0.459, 0.531, 4.45, 0.08],
  [30.5, 57.8, 0.451, 0.522, 4.53, 0.09],
  [31.5, 56.0, 0.464, 0.538, 4.39, 0.09],
];
// Table 7 of the same paper: the computed (theoretical) illumination and aperture efficiencies at three frequencies.
const T7 = [[18, 0.75, 0.72], [25, 0.68, 0.65], [32.3, 0.62, 0.57]];
const D = 40; // the telescope's diameter, in the paper's title
const SURF = [0.225, 0.184]; // surface error (mm) before and after the astigmatism correction, from section 3
const ASEC = (180 / Math.PI) * 3600;

// The tool's own numbers for every row, from the paper's own aperture efficiency.
const rows = T6.map(([f, hpbw, ea, emb, jyk, djyk]) => {
  const s = scope({ D, eta: ea, tsys: 50, f: f * 1e9, n: 1, npol: 2, bw: 1e9 });
  const lam = C / (f * 1e9);
  return {
    f, hpbw, ea, emb, jyk, djyk,
    lamMm: lam * 1e3,
    beamTool: s.hpbw * ASEC, // the tool's 1.2 lambda/D
    beam114: ((1.14 * lam) / D) * ASEC, // the table's own footnote
    jykTool: 1 / s.gain, // Jy per K for this efficiency and a 40 m dish
    impliedEta: ea * (1 / s.gain) / jyk, // the efficiency the printed Jy/K implies for a 40 m dish
    impliedArea: (2 * KB) / (jyk * 1e-26 * ea), // the geometric area the printed Jy/K implies
  };
});
const r4 = (v) => +v.toFixed(4);
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };

const beamErr = Math.max(...rows.map((r) => Math.abs(r.beam114 - r.hpbw)));
const beamToolHigh = mean(rows.map((r) => r.beamTool / r.hpbw - 1));
const jykRatio = rows.map((r) => r.jykTool / r.jyk);
const areaImplied = mean(rows.map((r) => r.impliedArea));
const dImplied = 2 * Math.sqrt(areaImplied / Math.PI);
const ratioMB = rows.map((r) => r.emb / r.ea);

// Candidate readings of the Jy/K column, each scored by how far it lands from the printed three digits.
const base = (2 * KB) / (Math.PI * (D / 2) ** 2) / 1e-26; // Jy/K for an efficiency of 1 on a 40 m dish
const models = {
  'aperture efficiency, 40 m': (r) => base / r.ea,
  'main-beam efficiency, 40 m': (r) => base / r.emb,
  'geometric mean of the two, 40 m': (r) => base / Math.sqrt(r.ea * r.emb),
  'aperture efficiency, 41.51 m': (r) => (2 * KB) / (Math.PI * (dImplied / 2) ** 2) / 1e-26 / r.ea,
};
const score = Object.fromEntries(Object.entries(models).map(([k, f]) => {
  const d = rows.map((r) => f(r) - r.jyk);
  return [k, { rms: Math.sqrt(mean(d.map((v) => v * v))), worst: Math.max(...d.map(Math.abs)) }];
}));

// Ruze: how much of the measured efficiency fall a surface error of this size can explain.
const ruze = (f, sigMm) => Math.exp(-(((4 * Math.PI * sigMm) / (((C / (f * 1e9)) * 1e3))) ** 2));
const ruzeFall = SURF.map((s) => 1 - ruze(31.5, s) / ruze(18.5, s));
const measFall = 1 - rows[13].ea / rows[0].ea;
const illumFall = 1 - T7[2][1] / T7[0][1];

// Sensitivity: what the 7.7 % offset does to a quoted noise level. OUR ASSUMPTION: a flat system temperature of
// 50 K, a 1 GHz band, two polarisations and 10 minutes on source; the paper gives no Tsys table.
const TSYS = 50, BW = 1e9, TINT = 600;
const noise = rows.map((r) => {
  const s = scope({ D, eta: r.ea, tsys: TSYS, f: r.f * 1e9, n: 1, npol: 2, bw: BW });
  const fromTool = s.sigma(TINT) * 1e3; // mJy
  const fromPaper = (TSYS * r.jyk) / Math.sqrt(2 * BW * TINT) * 1e3; // mJy, SEFD = Tsys x (Jy/K)
  return { f: r.f, fromTool, fromPaper };
});

const out = {};

out.beam = chart({
  title: 'Beam width of the Yebes 40 m across the K/Ka band',
  xLabel: 'Frequency (GHz)', yLabel: 'Half-power beam width (arcsec)',
  series: [
    { name: 'Table 6 of the paper', x: rows.map((r) => r.f), y: rows.map((r) => r.hpbw), kind: 'dots', size: 3 },
    { name: 'fibub tool, 1.2 lambda/D', x: rows.map((r) => r.f), y: rows.map((r) => r.beamTool) },
    { name: 'the table footnote, 1.14 lambda/D', x: rows.map((r) => r.f), y: rows.map((r) => r.beam114), dash: '5 4' },
  ],
  desc: 'The paper’s beam widths sit exactly on 1.14 lambda over D; the tool’s default taper gives a beam about 5 per cent wider.',
});

out.jyk = chart({
  title: 'Jy per kelvin: the printed column against the printed efficiency',
  xLabel: 'Frequency (GHz)', yLabel: 'Jy per kelvin',
  series: [
    { name: 'Table 6 of the paper', x: rows.map((r) => r.f), y: rows.map((r) => r.jyk), kind: 'dots', size: 3, errors: rows.map((r) => r.djyk) },
    { name: 'tool, 40 m and the printed efficiency', x: rows.map((r) => r.f), y: rows.map((r) => r.jykTool) },
    { name: `tool, ${dImplied.toFixed(2)} m dish`, x: rows.map((r) => r.f), y: rows.map((r) => models['aperture efficiency, 41.51 m'](r)), dash: '5 4' },
  ],
  desc: 'The printed conversion runs about 7.7 per cent below the one the printed aperture efficiency gives for a 40 m dish.',
});

out.eta = chart({
  title: 'Aperture efficiency: measured, implied and computed',
  xLabel: 'Frequency (GHz)', yLabel: 'Aperture efficiency',
  series: [
    { name: 'Table 6, measured', x: rows.map((r) => r.f), y: rows.map((r) => r.ea), kind: 'dots', size: 3 },
    { name: 'implied by the printed Jy/K', x: rows.map((r) => r.f), y: rows.map((r) => r.impliedEta), kind: 'dots', size: 3, colour: 'var(--c-tools)' },
    { name: 'Table 7, computed', x: T7.map((t) => t[0]), y: T7.map((t) => t[2]), dash: '5 4', colour: 'var(--ink)' },
  ],
  desc: 'Turning the printed Jy/K back into an efficiency with a 40 m dish gives values about 7.7 per cent above the measured column.',
});

{
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'beam', figure(out.beam, 'Figure 1. The paper’s printed half-power beam widths (dots) against 1.14 lambda/D, the relation its own footnote names, and against the 1.2 lambda/D the fibub tool uses by default. The printed column sits on 1.14 lambda/D to better than a tenth of an arcsecond.'));
  md = inject(md, 'jyk', figure(out.jyk, 'Figure 2. The paper’s Jy-per-kelvin column with its printed error bars, against the value the same table’s aperture efficiency gives for a 40 m dish, and against the same sum for a 41.51 m dish. The printed column sits 7.7 per cent low for 40 m.'));
  md = inject(md, 'eta', figure(out.eta, 'Figure 3. Reading the printed Jy-per-kelvin column backwards through the tool’s gain formula gives an aperture efficiency (blue) about 7.7 per cent above the measured column (amber). The computed values of the paper’s Table 7 are shown for comparison.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', Object.entries(out).map(([k, s]) => `${k} ${(s.length / 1024).toFixed(1)} KB`).join(', '));
}

// Everything the article quotes.
console.log('beam: 1.14 l/D worst miss', beamErr.toFixed(3), 'arcsec; tool/paper mean', (beamToolHigh * 100).toFixed(2), '%');
console.log('beam rows (f, paper, 1.14, tool):');
rows.forEach((r) => console.log('  ', r.f, r.hpbw, r.beam114.toFixed(2), r.beamTool.toFixed(2)));
console.log('Jy/K tool/paper: mean', mean(jykRatio).toFixed(5), 'sd', sd(jykRatio).toFixed(5), 'min', Math.min(...jykRatio).toFixed(4), 'max', Math.max(...jykRatio).toFixed(4));
console.log('implied geometric area', areaImplied.toFixed(1), 'm2 -> D =', dImplied.toFixed(3), 'm; area ratio', (areaImplied / (Math.PI * 400)).toFixed(4));
console.log('implied eta / printed eta: mean', mean(rows.map((r) => r.impliedEta / r.ea)).toFixed(5));
console.log('eta_MB/eta_A: mean', mean(ratioMB).toFixed(5), 'sd', sd(ratioMB).toFixed(5), 'range', Math.min(...ratioMB).toFixed(4), Math.max(...ratioMB).toFixed(4));
console.log('model scores (rms, worst) in Jy/K:');
Object.entries(score).forEach(([k, v]) => console.log('  ', k.padEnd(34), v.rms.toFixed(4), v.worst.toFixed(4)));
console.log('printed Jy/K uncertainties: min', Math.min(...rows.map((r) => r.djyk)), 'max', Math.max(...rows.map((r) => r.djyk)), '; offset in Jy/K at 22.5 GHz', (rows[4].jykTool - rows[4].jyk).toFixed(3));
console.log('measured eta fall 18.5->31.5 GHz', (measFall * 100).toFixed(1), '%; Ruze fall', SURF.map((s, i) => `${s} mm: ${(ruzeFall[i] * 100).toFixed(1)} %`).join(', '), '; illumination fall (Table 7)', (illumFall * 100).toFixed(1), '%');
console.log('beam solid angle at 22.5 GHz (sr)', scope({ D, eta: 0.523, tsys: 50, f: 22.5e9, n: 1, npol: 2, bw: 1e9 }).beamSr.toExponential(3));
console.log('22.5 GHz check-it-yourself: gain K/Jy', scope({ D, eta: 0.523, tsys: 50, f: 22.5e9, n: 1, npol: 2, bw: 1e9 }).gain.toFixed(5), '-> Jy/K', rows[4].jykTool.toFixed(3), '; beam arcsec', rows[4].beamTool.toFixed(1), '; Ae m2', scope({ D, eta: 0.523, tsys: 50, f: 22.5e9, n: 1, npol: 2, bw: 1e9 }).ae.toFixed(1));
console.log('SEFD at 22.5 GHz for Tsys 50 K: tool', (50 * rows[4].jykTool).toFixed(1), 'Jy; from the printed column', (50 * rows[4].jyk).toFixed(1), 'Jy');
console.log('noise in 10 min, 1 GHz, 2 pol (mJy): tool vs paper-column');
noise.filter((n) => [18.5, 22.5, 26.5, 31.5].includes(n.f)).forEach((n) => console.log('  ', n.f, n.fromTool.toFixed(4), n.fromPaper.toFixed(4)));
console.log('r4 of a few: lam at 18.5 GHz mm', r4(rows[0].lamMm), '; at 31.5', r4(rows[13].lamMm));
