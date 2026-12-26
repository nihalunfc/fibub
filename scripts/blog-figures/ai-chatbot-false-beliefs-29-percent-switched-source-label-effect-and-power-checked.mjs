// Figures for src/blog/discoveries/ai-chatbot-false-beliefs-29-percent-switched-source-label-effect-and-power-checked.md,
// made with the maths of the Hypothesis tests tool (src/lib/sci/hyptest.ts) and the Sample size tool (src/lib/sci/power.ts).
// Run: node scripts/blog-figures/ai-chatbot-false-beliefs-29-percent-switched-source-label-effect-and-power-checked.mjs
import fs from 'node:fs';
import { normSf, chiIndep } from '../../src/lib/sci/hyptest.ts';
import { powerT, powerProp, solveN, solveD, surveyMargin } from '../../src/lib/sci/power.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ai-chatbot-false-beliefs-29-percent-switched-source-label-effect-and-power-checked.md', import.meta.url);
// Goel et al. (2026), PNAS Nexus 5(12), pgag399: differences in certainty change and their two-sided p-values.
const N = 1730, ARM = 576; // equal thirds: our assumption, the text does not print the group sizes
const SD = 2.3;            // points: worked back below, rounded
const P = { main: [0.254, 0.065], prereg: [0.321, 0.013], pre: [0.290, 0.029], expAI: [0.370, 0.006] }, EXP_PEER = 0.625;

const zOf = (p) => { let a = 0, b = 10; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (2 * normSf(m) > p) a = m; else b = m; } return a; };
const se = ([d, p]) => d / zOf(p), S = se(P.main);
const ci = (d, s) => [d - 1.96 * s, d + 1.96 * s];
const table = (...k) => chiIndep(k.map((x) => [x, ARM - x]), false);
const cnt = { expert: 190, ai: 167, peer: 144 }; // 33 %, 29 % and 25 % of 576, rounded

console.log(JSON.stringify({
  se: Object.fromEntries(Object.entries(P).map(([k, v]) => [k, { se: se(v), sd: se(v) / Math.sqrt(2 / (N / 3)), ci: ci(v[0], se(v)) }])),
  expPeer: { z: EXP_PEER / S, p: 2 * normSf(EXP_PEER / S), ci: ci(EXP_PEER, S) },
  impliedN: { prereg: N * (S / se(P.prereg)) ** 2, pre: N * (S / se(P.pre)) ** 2 },
  eligible: 2166 - 172, afterFirstCheck: 1994 * (1 - (0.062 + 0.056 + 0.057) / 3), afterAll: 1994 * (1 - (0.062 + 0.056 + 0.057) / 3) * (1 - (0.084 + 0.087 + 0.073) / 3),
  power: [0.254, 0.370, 0.625].map((d) => ({ d, std: d / SD, power: powerT(ARM, d / SD), n80: solveN((n) => powerT(n, d / SD), 0.8) })),
  detectable: solveD(ARM, 0.05, 0.8) * SD,
  switches: { expPeer: table(cnt.expert, cnt.peer), aiPeer: table(cnt.ai, cnt.peer), expAi: table(cnt.expert, cnt.ai) },
  propPower: [[0.25, 0.29], [0.25, 0.33]].map(([a, b]) => ({ a, b, power: powerProp(ARM, a, b), n80: solveN((n) => powerProp(n, a, b), 0.8, 1) })),
  margin29: surveyMargin(N, 0.95, 0.29) * 100, preDropSd: { expert: 1.1 / SD, ai: 0.73 / SD, peer: 0.48 / SD },
}, (k, v) => (k === 'E' || k === 'adj' ? undefined : typeof v === 'number' ? +v.toPrecision(5) : v), 1));

// Figure 1: the three label comparisons with 95 % intervals.
const rows = [[1, P.main[0], S], [2, P.expAI[0], se(P.expAI)], [3, EXP_PEER, S]];
const names = ['', '“ChatGPT” over “peer”', '“expert” over “ChatGPT”', '“expert” over “peer”'];
const fig1 = chart({
  title: 'What changing only the label did', xLabel: 'Comparison', yLabel: 'Extra drop in certainty (points)',
  series: [{ name: 'difference', kind: 'dots', size: 5, x: rows.map((r) => r[0]), y: rows.map((r) => r[1]), errors: rows.map((r) => +(1.96 * r[2]).toFixed(3)) }],
  xDomain: [0.4, 3.6], yDomain: [-0.2, 1], xTicks: [1, 2, 3], xFmt: (v) => names[v], hlines: [{ y: 0, text: '' }],
  desc: 'The label ChatGPT lowered certainty 0.25 points more than the label peer, with an interval from minus 0.02 to 0.52. Expert beat ChatGPT by 0.37, from 0.11 to 0.63, and beat peer by 0.63, from 0.36 to 0.89.', height: 300,
});
// Figure 2: power against group size.
const ns = Array.from({ length: 50 }, (_, i) => 40 + i * 40);
const fig2 = chart({
  title: 'Chance of detecting each difference', xLabel: 'People in each group', yLabel: 'Power (%)',
  series: [[0.625, 'expert v peer'], [0.370, 'expert v ChatGPT'], [0.254, 'ChatGPT v peer']].map(([d, name], i) => ({ name, x: ns, y: ns.map((n) => +(100 * powerT(n, d / SD)).toFixed(1)), dash: [undefined, '7 4', '2 3'][i] })),
  xDomain: [0, 2000], yDomain: [0, 100], xTicks: [0, 500, 1000, 1500], xFmt: (v) => v.toLocaleString('en'), hlines: [{ y: 80, text: '' }], vlines: [{ x: ARM, text: 'about 576 here', dy: 200 }],
  desc: 'With 576 people in each group, the power is over 99 percent for expert against peer, 78 percent for expert against ChatGPT and 47 percent for ChatGPT against peer, which needs about 1,300 in each group to reach 80 percent.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'labels', figure(fig1, 'Figure 1. The paper’s three differences with 95 % intervals that we worked back from its p-values. Certainty runs from 0 to 10. For “expert” over “peer” the paper gives only p < 0.001, so we used the standard error of the first comparison.'));
  md = inject(md, 'power', figure(fig2, 'Figure 2. Power of a two-group t test at the 5 % level, from the Sample size tool’s maths, with a spread of 2.3 points. The dashed horizontal line is the usual 80 % target.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
