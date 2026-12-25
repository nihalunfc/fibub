// Figures for src/blog/discoveries/measles-two-dose-coverage-protected-share-87-percent-herd-threshold-recheck.md.
// Maths: src/lib/sci/herd.ts (the Herd immunity calculator: threshold, coverageNeeded, effectiveR, maxR0, immuneShare).
// Inputs from Plans-Rubio P (2025), Vaccines 13(2):157, doi:10.3390/vaccines13020157 (CC BY 4.0): 2023 global shares of
// children with two doses 65.3 %, one dose 27.8 %, none 6.9 %; effectiveness 95 % (two doses) and 92 % (one dose);
// protected share 87.6 % worldwide, 74 % African, 94.1 % European, 94.6 % Western Pacific region.
// Run: node scripts/blog-figures/measles-two-dose-coverage-protected-share-87-percent-herd-threshold-recheck.mjs
import fs from 'node:fs';
import * as H from '../../src/lib/sci/herd.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/measles-two-dose-coverage-protected-share-87-percent-herd-threshold-recheck.md', import.meta.url);
const two = 0.653, one = 0.278, none = 0.069, E2 = 0.95, E1 = 0.92;
const protectedShare = two * E2 + one * E1;
const regions = [['African', 0.74], ['World', 0.876], ['European', 0.941], ['Western Pacific', 0.946]];

const R0s = Array.from({ length: 31 }, (_, i) => 5 + i * 0.5);
const fig1 = chart({
  title: 'Herd immunity threshold against R0, with the 2023 protected shares',
  xLabel: 'R0 of measles', yLabel: 'Share that must be immune (%)',
  series: [{ name: '', noLegend: true, kind: 'line', x: R0s, y: R0s.map((r) => +(H.threshold(r) * 100).toFixed(2)) }],
  xDomain: [5, 20], yDomain: [70, 100],
  hlines: [{ y: 74, text: 'African region 74 %' }, { y: 87.6, text: 'World 87.6 %' }, { y: 94.1, text: 'European 94.1 %' }],
  desc: 'The herd immunity threshold, one minus one over R0, for R0 from 5 to 20, with horizontal lines at the protected shares the paper reports for 2023: 74 per cent in the African region, 87.6 per cent worldwide and 94.1 per cent in the European region. Where a line meets the curve is the highest R0 that group can hold.',
  height: 285,
});
const fig2 = chart({
  title: 'Effective R at the 2023 protected shares',
  xLabel: 'R0 of measles', yLabel: 'Effective R',
  series: regions.map(([n, p]) => ({ name: n, kind: 'line', x: R0s, y: R0s.map((r) => +H.effectiveR(r, p, 1).toFixed(3)) })),
  xDomain: [5, 20], yDomain: [0, 4],
  hlines: [{ y: 1, text: 'R = 1: outbreaks shrink below this line' }],
  desc: 'Effective reproduction number R0 times one minus the protected share, against R0 from 5 to 20, for protected shares of 74, 87.6, 94.1 and 94.6 per cent. Only the two highest shares stay below 1 up to R0 of 16 and 18.',
  height: 285,
});

const table = [];
for (let R = 10; R <= 20; R++) table.push({ R, hit: +(H.threshold(R) * 100).toFixed(2), needTwoDose: +(H.coverageNeeded(R, E2) * 100).toFixed(1) });
console.log(JSON.stringify({
  protectedShare: +(protectedShare * 100).toFixed(3), parts: [+(two * E2 * 100).toFixed(2), +(one * E1 * 100).toFixed(2)], sumShares: +((two + one + none) * 100).toFixed(1),
  unprotected: +((1 - protectedShare) * 100).toFixed(2),
  maxR0: regions.map(([n, p]) => [n, +H.maxR0(p, 1).toFixed(2)]), maxR0_world_exact: +H.maxR0(protectedShare, 1).toFixed(2),
  Re12_world: +H.effectiveR(12, protectedShare, 1).toFixed(2), Re15_world: +H.effectiveR(15, protectedShare, 1).toFixed(2), Re15_africa: +H.effectiveR(15, 0.74, 1).toFixed(2),
  allTwoDoseNeeded: { R12: +(H.coverageNeeded(12, E2) * 100).toFixed(1), R15: +(H.coverageNeeded(15, E2) * 100).toFixed(1), R18: +(H.coverageNeeded(18, E2) * 100).toFixed(1) },
  coverageForTarget15: +(H.coverageForTarget(15, E2) * 100).toFixed(1),
  table,
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'thr', figure(fig1, 'Figure 1. The threshold curve 1 − 1/R0. A group whose protected share sits on or above the curve at a given R0 can hold measles back at that R0; the world average of 87.6 % meets it at R0 of about 8.'));
  md = inject(md, 're', figure(fig2, 'Figure 2. The same comparison as effective R. Each line crosses R = 1 at the highest R0 its protected share can hold.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
