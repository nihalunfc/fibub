// Figures for src/blog/discoveries/pregnancy-blood-pressure-acc-aha-130-80-vs-140-90-stillbirth-table-rebuilt.md.
// Categories from the Blood pressure checker (src/lib/health/blood-pressure.ts), 2 x 2 tables from the Diagnostic test
// calculator (src/lib/sci/diagtest.ts) and risk ratios from Odds and risk ratios (src/lib/sci/oddsratio.ts).
// Paper: Nisar MI et al. (2024), BMC Pregnancy and Childbirth 24: 451, doi:10.1186/s12884-024-06637-2 (CC BY 4.0).
// Run: node scripts/blog-figures/pregnancy-blood-pressure-acc-aha-130-80-vs-140-90-stillbirth-table-rebuilt.mjs
import fs from 'node:fs';
import { category, summarise, parseReadings } from '../../src/lib/health/blood-pressure.ts';
import { fromTable } from '../../src/lib/sci/diagtest.ts';
import { single } from '../../src/lib/sci/oddsratio.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/pregnancy-blood-pressure-acc-aha-130-80-vs-140-90-stillbirth-table-rebuilt.md', import.meta.url);

// 1. The paper's cut-offs against the tool, at every boundary.
for (const [s, d] of [[119, 79], [120, 79], [129, 79], [130, 79], [119, 80], [139, 89], [140, 89], [139, 90], [179, 119], [180, 100]]) console.log(`${s}/${d}`, category(s, d));
// Averaging: the paper averages readings 2 and 3 of three; the tool averages whatever lines are typed.
const three = '138/88\n128/78\n126/76', two = '128/78\n126/76';
const s3 = summarise(parseReadings(three).readings), s2 = summarise(parseReadings(two).readings);
console.log('all three', s3.sys + '/' + s3.dia, s3.cat, '| readings 2 and 3', s2.sys + '/' + s2.dia, s2.cat);

// 2. Paper counts.
const N = 9448, EL = 1168, S1 = 1437, S2 = 234, NORM = N - EL - S1 - S2, SB = 310, LB = 9109, PT = 887;
console.log('normal', NORM, (100 * NORM / N).toFixed(2) + '%', 'elevated', (100 * EL / N).toFixed(2), 'stage1', (100 * S1 / N).toFixed(2), 'stage2', (100 * S2 / N).toFixed(2), 'missing outcome', N - SB - LB);
const POS = { JNC7: S2, ACC: S1 + S2 };
// 3. Stillbirth. Printed: sens JNC7 8.4, ACC 28.1; PPV 11.0, 5.2; spec 97.7, 82.7; NPV 97.0 both.
const PR = { JNC7: { sens: 8.4, ppv: 11.0, spec: 97.7, npv: 97.0 }, ACC: { sens: 28.1, ppv: 5.2, spec: 82.7, npv: 97.0 } };
for (const k of ['JNC7', 'ACC']) {
  const p = PR[k], D = (p.ppv / 100) * POS[k] / (p.sens / 100);
  const lo = ((p.ppv - 0.05) / 100) * POS[k] / ((p.sens + 0.05) / 100), hi = ((p.ppv + 0.05) / 100) * POS[k] / ((p.sens - 0.05) / 100);
  console.log(k, 'stillbirths implied by PPV x positives / sensitivity', D.toFixed(1), 'range from rounding', lo.toFixed(1), '-', hi.toFixed(1));
}
const tables = {};
for (const k of ['JNC7', 'ACC']) {
  const a = Math.round((PR[k].sens / 100) * SB), b = POS[k] - a, c = SB - a, d = (SB + LB) - SB - b; // outcome known for 9,419
  const t = fromTable(a, b, c, d), rr = single(a, b, c, d);
  tables[k] = { a, b, c, d };
  console.log(k, 'stillbirth table', a, b, c, d, ['sens', 'spec', 'ppv', 'npv'].map((m) => m + ' ' + (100 * t.get(m).est).toFixed(1) + ' [' + t.get(m).ci.map((x) => (100 * x).toFixed(1)).join('-') + ']').join(', '),
    'RR', rr.rr.toFixed(2), rr.rrCI.map((x) => x.toFixed(2)).join('-'), 'risk diff per 1000', (1000 * (a / (a + b) - c / (c + d))).toFixed(1), 'NND', (1 / (a / (a + b) - c / (c + d))).toFixed(1));
}
// 4. Preterm (among live births). Printed: sensitivities 3.5 and 17.2; specificities 97.9 and 82.7; PPV JNC7 15.3, ACC 9.9; NPV 90.3 and 90.1.
// Positives among live births = category count minus the stillbirths in it.
const LPOS = { JNC7: S2 - tables.JNC7.a, ACC: S1 + S2 - tables.ACC.a };
console.log('live-birth positives', LPOS);
const pairings = { 'JNC7 3.5/97.9, ACC 17.2/82.7': { JNC7: [3.5, 97.9], ACC: [17.2, 82.7] }, 'JNC7 17.2/82.7, ACC 3.5/97.9': { JNC7: [17.2, 82.7], ACC: [3.5, 97.9] } };
const PRE = [];
for (const [name, P] of Object.entries(pairings)) for (const k of ['JNC7', 'ACC']) {
  const [se, sp] = P[k], tp = se / 100 * PT, fp = (1 - sp / 100) * (LB - PT);
  console.log(name, k, 'predicted positives', (tp + fp).toFixed(0), 'vs from counts', LPOS[k], 'PPV', (100 * tp / (tp + fp)).toFixed(1), 'NPV', (100 * ((sp / 100) * (LB - PT)) / ((sp / 100) * (LB - PT) + PT - tp)).toFixed(1));
}
for (const k of ['JNC7', 'ACC']) {
  const se = k === 'JNC7' ? 3.5 : 17.2, a = Math.round(se / 100 * PT), b = LPOS[k] - a, c = PT - a, d = LB - PT - b;
  const t = fromTable(a, b, c, d), rr = single(a, b, c, d);
  PRE.push({ k, a, b, c, d });
  console.log(k, 'preterm table', a, b, c, d, ['sens', 'spec', 'ppv', 'npv'].map((m) => m + ' ' + (100 * t.get(m).est).toFixed(1)).join(', '), 'RR', rr.rr.toFixed(2), rr.rrCI.map((x) => x.toFixed(2)).join('-'), 'per 1000', (1000 * (a / (a + b) - c / (c + d))).toFixed(1), 'NND', (1 / (a / (a + b) - c / (c + d))).toFixed(0));
}

// Figure: stillbirth risk per 1,000 in tool categories, from the rebuilt tables (stage 2 vs stage 1 vs below 130/80).
const sbS2 = tables.JNC7.a / S2, sbS1 = (tables.ACC.a - tables.JNC7.a) / S1, sbBelow = tables.ACC.c / (N - S1 - S2 - (N - SB - LB));
console.log('stillbirths per 1000: stage2', (1000 * sbS2).toFixed(1), 'stage1 only', (1000 * sbS1).toFixed(1), (tables.ACC.a - tables.JNC7.a), 'of', S1, 'below 130/80 (approx denominators)', (1000 * sbBelow).toFixed(1));
const fig = chart({
  title: 'Stillbirths per 1,000 women, by highest blood pressure category',
  xLabel: 'Category: 1 = below 130/80, 2 = stage 1 only, 3 = stage 2', yLabel: 'Stillbirths per 1,000',
  series: [{ name: 'Rebuilt from the paper', kind: 'dots', x: [1, 2, 3], y: [sbBelow, sbS1, sbS2].map((v) => +(1000 * v).toFixed(1)), size: 6 }],
  xDomain: [0.5, 3.5], yDomain: [0, 120], xTicks: [1, 2, 3], yTicks: [0, 20, 40, 60, 80, 100, 120],
  hlines: [{ y: +(1000 * SB / (SB + LB)).toFixed(1), text: `all women ${(1000 * SB / (SB + LB)).toFixed(0)} per 1,000` }],
  desc: `Stillbirth rate in three blood pressure groups rebuilt from the paper's counts: about ${(1000 * sbBelow).toFixed(0)} per 1,000 below 130/80, ${(1000 * sbS1).toFixed(0)} in stage 1 only and ${(1000 * sbS2).toFixed(0)} in stage 2.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'risk', figure(fig, `Figure 1. Stillbirths per 1,000 in each group, from the 2 × 2 tables rebuilt here (our reconstruction; the paper does not print rates by category). Stage 1 on its own carries about the average risk; the excess sits in stage 2, which is why the 140/90 rule finds a stillbirth for every 12 women it flags and the 130/80 rule needs 43.`));
fs.writeFileSync(ART, md);
