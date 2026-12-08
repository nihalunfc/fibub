// Figures for src/blog/discoveries/describing-functions-first-harmonic-recomputed-van-der-pol-limit-cycle.md,
// made with the maths of the Fourier visualiser (src/lib/sci/fourier.ts: numericCoeffs, meanSquare,
// parsevalError). The Van der Pol orbits are integrated here with a plain RK4 step of our own; every
// Fourier quantity below comes from the tool's own functions.
// Run: node scripts/blog-figures/describing-functions-first-harmonic-recomputed-van-der-pol-limit-cycle.mjs
import fs from 'node:fs';
import { numericCoeffs, meanSquare, parsevalError } from '../../src/lib/sci/fourier.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/describing-functions-first-harmonic-recomputed-van-der-pol-limit-cycle.md', import.meta.url);
const TERMS = 30;

// ---------------------------------------------------------------------------
// 1. Saturation. The paper's closed form, against the tool's numerical first harmonic.
const satOut = (A) => (t) => Math.max(-1, Math.min(1, A * Math.sin(t)));   // a = 1, k = 1
const Npaper = (A) => (A <= 1 ? 1 : (2 / Math.PI) * (Math.asin(1 / A) + (1 / A) * Math.sqrt(1 - 1 / (A * A))));
const AS = [1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5, 7, 10, 14, 20];
const sat = AS.map((A) => {
  const f = satOut(A), c = numericCoeffs(f, TERMS, 65536), ms = meanSquare(f, 200000);
  return { A, tool: c.b[1] / A, paper: Npaper(A), harm: 1 - (c.b[1] * c.b[1] / 2) / ms, pars: parsevalError(ms, c, TERMS) };
});
const line = Array.from({ length: 200 }, (_, i) => 1 + i * 19 / 199);
const fig1 = chart({
  title: 'Saturation: the paper’s describing function and the tool’s first harmonic',
  xLabel: 'Input amplitude ÷ linear-region half-width, A/a', yLabel: 'Fraction of the linear gain (and of the output power)',
  xDomain: [1, 20], yDomain: [0, 1.02],
  series: [
    { name: 'N(A)/k, the paper’s formula', x: line, y: line.map(Npaper), kind: 'line' },
    { name: 'N(A)/k from the tool’s Fourier coefficients', x: sat.map((s) => s.A), y: sat.map((s) => s.tool), kind: 'dots', colour: 'var(--c-tools)' },
    { name: 'share of output power above the fundamental', x: sat.map((s) => s.A), y: sat.map((s) => s.harm), kind: 'line', colour: 'var(--ink)', dash: '5 4' },
  ],
  hlines: [{ y: 1 - 8 / (Math.PI * Math.PI), text: '1 − 8/π², the square-wave limit' }],
  desc: 'The tool’s numerical first harmonic sits exactly on the paper’s closed-form describing function for saturation, while the share of output power in the higher harmonics climbs from zero towards 1 - 8 over pi squared.',
});

// ---------------------------------------------------------------------------
// 2 and 3. Van der Pol: the real limit cycle against the predicted A = 2, omega = 1.
const DT = 0.0005;
function trace(alpha, tEnd) {
  let x = 2, y = 0; const f = (x, y) => [y, alpha * (1 - x * x) * y - x], out = [];
  for (let t = 0; t < tEnd; t += DT) {
    out.push(x);
    const [a1, b1] = f(x, y), [a2, b2] = f(x + DT / 2 * a1, y + DT / 2 * b1), [a3, b3] = f(x + DT / 2 * a2, y + DT / 2 * b2), [a4, b4] = f(x + DT * a3, y + DT * b3);
    x += DT / 6 * (a1 + 2 * a2 + 2 * a3 + a4); y += DT / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
  }
  return out;
}
function cycle(alpha) {
  const warm = Math.max(400, 80 / alpha), x = trace(alpha, warm + 160), i0 = Math.floor(warm / DT);
  const zs = []; for (let i = i0 + 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) zs.push((i - 1 + (-x[i - 1]) / (x[i] - x[i - 1])) * DT);
  const T = (zs.at(-1) - zs[0]) / (zs.length - 1), t0 = zs[0];
  const at = (t) => { const p = t / DT, j = Math.floor(p), w = p - j; return x[j] * (1 - w) + x[j + 1] * w; };
  const wave = (u) => at(t0 + (u / (2 * Math.PI)) * T);
  const c = numericCoeffs(wave, TERMS, 32768);
  let p1 = (c.a[1] ** 2 + c.b[1] ** 2) / 2, ph = 0; for (let n = 2; n <= TERMS; n++) ph += (c.a[n] ** 2 + c.b[n] ** 2) / 2;
  return { alpha, T, w: 2 * Math.PI / T, A1: Math.hypot(c.a[1], c.b[1]), harm: ph / (p1 + ph), wave, c };
}
const ALPHAS = [0.05, 0.1, 0.2, 0.5, 1, 2, 3, 4];
const vdp = ALPHAS.map(cycle);
const fig2 = chart({
  title: 'Van der Pol: what the describing function gets right, and what it does not',
  xLabel: 'Nonlinearity strength α', yLabel: 'Measured ÷ predicted',
  xDomain: [0, 4], yDomain: [0.55, 1.1],
  series: [
    { name: 'first-harmonic amplitude ÷ 2', x: vdp.map((v) => v.alpha), y: vdp.map((v) => v.A1 / 2), kind: 'line' },
    { name: 'angular frequency ÷ 1', x: vdp.map((v) => v.alpha), y: vdp.map((v) => v.w), kind: 'line', colour: 'var(--c-tools)' },
    { name: 'share of power above the fundamental', x: vdp.map((v) => v.alpha), y: vdp.map((v) => v.harm), kind: 'line', colour: 'var(--ink)', dash: '5 4' },
  ],
  hlines: [{ y: 1, text: 'the prediction' }],
  desc: 'The amplitude the describing function predicts stays within about five per cent of the true limit cycle up to alpha of 4, while the predicted frequency is nearly forty per cent too high there.',
});

const sel = vdp.filter((v) => [0.1, 1, 4].includes(v.alpha));
const us = Array.from({ length: 150 }, (_, i) => (i * 2 * Math.PI) / 149);
const fig3 = chart({
  title: 'One limit cycle, and the sine the describing function assumes',
  xLabel: 'Phase through one cycle (radians)', yLabel: 'x',
  xDomain: [0, 2 * Math.PI], xTicks: [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2, 2 * Math.PI], xFmt: (v) => ['0', 'π/2', 'π', '3π/2', '2π'][Math.round(v / (Math.PI / 2))],
  series: sel.map((v, i) => ({ name: `α = ${v.alpha}`, x: us, y: us.map(v.wave), kind: 'line', colour: ['var(--c-tools)', 'var(--c-blog)', 'var(--ink)'][i] }))
    .concat([{ name: 'first harmonic only, α = 4', x: us, y: us.map((u) => sel.at(-1).c.a[1] * Math.cos(u) + sel.at(-1).c.b[1] * Math.sin(u)), kind: 'line', colour: 'var(--muted)', dash: '5 4' }]),
  desc: 'At alpha of 0.1 the limit cycle is a sine; at alpha of 4 it is a relaxation oscillation whose first harmonic, drawn dashed, misses the shape badly while still having nearly the right amplitude.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'saturation', figure(fig1, 'Figure 1. The paper’s closed-form describing function for a saturating element (line) against the first Fourier coefficient the Fourier visualiser’s maths computes from the saturated waveform (dots), with the share of output power left in the higher harmonics.'));
md = inject(md, 'vanderpol', figure(fig2, 'Figure 2. The describing-function prediction of the Van der Pol limit cycle (amplitude 2, angular frequency 1) against the orbit from a direct integration, as the nonlinearity strength α rises.'));
md = inject(md, 'waveform', figure(fig3, 'Figure 3. One period of the Van der Pol limit cycle at three values of α, with the first-harmonic reconstruction for α = 4 drawn dashed. All Fourier coefficients come from the tool.'));
fs.writeFileSync(ART, md);

console.log('Saturation: A/a | tool N/k | paper N/k | difference | harmonic share | Parseval error at 30 terms');
for (const s of sat) console.log('  ', s.A, s.tool.toFixed(8), s.paper.toFixed(8), (s.tool - s.paper).toExponential(2), (s.harm * 100).toFixed(3) + '%', s.pars.toExponential(2));
console.log('square-wave limit 1 - 8/pi^2 =', (1 - 8 / Math.PI ** 2).toFixed(6));
{ const c = numericCoeffs((t) => Math.sign(Math.sin(t)), TERMS, 65536); console.log('relay: tool b1 =', c.b[1].toFixed(8), 'vs 4/pi =', (4 / Math.PI).toFixed(8)); }
for (const A of [0.5, 1, 2, 3]) { const c = numericCoeffs((t) => { const x = A * Math.sin(t); return x + 0.5 * x * x * x; }, 9, 65536);
  console.log(`cubic spring A = ${A}: tool b1/A = ${(c.b[1] / A).toFixed(10)}, 1 + 3A^2/8 = ${(1 + 3 * A * A / 8).toFixed(10)}, b3 = ${c.b[3].toFixed(8)}, -A^3/8 = ${(-(A ** 3) / 8).toFixed(8)}`); }
for (const A of [1, 1.9, 2, 2.1, 3]) { const c = numericCoeffs((t) => -(1 - (A * Math.sin(t)) ** 2) * (A * Math.cos(t)), 9, 65536);
  console.log(`Van der Pol damping, A = ${A}: tool a1 = ${c.a[1].toFixed(8)}, -A(1 - A^2/4) = ${(-A * (1 - A * A / 4)).toFixed(8)}`); }
console.log('alpha | T | omega | first-harmonic amplitude | harmonic share | amplitude error % | frequency error %');
for (const v of vdp) console.log('  ', v.alpha, v.T.toFixed(5), v.w.toFixed(5), v.A1.toFixed(4), (v.harm * 100).toFixed(3) + '%', ((v.A1 / 2 - 1) * 100).toFixed(2), ((v.w - 1) * 100).toFixed(2));
