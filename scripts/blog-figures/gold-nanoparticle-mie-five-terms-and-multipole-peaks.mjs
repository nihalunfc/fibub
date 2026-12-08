// Figures for src/blog/discoveries/gold-nanoparticle-mie-five-terms-and-multipole-peaks.md,
// made with the maths of the Mie scattering tool (src/lib/sci/mie-scattering.ts).
// Run: node scripts/blog-figures/gold-nanoparticle-mie-five-terms-and-multipole-peaks.mjs
import fs from 'node:fs';
import * as M from '../../src/lib/sci/mie-scattering.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/gold-nanoparticle-mie-five-terms-and-multipole-peaks.md', import.meta.url);

// Inputs from the paper: Sotelo-Lopez et al. (2025), Photonics 12(4): 314, doi 10.3390/photonics12040314 (CC BY 4.0).
// SEM mean diameters 87.5 +/- 12.7, 146.7 +/- 8.9 and 315.4 +/- 25.2 nm; illumination at 460, 520 and 620 nm;
// medium index 1.33; "we considered the first five terms"; measured extinction peaks 553; 620 (and 550); 559 and 630 nm.
const SAMPLES = [{ d: 87.5, sd: 12.7, peaks: [553] }, { d: 146.7, sd: 8.9, peaks: [620] }, { d: 315.4, sd: 25.2, peaks: [559, 630] }];
const LAMS = [460, 520, 620], NMED = 1.33, KEPT = 5;
// The gold n,k table built into the tool, labelled there as rounded and illustrative (NOT the paper's measured one).
const GOLD = '400 1.53 1.88\n450 1.38 1.91\n500 0.97 1.87\n520 0.65 2.12\n550 0.43 2.45\n600 0.26 2.90\n633 0.18 3.40\n700 0.15 4.00\n800 0.15 4.90\n900 0.17 5.60';

const T = M.parseNK(GOLD);
if (typeof T === 'string') throw new Error(T);
const idx = (lam) => M.atLambda(T, lam);
const xOf = (d, lam) => (2 * Math.PI * (d / 2) * NMED) / lam;
/** Partial sums of Qext and Qsca over the first K orders, from the tool's own a_n and b_n. */
function partial(r, K) {
  let qe = 0, qs = 0; const N = Math.min(K, r.nmax);
  for (let n = 1; n <= N; n++) { const w = 2 * n + 1, ar = r.are[n - 1], ai = r.aim[n - 1], br = r.bre[n - 1], bi = r.bim[n - 1]; qe += w * (ar + br); qs += w * (ar * ar + ai * ai + br * br + bi * bi); }
  const f = 2 / (r.x * r.x); return { qext: qe * f, qsca: qs * f };
}
/** Qsca carried by one order alone. */
const orderQsca = (r, n) => { if (n > r.nmax) return 0; const w = 2 * n + 1, ar = r.are[n - 1], ai = r.aim[n - 1], br = r.bre[n - 1], bi = r.bim[n - 1]; return (2 / (r.x * r.x)) * w * (ar * ar + ai * ai + br * br + bi * bi); };
const orderA = (r, n) => { if (n > r.nmax) return 0; const w = 2 * n + 1, ar = r.are[n - 1], ai = r.aim[n - 1]; return (2 / (r.x * r.x)) * w * (ar * ar + ai * ai); };

// The table of efficiencies and cross sections.
const table = SAMPLES.flatMap((s) => LAMS.map((lam) => {
  const sec = M.section(idx(lam), NMED, lam, s.d / 2), r = sec.res, p5 = partial(r, KEPT);
  return { d: s.d, lam, x: +r.x.toFixed(4), nmax: r.nmax, qext: +r.qext.toFixed(4), qsca: +r.qsca.toFixed(4), qabs: +r.qabs.toFixed(4),
    albedo: +(r.qsca / r.qext).toFixed(4), g: +r.g.toFixed(4), Cext_nm2: +sec.Cext.toPrecision(5),
    qext5: +p5.qext.toFixed(5), qext5pc: +((100 * p5.qext) / r.qext).toFixed(4), qsca5pc: +((100 * p5.qsca) / r.qsca).toFixed(5),
    dipolePc: +((100 * orderQsca(r, 1)) / r.qsca).toFixed(2) };
}));

// Figure 1: cumulative Qext against the number of terms kept, at 460 nm (the largest size parameters).
const orders = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const fig1 = chart({
  title: 'Extinction against the number of Mie terms kept (460 nm)', xLabel: 'Terms kept', yLabel: 'Qext ÷ full-series Qext',
  series: SAMPLES.map((s) => {
    const r = M.mie(M.relative(idx(460), NMED), xOf(s.d, 460));
    return { name: `${s.d} nm (x = ${xOf(s.d, 460).toFixed(2)})`, kind: 'line', x: orders, y: orders.map((K) => +(partial(r, K).qext / r.qext).toFixed(5)) };
  }),
  xDomain: [1, 10], yDomain: [0.3, 1.08], xTicks: orders, hlines: [{ y: 1, text: '' }],
  vlines: [{ x: KEPT, text: 'the paper keeps 5', dy: 44 }],
  desc: 'Partial sums of the extinction efficiency divided by the full-series value, against the number of Mie terms kept, at 460 nm for the paper three particle sizes. All three are within 0.05 per cent of the full value by five terms.',
  height: 280,
});

// Figure 2: scattering efficiency against wavelength for the three sizes, with the measured peaks marked.
const scan = [];
for (let lam = 400; lam <= 900; lam += 4) scan.push(lam);
const curves = SAMPLES.map((s) => ({ s, q: scan.map((lam) => M.mie(M.relative(idx(lam), NMED), xOf(s.d, lam)).qsca) }));
const peakOf = (q) => { const out = []; for (let i = 1; i < q.length - 1; i++) if (q[i] > q[i - 1] && q[i] >= q[i + 1]) out.push(scan[i]); return out; };
const fig2 = chart({
  title: 'Scattering efficiency against wavelength', xLabel: 'Wavelength in vacuum (nm)', yLabel: 'Qsca',
  series: curves.map((c) => ({ name: `${c.s.d} nm`, kind: 'line', x: scan, y: c.q.map((v) => +v.toFixed(2)) })),
  xDomain: [400, 900], yDomain: [0, 6],
  vlines: SAMPLES.flatMap((s) => s.peaks.map((p, k) => ({ x: p, text: `${p}`, left: k > 0, dy: 14 * SAMPLES.indexOf(s) }))),
  desc: 'Scattering efficiency of gold spheres of 87.5, 146.7 and 315.4 nm diameter in a medium of index 1.33, against wavelength, from the tool rounded gold index table. The dashed lines are the extinction peaks the paper measures. The largest sphere has two peaks; the others one.',
  height: 290,
});

// Multipole maxima for the largest sphere, and the size-distribution averages.
const big = SAMPLES[2];
const argmaxOrder = (n) => { let best = 0, bi = 0; for (let i = 0; i < scan.length; i++) { const v = orderA(M.mie(M.relative(idx(scan[i]), NMED), xOf(big.d, scan[i])), n); if (v > best) { best = v; bi = i; } } return scan[bi]; };
console.log(JSON.stringify({
  table,
  worst: table.reduce((a, b) => (b.qext5pc < a.qext5pc ? b : a)),
  termCountAt: orders.slice(0, 4).map((k) => [k, M.termCount(k)]),
  peaks: curves.map((c) => ({ d: c.s.d, computed: peakOf(c.q), measured: c.s.peaks })),
  bigMultipoleMax: { a1: argmaxOrder(1), a2: argmaxOrder(2), a3: argmaxOrder(3) },
  sizeAveraged520: SAMPLES.map((s) => { const a = M.average(idx(520), NMED, 520, s.d / 2, { kind: 'normal', sd: s.sd / 2 }); return { d: s.d, qext: +a.qext.toFixed(4), qsca: +a.qsca.toFixed(4) }; }),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'terms', figure(fig1, 'Figure 1. Partial sums of the extinction efficiency, divided by the full-series value, against the number of Mie terms kept, at 460 nm for the paper\'s three particle sizes. The 87.5 nm sphere is finished after one term; the 315.4 nm one needs three, and is within 0.05 % of the full value by five.'));
  md = inject(md, 'scan', figure(fig2, 'Figure 2. Scattering efficiency of the paper\'s three gold spheres against wavelength, in a medium of index 1.33, computed with the tool\'s rounded gold index table. Dashed lines mark the extinction peaks the paper measures. The 315.4 nm sphere has two computed peaks, the other two one each; all computed peaks sit red of the measured ones, which points at the index table.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
