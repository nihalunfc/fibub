// Figures for src/blog/discoveries/herschel-quincke-resonator-peaks-end-corrections-closed-form.md, made with the maths of the
// Standing waves calculator (src/lib/sci/phstand.ts: pipeResonance). Run: node scripts/blog-figures/herschel-quincke-resonator-peaks-end-corrections-closed-form.mjs
import fs from 'node:fs';
import { pipeResonance, END_FACTOR } from '../../src/lib/sci/phstand.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/herschel-quincke-resonator-peaks-end-corrections-closed-form.md', import.meta.url);
// Inputs from the paper: Nikolaeva and Komkin (2020), MATEC Web Conf. 320: 00025, doi:10.1051/matecconf/202032000025 (CC BY 4.0).
// l2 = 0.447 m, l3 = 0.894 m, duct d = 48.6 mm; Table 1 (ratio 2): corrections 9.0 and 37.8 mm; peaks listed: analytical 256, 384, 512, 1024, 1151, 1279 Hz,
// FEM 265, 410, 530, 1050, 1215, 1330 Hz. The speed of sound is not stated: c = 343 m/s is OUR assumption.
const C = 343, l2 = 0.447, l3 = 0.894, D2 = 0.009, D3 = 0.0378, d = 0.0486;
const PAPER = [256, 384, 512, 1024, 1151, 1279], FEM = [265, 410, 530, 1050, 1215, 1330];
// A closed-closed pipe of length L resonates at n c / 2L (the Standing waves calculator, kind "closed": no end corrections).
// Type II, f = m c / (l2 + l3): all harmonics of a pipe of length (l2 + l3)/2. Type I, f = (2n-1) c / 2(l3 - l2): odd harmonics of a pipe of length l3 - l2.
const II = (m, a, b) => pipeResonance(m, 'closed', (a + b) / 2, 0, 'none', C).f;
const I = (n, a, b) => pipeResonance(2 * n - 1, 'closed', b - a, 0, 'none', C).f;
const lines = (a, b) => [
  { t: 'II m=1', f: II(1, a, b) }, { t: 'I n=1', f: I(1, a, b) }, { t: 'II m=2', f: II(2, a, b) }, { t: 'II m=3', f: II(3, a, b) },
  { t: 'II m=4', f: II(4, a, b) }, { t: 'I n=2', f: I(2, a, b) }, { t: 'II m=5', f: II(5, a, b) },
];
const nom = lines(l2, l3), cor = lines(l2 - D2, l3 - D3);
const listed = [0, 1, 2, 4, 5, 6]; // m=3 (index 3) is not among the paper's six peaks
const rows = listed.map((k, i) => ({ t: nom[k].t, paper: PAPER[i], fem: FEM[i], nom: +nom[k].f.toFixed(1), cor: +cor[k].f.toFixed(1), dNom: +(nom[k].f - FEM[i]).toFixed(1), dCor: +(cor[k].f - FEM[i]).toFixed(1), dPaper: +(nom[k].f - PAPER[i]).toFixed(1) }));
const m3 = { nom: +nom[3].f.toFixed(1), cor: +cor[3].f.toFixed(1) };
const tI3 = +I(3, l2, l3).toFixed(1), tI3c = +I(3, l2 - D2, l3 - D3).toFixed(1);
const a = d / 2 * 1000;
const fac = { d2a: +(D2 * 1000 / a).toFixed(3), d3a: +(D3 * 1000 / a).toFixed(3), u: +(END_FACTOR.unflanged * a).toFixed(2), fl: +(END_FACTOR.flanged * a).toFixed(2), twoFl: +(2 * END_FACTOR.flanged * a).toFixed(2), twoU: +(2 * END_FACTOR.unflanged * a).toFixed(2), pct3: +(100 * (1 - D3 * 1000 / (2 * END_FACTOR.flanged * a))).toFixed(1) };
// Ratio l3/l2 against h = f2/f1 with l2 + l3 fixed at 1.341 m (the paper's Eq. 16, here from the calculator's two series).
const tot = l2 + l3;
const hOf = (r) => { const b2 = tot / (1 + r), b3 = tot - b2; return I(1, b2, b3) / II(1, b2, b3); };
const R = Array.from({ length: 41 }, (_, i) => +(1.15 + i * 0.0625).toFixed(4));
const T1 = [1.5, 2, 2.5].map((r) => ({ r, h: +hOf(r).toFixed(3), eq16: +((r + 1) / (2 * (r - 1))).toFixed(3) }));
const hAt3 = +hOf(3).toFixed(4);
const fII = +II(1, l2, l3).toFixed(1), fI = +I(1, l2, l3).toFixed(1);
const h15 = { f1: fII, f2: fI, h: +(fI / fII).toFixed(3), l2h: +(C * (2 * 1.5 - 1) / (4 * 384) * 1000).toFixed(1), l3h: +(C * (2 * 1.5 + 1) / (4 * 384) * 1000).toFixed(1) };
console.log(JSON.stringify({ rows, m3, tI3, tI3c, fac, T1, hAt3, h15, nom: nom.map((x) => +x.f.toFixed(1)), cor: cor.map((x) => +x.f.toFixed(1)) }));

const fig1 = chart({
  title: 'Tool minus FEM peak, with and without the end corrections', xLabel: 'FEM peak frequency (Hz)', yLabel: 'Tool − FEM (Hz)',
  series: [
    { name: 'Nominal lengths 0.447 and 0.894 m', kind: 'dots', x: FEM, y: rows.map((r) => r.dNom), size: 4 },
    { name: 'Lengths shortened by 9.0 and 37.8 mm', kind: 'dots', x: FEM, y: rows.map((r) => r.dCor), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [200, 1400], yDomain: [-80, 30], hlines: [{ y: 0, text: 'FEM' }],
  desc: `Against the paper's six finite-element peaks, nominal lengths put the calculator's resonances ${Math.abs(rows[0].dNom)} to ${Math.abs(rows[5].dNom)} Hz low; shortening the two branches by the paper's Table 1 corrections brings the first three to within 0.1 Hz and the rest within ${Math.max(...rows.map((r) => Math.abs(r.dCor)))} Hz.`, height: 260,
});
const fig2 = chart({
  title: 'Branch length ratio against h = f2/f1 (total length fixed)', xLabel: 'l3 / l2', yLabel: 'h = f2 / f1',
  series: [
    { name: 'Two resonance series from the calculator', kind: 'line', x: R, y: R.map((r) => +hOf(r).toFixed(4)) },
    { name: 'Table 1 ratios 1.5, 2.0, 2.5', kind: 'dots', x: T1.map((t) => t.r), y: T1.map((t) => t.h), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [1.15, 3.65], yDomain: [0.5, 4], hlines: [{ y: 1, text: 'h = 1: the two peaks meet at l3/l2 = 3' }],
  desc: `With l2 plus l3 held at 1.341 m, the ratio of the lowest type I peak to the lowest type II peak is (r + 1)/(2(r − 1)): 2.5 at a ratio of 1.5, 1.5 at 2 and ${T1[2].h} at 2.5, and exactly 1 at 3.`, height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gap', figure(fig1, 'Figure 1. How far the calculator\'s resonances sit from the paper\'s six finite-element peaks, for the nominal branch lengths (dark) and for lengths shortened by the paper\'s Table 1 corrections (blue). Our assumption: c = 343 m/s.'));
  md = inject(md, 'ratio', figure(fig2, 'Figure 2. The step-up h = f2/f1 from the lowest type II peak to the lowest type I peak as the longer branch is made longer, with both branches summing to 1.341 m (line), and the three ratios of the paper\'s Table 1 (dots).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
