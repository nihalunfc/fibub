// Figures for src/blog/discoveries/photonic-quasicrystal-lempel-ziv-complexity-hyperbola.md
// The quasicrystal side is the Aperiodic tilings tool's own maths (src/lib/sci/aperiodic-tilings.ts):
// fibonacciWord builds the golden-mean chain, chainPoints turns a letter word into layer boundaries and
// diffraction1D gives its diffraction. The Lempel-Ziv side uses lz78 from src/lib/sci/lz-compression.ts
// (the LZ compression tool) alongside an LZ76 exhaustive-history count written here, since no fibub tool
// owns LZ76. The generalised words for h or l above 1 are built here from the paper's own recursion.
// Run: node scripts/blog-figures/photonic-quasicrystal-lempel-ziv-complexity-hyperbola.mjs
import fs from 'node:fs';
import { fibonacciWord, chainPoints, diffraction1D, PHI } from '../../src/lib/sci/aperiodic-tilings.ts';
import { lz78, enc } from '../../src/lib/sci/lz-compression.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/photonic-quasicrystal-lempel-ziv-complexity-hyperbola.md', import.meta.url);

// ---- the paper's generalised Fibonacci words: L -> H, H -> H^h L^l, so W_(a+1) = W_a^h W_(a-1)^l
const word = (h, l, a) => { let A = 'L', B = 'H'; if (a === 0) return A; for (let i = 1; i < a; i++) { const n = B.repeat(h) + A.repeat(l); A = B; B = n; } return B; };
const lens = (h, l, upto) => { const out = [1, 1]; while (out.length <= upto) out.push(h * out[out.length - 1] + l * out[out.length - 2]); return out; };
// LZ76 exhaustive-history production complexity (Lempel and Ziv 1976, Kaspar-Schuster form)
const lz76 = (s) => { const n = s.length; if (!n) return 0; let i = 0, c = 1, l = 1, k = 1, kmax = 1;
  for (;;) { if (s[i + k - 1] === s[l + k - 1]) { k++; if (l + k > n) { c++; break; } }
    else { if (k > kmax) kmax = k; i++; if (i === l) { c++; l += kmax; if (l + 1 > n) break; i = 0; k = 1; kmax = 1; } else k = 1; } }
  return c; };
const C18 = (w, c) => (c / w) * (Math.log2(c) + 1);   // Equation (18) of the paper

// ---- Table 1 of the paper: optical thicknesses n d / lambda for the low and high layer
const TAB1 = { periodic: [0.2500, 0.2500], 'FS(1,1)': [0.2251, 0.3417], 'FS(2,1)': [0.2311, 0.3809],
               'FS(3,1)': [0.3416, 0.2459], 'FS(1,2)': [0.1249, 0.2501], 'FS(1,3)': [0.2451, 0.2277] };
// ---- Table 2 of the paper: b0 and b1 of Equation (22), C_alpha = 1/(b0 + b1 w_alpha)
const TAB2 = { periodic: [0.54422, 0.04718], 'FS(1,1)': [0.46257, 0.00998], 'FS(2,1)': [0.71580, 0.01821],
               'FS(3,1)': [0.90351, 0.02264], 'FS(1,2)': [0.44177, 0.00980], 'FS(1,3)': [0.57597, 0.00876] };
const SYS = [['periodic', 0, 0, 40], ['FS(1,1)', 1, 1, 34], ['FS(2,1)', 2, 1, 41], ['FS(3,1)', 3, 1, 43], ['FS(1,2)', 1, 2, 43], ['FS(1,3)', 1, 3, 40]];

// ---- 1. the Figure 1 caption's word lengths, and whether they need the l exponent
const lengths = SYS.filter((s) => s[1]).map(([name, h, l, want]) => {
  const L = lens(h, l, 12), gen = L.indexOf(want);
  const noL = lens(h, 1, 14);                                   // the rule as the publisher's HTML renders it
  const nearest = L.map((v, i) => [i, v]).filter(([i]) => i > 1).reduce((b, r) => (Math.abs(r[1] - 40) < Math.abs(b[1] - 40) ? r : b));
  return { name, h, l, want, gen, lengths: L.slice(0, 9), reachableWithoutL: noL.includes(want), nearest40: nearest, multiplier: (h + Math.sqrt(h * h + 4 * l)) / 2 };
});

// ---- 2. the tool's own Fibonacci word is the paper's FS(1,1)
const sameWord = Array.from({ length: 10 }, (_, k) => fibonacciWord(k).replace(/L/g, 'x').replace(/S/g, 'L').replace(/x/g, 'H') === word(1, 1, k + 1));
const counts = (w) => [(w.match(/L/g) || []).length, (w.match(/S/g) || []).length];

// ---- 3. diffraction of the FS(1,1) stack, with the paper's own Table 1 thicknesses
const W13 = fibonacciWord(13);                                  // 610 layers
const [tL, tH] = TAB1['FS(1,1)'];
const xs = chainPoints(W13, tH, tL);                            // tool L is the paper H, tool S the paper L
const KMAX = 60, NK = 520;
const D = diffraction1D(xs, 0, KMAX, NK);
const kk = Array.from({ length: NK }, (_, i) => (KMAX * i) / (NK - 1));
const peaks = [];
for (let i = 1; i < NK - 1; i++) if (D[i] > D[i - 1] && D[i] > D[i + 1] && D[i] > 2) peaks.push([kk[i], D[i]]);
peaks.sort((a, b) => b[1] - a[1]);
const top3 = peaks.slice(0, 3).map((p) => p[0]).sort((a, b) => a - b);

const fig1 = chart({
  title: 'Diffraction of the golden-mean stack in the paper’s own layers',
  desc: 'Diffracted intensity against wavenumber for a 610-layer Fibonacci stack built from the optical thicknesses of the paper Table 1.',
  xLabel: 'wavenumber k (1/λ units)', yLabel: 'intensity (arbitrary)',
  xDomain: [0, KMAX], yDomain: [0, 260],
  vlines: top3.map((k, i) => ({ x: k, text: ['k₁', 'τk₁', 'τ²k₁'][i], dy: i * 14 })),
  series: [{ x: kk, y: Array.from(D, (v) => +v.toFixed(2)) }],
});

// ---- 4. Equation (22) against Equation (23), as statements about w x C
const gold = TAB2['FS(1,1)'];
const wgrid = []; for (let i = 0; i <= 200; i++) wgrid.push(20 + (5000 - 20) * (i / 200));
const genW = lens(1, 1, 18).filter((v) => v >= 20 && v <= 5000);
const fig2 = chart({
  title: 'Where the fitted hyperbola stops being the asymptotic form',
  desc: 'The product of word length and Lempel-Ziv complexity against word length, for the fitted hyperbola of Equation 22, the asymptotic form of Equation 23, and our own LZ76 count.',
  xLabel: 'word length w (layers)', yLabel: 'w × C',
  xDomain: [0, 5000], yDomain: [0, 220], xTicks: [0, 1000, 2000, 3000, 4000, 5000],
  series: [
    { name: 'Eq (22) fit', x: wgrid.map((w) => +w.toFixed(1)), y: wgrid.map((w) => +(w / (gold[0] + gold[1] * w)).toFixed(3)) },
    { name: 'Eq (23) form', x: wgrid.map((w) => +w.toFixed(1)), y: wgrid.map((w) => +(Math.log(w) ** 2 / Math.log(PHI)).toFixed(3)) },
    { name: 'our LZ76 count', x: genW, y: genW.map((w) => { const c = lz76(word(1, 1, lens(1, 1, 18).indexOf(w) + 1)); return +(c * (Math.log2(c) + 1)).toFixed(3); }), kind: 'dots', size: 3 },
  ],
  vlines: [{ x: 1600, text: 'paper’s fitted range ends', left: true }],
});

// ---- 5. what our two complexity counts say about Table 2, scale-free
const fitRows = SYS.map(([name, h, l]) => {
  const L = name === 'periodic' ? Array.from({ length: 20 }, (_, i) => 2 * (i + 1)) : lens(h, l, 20);
  const pts = [];
  for (const w of L) { if (w < 8 || w > 1600) continue;
    const s = name === 'periodic' ? 'LH'.repeat(w / 2) : word(h, l, L.indexOf(w) + 1);
    pts.push({ w, c76: lz76(s), c78: lz78(enc(s)).dict.length }); }
  const fit = (key) => { const X = pts.map((p) => p.w), Y = pts.map((p) => 1 / C18(p.w, p[key])), n = X.length;
    const sx = X.reduce((a, b) => a + b, 0), sy = Y.reduce((a, b) => a + b, 0), sxx = X.reduce((a, b) => a + b * b, 0), sxy = X.reduce((a, b, i) => a + b * Y[i], 0);
    const b1 = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { b0: +((sy - b1 * sx) / n).toFixed(4), b1: +b1.toFixed(5), ratio: +(b1 / ((sy - b1 * sx) / n)).toFixed(4) }; };
  const h2 = SYS.find((q) => q[0] === name), lam = h2[1] ? (h2[1] + Math.sqrt(h2[1] * h2[1] + 4 * h2[2])) / 2 : null;
  const eq23 = lam ? Math.log(1600) ** 2 / Math.log(lam) : null;
  return { name, paper: TAB2[name], paperRatio: +(TAB2[name][1] / TAB2[name][0]).toFixed(4), invB1: +(1 / TAB2[name][1]).toFixed(1),
           multiplier: lam ? +lam.toFixed(5) : null, eq23WithOwnLambda: eq23 ? +eq23.toFixed(1) : null, paperOverEq23: eq23 ? +((1 / TAB2[name][1]) / eq23).toFixed(3) : null,
           lz76: fit('c76'), lz78: fit('c78'), n: pts.length, cPeriodic1600: name === 'periodic' ? lz76('LH'.repeat(800)) : null };
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'diffraction', figure(fig1, 'The tool’s diffraction of a 610-layer golden-mean stack, with the low and high optical thicknesses taken from the paper’s Table 1. The three marked peaks sit at k, τk and τ²k, and the first two add to the third: that is what makes the stack quasiperiodic rather than disordered.'));
md = inject(md, 'cross', figure(fig2, 'Equation (22) says w × C levels off at 1/b₁ = 100.2; Equation (23) says it grows like (ln w)²/ln Φ and never levels off. They agree only near the top of the range the paper fitted.'));
fs.writeFileSync(ART, md);
console.log(JSON.stringify({ lengths, sameWord: sameWord.every(Boolean), counts13: counts(W13), ratio13: counts(W13)[0] / counts(W13)[1], PHI,
  chain: { layers: W13.length, total: +xs[xs.length - 1].toFixed(4), mean: +(xs[xs.length - 1] / W13.length).toFixed(5), meanClosed: 3 - PHI },
  peaks: top3.map((k) => +k.toFixed(3)), peakRatios: [top3[1] / top3[0], top3[2] / top3[1]].map((r) => +r.toFixed(4)), sumCheck: +(top3[0] + top3[1] - top3[2]).toFixed(4),
  eq: { invB1: +(1 / gold[1]).toFixed(2), eq23at1600: +(Math.log(1600) ** 2 / Math.log(PHI)).toFixed(2), eq23at1e6: +(Math.log(1e6) ** 2 / Math.log(PHI)).toFixed(1) },
  fitRows }, null, 1));
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
