// Figures for src/blog/discoveries/hybrid-logistic-tent-map-lyapunov-exponent-recovers-equation.md, made with the
// maths of the Chaos explorer (src/lib/sci/chaos.ts: parseMap, lyapunov1) and the Entropy calculator
// (src/lib/sci/entropy.ts: entropy, h2).
// Run: node scripts/blog-figures/hybrid-logistic-tent-map-lyapunov-exponent-recovers-equation.mjs
import fs from 'node:fs';
import { parseMap, lyapunov1, logistic } from '../../src/lib/sci/chaos.ts';
import { entropy, h2 } from '../../src/lib/sci/entropy.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/hybrid-logistic-tent-map-lyapunov-exponent-recovers-equation.md', import.meta.url);
const BITS = (nats) => nats / Math.LN2;
const SEEDS = [0.2, 0.31, 0.4567, 0.618, 0.77]; // five starts, as the paper says it averaged over five
const mean = (a) => a.reduce((p, q) => p + q, 0) / a.length;

// The candidate equations for the paper's Equation (1). The paper (ETASR 16(5) 39249, doi:10.48084/etasr.20165,
// CC BY 4.0) prints r in (0,4), mu in (0,2), a logistic term, a tent term built with min(.,.) and "mod 1", and
// reports lambda = 1.9524 bits/iteration at r = 4, mu = 2 averaged over five starts. The symbols of the equation
// itself are lost in the PDF's text layer, so we test the candidates against that number.
const CANDIDATES = [
  { src: 'mod(4*x*(1-x) + 2*min(x, 1-x), 1)', label: 'sum, mod 1' },
  { src: 'mod(0.5*4*x*(1-x) + 0.5*2*min(x, 1-x), 1)', label: 'average of the two' },
  { src: 'mod(4*x*(1-x)/4 + 2*min(x, 1-x)/2, 1)', label: 'each term scaled to [0,1]' },
  { src: 'mod(4*x*(1-x) * 2*min(x, 1-x), 1)', label: 'product, mod 1' },
  { src: 'mod(4*x*(1-x) + 2*x, 1)', label: 'logistic plus a linear ramp' },
];
const lamBits = (f, n = 200000, tr = 1000) => mean(SEEDS.map((x0) => BITS(lyapunov1(f, 0, x0, n, tr))));
const cand = CANDIDATES.map((c) => ({ ...c, lam: lamBits(parseMap(c.src)) }));

// The winner, with the analytic derivative and a long run, plus what the tool itself shows (20,000 steps, x0 0.2).
const HYB = parseMap(CANDIDATES[0].src);
const dHyb = (x) => 4 * (1 - 2 * x) + (x < 0.5 ? 2 : -2);
const lamLong = mean(SEEDS.map((x0) => BITS(lyapunov1(HYB, 0, x0, 2000000, 5000, dHyb))));
const toolNats = lyapunov1(HYB, 0, 0.2, 20000, 1000);
const bound = Math.log2(6); // max |f'| = |4(1-2x)| + 2 = 6 at x -> 0 or 1

// Figure 1: lambda against the tent weight mu, at r = 4, with the paper's value and the stretching bound.
const MU = Array.from({ length: 41 }, (_, i) => i * 0.05);
const lamMu = MU.map((mu) => (mu === 0 ? 1 : lamBits(parseMap(`mod(4*x*(1-x) + ${mu}*min(x, 1-x), 1)`), 60000, 1000)));
const boundMu = MU.map((mu) => Math.log2(4 + mu));

// Figure 2: how the estimate settles with the number of iterations, logistic at r = 4 (exact answer 1 bit).
const NS = [200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000];
const many = Array.from({ length: 40 }, (_, k) => 0.1 + 0.8 * ((k * 0.0173 + 0.0071) % 1));
const band = NS.map((n) => { const v = many.map((x0) => BITS(lyapunov1(logistic, 4, x0, n, 1000))); v.sort((a, b) => a - b); return { n, lo: v[1], hi: v[38], mid: v[20] }; });

// The entropy side: the plug-in estimator's ceiling for 100,000 bits read as 12,500 bytes.
const NB = 12500, K = 256;
const bias = (K - 1) / (2 * NB * Math.LN2); // Miller-Madow bias of the plug-in estimate, in bits
const ceiling = 8 - bias;
const uniform = entropy(Array.from({ length: K }, () => 1), 2);
const degraded = Math.log2(9);
const biasedByte = 8 * h2(0.518);

const fig1 = chart({
  title: 'Hybrid map: stretching rate against the tent weight', xLabel: 'Tent weight μ (r = 4 throughout)', yLabel: 'λ (bits per iteration)',
  series: [
    { name: 'λ from the orbit', kind: 'line', x: MU, y: lamMu.map((v) => +v.toFixed(4)) },
    { name: 'log₂ of the largest stretch', kind: 'line', x: MU, y: boundMu.map((v) => +v.toFixed(4)), dash: '5 4' },
  ],
  xDomain: [0, 2], yDomain: [0.8, 2.7],
  hlines: [{ y: 1.9524, text: "paper's 1.9524" }],
  vlines: [{ x: 2, text: 'μ = 2', left: true }],
  desc: `Lyapunov exponent in bits per iteration of (4x(1-x) + mu min(x,1-x)) mod 1 against the tent weight mu, with the paper's reported 1.9524 and the log2 of the largest derivative as an upper bound.`,
  height: 290,
});

const fig2 = chart({
  title: 'Logistic map at r = 4: how many steps the estimate needs', xLabel: 'Iterations averaged (log scale)', yLabel: 'λ (bits per iteration)',
  series: [
    { name: 'middle of 40 starts', kind: 'line', x: NS.map((n) => Math.log10(n)), y: band.map((b) => +b.mid.toFixed(5)) },
    { name: 'spread of 40 starts', kind: 'line', x: NS.map((n) => Math.log10(n)), y: band.map((b) => +b.lo.toFixed(5)), colour: 'var(--muted)' },
    { name: '', noLegend: true, kind: 'line', x: NS.map((n) => Math.log10(n)), y: band.map((b) => +b.hi.toFixed(5)), colour: 'var(--muted)' },
  ],
  xDomain: [Math.log10(200), Math.log10(500000)], yDomain: [0.975, 1.025],
  xTicks: [2, 3, 4, 5], xFmt: (t) => ['100', '1,000', '10,000', '100,000'][t - 2] ?? '',
  hlines: [{ y: 1, text: 'exact value, 1 bit' }, { y: 0.9932, text: "paper's 0.9932" }],
  desc: 'The Lyapunov exponent of the logistic map at r = 4 estimated from 200 up to 500,000 iterations, for 40 starting values. The exact answer is 1 bit per iteration; the spread closes in on it as the run lengthens.',
  height: 290,
});

const out = {
  candidates: cand.map((c) => ({ label: c.label, src: c.src, lam: +c.lam.toFixed(4) })),
  lamLong: +lamLong.toFixed(5), toolNats: +toolNats.toFixed(5), toolBits: +BITS(toolNats).toFixed(4),
  bound: +bound.toFixed(4), logisticExact: +BITS(lyapunov1(logistic, 4, 0.2, 500000, 2000)).toFixed(5),
  band: band.map((b) => ({ n: b.n, lo: +b.lo.toFixed(4), hi: +b.hi.toFixed(4) })),
  entropy: { bias: +bias.toFixed(4), ceiling: +ceiling.toFixed(4), uniform: +uniform.toFixed(4), degraded: +degraded.toFixed(4), biasedByte: +biasedByte.toFixed(4) },
  primes: (() => {
    const p511 = 2 ** 511, p512 = 2 ** 512;
    const window = (ratio) => [(1 - ratio) * p511, (1 - ratio) * p512];
    return { p511: p511.toExponential(4), p512: p512.toExponential(4), w8076: window(0.8076).map((v) => v.toExponential(3)), w7995: window(0.7995).map((v) => v.toExponential(3)), expected: (p511 / 3).toExponential(3) };
  })(),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'mu', figure(fig1, "Figure 1. The hybrid map's Lyapunov exponent, worked out by the Chaos explorer's maths, against the weight μ on the tent term, with the logistic parameter held at r = 4. The dashed line is log₂ of the largest derivative, which no exponent can exceed. The paper's reported 1.9524 bits per iteration is met at μ = 2, the value its text gives."));
  md = inject(md, 'conv', figure(fig2, "Figure 2. The same calculation on the plain logistic map at r = 4, where the answer is known exactly: 1 bit per iteration. Each point averages the stretching over that many iterations; the outer lines hold 38 of 40 starting values. By 100,000 iterations every start is within 0.0002 bits of 1."));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
