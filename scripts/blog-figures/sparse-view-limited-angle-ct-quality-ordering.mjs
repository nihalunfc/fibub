// Figures for src/blog/discoveries/sparse-view-limited-angle-ct-quality-ordering.md, made with the maths of the
// CT reconstruction demo (src/lib/sci/phct.ts: exact ellipse projections, filtered back-projection, RMSE).
// Run: node scripts/blog-figures/sparse-view-limited-angle-ct-quality-ordering.mjs   (rewrites the charts in the article)
import fs from 'node:fs';
import * as C from '../../src/lib/sci/phct.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sparse-view-limited-angle-ct-quality-ordering.md', import.meta.url);

// Our own made-up head-like phantom from the tool, on a 128 x 128 grid. Peak value 1, so
// PSNR = 20 log10(1 / RMSE) with the tool's own RMSE (measured inside the reconstruction circle).
const N = 128;
const E = C.PHANTOMS.head.e;
const IMG = C.rasterise(E, N);
const psnr = (th, filt) => 20 * Math.log10(1 / C.rmse(C.fbp(C.sinogram(E, th, N), th, N, filt), IMG, N));

// Sweep 1: number of projections over the complete 0 to 180 degree range.
const VIEWS = [4, 5, 6, 7, 8, 10, 12, 15, 20, 30, 45, 60, 90, 120];
const vRamp = VIEWS.map((n) => psnr(C.angles(n, 180), 'ramp'));
const vHann = VIEWS.map((n) => psnr(C.angles(n, 180), 'hann'));

// Sweep 2: angular range with the projection count held at 8, as in the paper's limited-angle test.
const RANGES = [180, 165, 150, 135, 120, 105, 90, 75, 60];
const rRamp = RANGES.map((d) => psnr(C.angles(8, d), 'ramp'));
const rHann = RANGES.map((d) => psnr(C.angles(8, d), 'hann'));

const fig1 = chart({
  title: 'FBP quality against the number of projections',
  xLabel: 'Projections over the complete 0 to 180° range',
  yLabel: 'PSNR from the tool’s RMSE (dB)',
  desc: 'Peak signal-to-noise ratio of filtered back-projection rises steadily from about 5.7 dB at 4 projections to about 23 dB at 90, for the ramp filter, and saturates near 21 dB for the Hann filter.',
  series: [
    { name: 'Ramp (Ram-Lak)', x: VIEWS, y: vRamp, kind: 'line' },
    { name: 'Hann', x: VIEWS, y: vHann, kind: 'line' },
    { name: 'Ramp, sampled', x: VIEWS, y: vRamp, kind: 'dots', noLegend: true, colour: 'var(--c-blog)' },
  ],
});

const fig2 = chart({
  title: 'FBP quality against the angular range, 8 projections',
  xLabel: 'Widest angle covered (degrees)',
  yLabel: 'PSNR from the tool’s RMSE (dB)',
  desc: 'With the number of projections fixed at 8, peak signal-to-noise ratio falls steadily as the angular range narrows, from about 9.9 dB at 165 degrees to about 7.2 dB at 60 degrees, for both the ramp and the Hann filter.',
  series: [
    { name: 'Ramp (Ram-Lak)', x: RANGES, y: rRamp, kind: 'line' },
    { name: 'Hann', x: RANGES, y: rHann, kind: 'line' },
    { name: 'Ramp, sampled', x: RANGES, y: rRamp, kind: 'dots', noLegend: true, colour: 'var(--c-blog)' },
  ],
  vlines: [{ x: 150, text: '150°' }, { x: 120, text: '120°', dy: 16 }, { x: 105, text: '105°', dy: 32 }, { x: 90, text: '90°', dy: 48 }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'views', figure(fig1, 'Figure 1. Filtered back-projection of the tool’s made-up head-like phantom on a 128 × 128 grid, with the projections spread over the complete 0 to 180° range. Quality rises with every extra projection. Our own recomputation, not the paper’s data.'));
md = inject(md, 'range', figure(fig2, 'Figure 2. The same phantom with the number of projections held at 8, as in the paper’s limited-angle test, while the angular range narrows. From 165° down, every step costs quality. The dashed lines mark the four ranges the paper used. Our own recomputation, not the paper’s data.'));
fs.writeFileSync(ART, md);

// Numbers quoted in the article.
const row = (lab, v) => console.log(lab.padEnd(28), v.map((x) => x.toFixed(3)).join('  '));
row('views ' + VIEWS.join(','), vRamp);
row('ranges ' + RANGES.join(','), rRamp);
console.log('ranges hann', rHann.map((x) => x.toFixed(3)).join('  '));
for (const na of [12, 30, 90]) for (const rng of [180, 120, 90]) {
  const th = C.angles(na, rng), e = C.rmse(C.fbp(C.sinogram(E, th, N), th, N, 'ramp'), IMG, N);
  console.log(`check-it-yourself ${na} angles / ${rng}deg: Error ${Number(e.toPrecision(3))} (${Number((100 * e).toPrecision(3))} %)`);
}
console.log('figure sizes (bytes):', fig1.length, fig2.length);
