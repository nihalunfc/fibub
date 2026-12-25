// Figures for src/blog/discoveries/resnet18-compression-75-percent-size-cut-is-the-int8-format-not-the-pruning.md.
// Maths: src/lib/sci/float.ts (FORMATS, encode, decode, ulp, toNumber, ratToNumber, ratToDecimal), the library
// behind the Float inspector. Every bit width, ULP and relative step below comes out of those functions.
// Run: node scripts/blog-figures/resnet18-compression-75-percent-size-cut-is-the-int8-format-not-the-pruning.mjs
import fs from 'node:fs';
import * as F from '../../src/lib/sci/float.ts';
import { chart, figure, inject } from './svg.mjs';

const SLUG = 'resnet18-compression-75-percent-size-cut-is-the-int8-format-not-the-pruning';
const ART = new URL(`../../src/blog/discoveries/${SLUG}.md`, import.meta.url);

// From the paper: Zhao Z. (2026), Efficient Compression of ResNet18 Model on CIFAR-10 Dataset,
// ITM Web of Conferences 91: 03006, doi:10.1051/itmconf/20269103006 (CC BY 4.0). Table 1, as printed.
// "Theoretical Model Size" in MB; the paper states 4 bytes per parameter for FP32 and 1 byte for INT8.
const T1 = [
  { prune: 0, prec: 'FP32', acc: 92.11, sparsity: 0, params: 11.17e6, size: 42.70 },
  { prune: 0, prec: 'INT8', acc: 91.86, sparsity: 0, params: 11.17e6, size: 10.68 },
  { prune: 30, prec: 'FP32', acc: 93.85, sparsity: 26.87, params: 11.17e6, size: 42.70 },
  { prune: 30, prec: 'INT8', acc: 93.81, sparsity: 26.87, params: 11.17e6, size: 10.71 },
  { prune: 50, prec: 'FP32', acc: 93.88, sparsity: 43.21, params: 11.17e6, size: 42.70 },
  { prune: 50, prec: 'INT8', acc: 93.89, sparsity: 43.21, params: 11.17e6, size: 10.71 },
  { prune: 70, prec: 'FP32', acc: 92.94, sparsity: 61.71, params: 11.17e6, size: 42.70 },
  { prune: 70, prec: 'INT8', acc: 92.69, sparsity: 61.71, params: 11.17e6, size: 10.71 },
  { prune: 80, prec: 'FP32', acc: 91.06, sparsity: 72.87, params: 11.17e6, size: 42.70 },
  { prune: 80, prec: 'INT8', acc: 90.96, sparsity: 72.87, params: 11.17e6, size: 10.71 },
  { prune: 90, prec: 'FP32', acc: 10.02, sparsity: 89.11, params: 11.17e6, size: 42.70 },
];
const MiB = 1048576;
const P = 11.17e6;          // the paper's parameter count, constant in every row
const H = F.FORMATS.half, S = F.FORMATS.single, D = F.FORMATS.double;

// --- the arithmetic the paper's own rule implies -----------------------------------------------------
const sizeAtBits = (params, bits) => (params * bits) / 8 / MiB;   // MiB, the paper's 4 B / 1 B rule generalised
const say = (k, v) => console.log(k.padEnd(52), v);
say('bits in half / single / double', `${H.bits} / ${S.bits} / ${D.bits}`);
say('single fields: sign + exponent + mantissa', `1 + ${S.e} + ${S.m} = ${1 + S.e + S.m}`);
say('half fields: sign + exponent + mantissa', `1 + ${H.e} + ${H.m} = ${1 + H.e + H.m}`);
say('exact saving 32 -> 8 bits', `${(100 * (1 - 8 / S.bits)).toFixed(4)} %`);
say('exact saving 32 -> 16 bits', `${(100 * (1 - H.bits / S.bits)).toFixed(4)} %`);
say('paper 42.70 -> 10.68', `${(100 * (1 - 10.68 / 42.70)).toFixed(4)} %`);
say('paper 42.70 -> 10.71', `${(100 * (1 - 10.71 / 42.70)).toFixed(4)} %`);
say('42.70 / 4', (42.70 / 4).toFixed(4));
say('10.71 x 4', (10.71 * 4).toFixed(3));
say('10.71 - 10.68 in bytes', ((10.71 - 10.68) * MiB).toFixed(0));
say('params implied by 42.70 MiB at 4 B each', Math.round((42.70 * MiB) / 4).toLocaleString('en-GB'));
say('params implied by 42.70 MB (1e6) at 4 B each', Math.round((42.70 * 1e6) / 4).toLocaleString('en-GB'));
say('11.17e6 x 4 bytes, as MiB / as MB(1e6)', `${sizeAtBits(P, 32).toFixed(4)} / ${((P * 4) / 1e6).toFixed(4)}`);

// --- precision: what each format really keeps, straight from the library -----------------------------
const relUlp = (x, f) => {
  const bits = F.encode(String(x), f);
  return F.ratToNumber(F.ulp(bits, f)) / Math.abs(F.toNumber(bits, f));
};
const INT8_STEP = 1 / 127;   // per-tensor symmetric 8-bit grid over [-wmax, +wmax], wmax = 1: our model
say('half ULP at 1.0 (exact)', F.ratToDecimal(F.ulp(F.encode('1', H), H)));
say('2^-10', String(2 ** -10));
say('single ULP at 1.0 (exact)', F.ratToDecimal(F.ulp(F.encode('1', S), S)));
say('INT8 relative step at full scale, 1/127', INT8_STEP.toExponential(4));
say('ratio INT8 step / half ULP at full scale', (INT8_STEP / relUlp(1, H)).toFixed(2));
for (const x of [1, 0.1, 0.01, 0.001]) {
  say(`relative step at |w| = ${x}`, `half ${relUlp(x, H).toExponential(3)}, single ${relUlp(x, S).toExponential(3)}, INT8 ${(INT8_STEP / x).toExponential(3)}`);
}
say('0.1 stored in half, exactly', F.ratToDecimal(F.decode(F.encode('0.1', H), H).r));
say('0.1 stored in single, exactly', F.ratToDecimal(F.decode(F.encode('0.1', S), S).r));

// --- Figure 1: printed size against channel sparsity ------------------------------------------------
// Our model of real channel removal: a convolution's weight count falls with BOTH its input and its
// output channel count, so removing a fraction s of channels everywhere leaves about (1 - s)^2 of the
// weights. This is OUR assumption, used only to show the scale of what structural pruning could give.
const sparsities = [...new Set(T1.map((r) => r.sparsity))].sort((a, b) => a - b);
const removed = sparsities.map((s) => sizeAtBits(P * (1 - s / 100) ** 2, 32));
sparsities.forEach((s, i) => say(`if ${s} % of channels were removed, FP32 MiB`, removed[i].toFixed(2)));

const fig1 = figure(chart({
  title: 'What the published table says size does as sparsity rises',
  xLabel: 'Channel sparsity reported (%)', yLabel: 'Model size (MB)',
  xDomain: [-3, 92], yDomain: [0, 48],
  series: [
    { name: 'FP32, as printed', x: T1.filter((r) => r.prec === 'FP32').map((r) => r.sparsity), y: T1.filter((r) => r.prec === 'FP32').map((r) => r.size), kind: 'dots', size: 4.5 },
    { name: 'INT8, as printed', x: T1.filter((r) => r.prec === 'INT8').map((r) => r.sparsity), y: T1.filter((r) => r.prec === 'INT8').map((r) => r.size), kind: 'dots', size: 4.5, colour: 'var(--c-tools)' },
    { name: 'FP32 if the channels were really removed', x: sparsities, y: removed, dash: '5 4', colour: 'var(--ink)' },
  ],
  desc: 'The printed FP32 size stays at 42.70 MB and the printed INT8 size at about 10.7 MB for every sparsity from zero to 89 per cent, while a model whose channels were actually removed would shrink along the dashed curve.',
}), 'Figure 1. The paper’s own size column, against its own sparsity column. Both printed sizes are flat: the parameter count in the table never changes, so neither can the size computed from it. The dashed curve is what removing that fraction of channels would leave at FP32, on a (1 − s)² scaling (our assumption).');

// --- Figure 2: size against bits per weight ---------------------------------------------------------
const bits = Array.from({ length: 65 }, (_, i) => i);
const fig2 = figure(chart({
  title: 'Model size is bits per weight times the weight count',
  xLabel: 'Bits stored per weight', yLabel: 'Model size (MB)',
  xDomain: [0, 64], yDomain: [0, 90], xTicks: [0, 8, 16, 24, 32, 40, 48, 56, 64],
  series: [
    { name: '11.17 M weights', x: bits, y: bits.map((b) => sizeAtBits(P, b)) },
    { name: 'The paper’s two printed sizes', x: [8, 32], y: [10.68, 42.70], kind: 'dots', size: 4.5, colour: 'var(--c-tools)' },
  ],
  vlines: [
    { x: H.bits, text: 'half, 16 bits', dy: 0 },
    { x: S.bits, text: 'single, 32 bits', dy: 16 },
    { x: D.bits, text: 'double, 64 bits', left: true, dy: 32 },
  ],
  desc: 'Model size rises in a straight line from the origin with the number of bits kept per weight; the paper’s printed 42.70 MB and 10.68 MB sit on that line at 32 and 8 bits.',
}), 'Figure 2. With the weight count fixed, size is a straight line through the origin in bits per weight. The bit widths come from the Float inspector’s own format table (half 16, single 32, double 64). Going from 32 bits to 8 is a drop of exactly 1 − 8/32 = 75 %, whatever the network is.');

// --- Figure 3: relative step of each format against weight size -------------------------------------
const xs = [];
for (let i = 0; i <= 200; i++) xs.push(-5 + (5 * i) / 200);     // log10 |w| from 1e-5 to 1
const lg = (v) => Math.log10(v);
const fig3 = figure(chart({
  title: 'How finely each format can hold one weight',
  xLabel: 'Weight magnitude |w| (fraction of the tensor maximum)', yLabel: 'Step size ÷ |w|',
  xDomain: [-5, 0], yDomain: [-8, 1],
  xFmt: (t) => `1e${Math.round(t)}`, yFmt: (t) => `1e${Math.round(t)}`,
  series: [
    { name: 'Half (16-bit float)', x: xs, y: xs.map((l) => lg(relUlp(10 ** l, H))) },
    { name: 'Single (32-bit float)', x: xs, y: xs.map((l) => lg(relUlp(10 ** l, S))), colour: 'var(--c-tools)' },
    { name: '8-bit integer grid', x: xs, y: xs.map((l) => lg(INT8_STEP / 10 ** l)), colour: 'var(--ink)', dash: '5 4' },
  ],
  hlines: [{ y: 0, text: 'step as large as the weight itself' }],
  desc: 'The relative step of half and single precision stays flat across five decades because the exponent rescales, while the 8-bit integer grid has a fixed absolute step, so its relative step rises by a factor of ten for every decade the weight falls.',
}), 'Figure 3. The gap between neighbouring representable values, divided by the value, from the Float inspector’s exact ULP. A float’s exponent keeps that ratio flat (the small sawtooth is the mantissa stepping between powers of two); a fixed 8-bit grid cannot, so small weights lose accuracy in proportion to how small they are.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'flat', fig1);
md = inject(md, 'bits', fig2);
md = inject(md, 'step', fig3);
fs.writeFileSync(ART, md);
console.log('\nwrote 3 figures into', ART.pathname);
for (const [n, f] of [['flat', fig1], ['bits', fig2], ['step', fig3]]) console.log(' ', n, (Buffer.byteLength(f) / 1024).toFixed(1), 'kB');
