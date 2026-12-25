// Figures for src/blog/discoveries/chicken-carcass-ccp-decision-tree-rerun.md, made with the maths of the
// HACCP plan builder (src/lib/sci/haccp.ts: decide, analysePlan, problems, planTables).
// Run: node scripts/blog-figures/chicken-carcass-ccp-decision-tree-rerun.mjs
import fs from 'node:fs';
import { emptyPlan, emptyHazard, decide, analysePlan, problems, planTables, CCP_FIELDS, QUESTIONS } from '../../src/lib/sci/haccp.ts';
import { chart, figure, inject, watermark, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/chicken-carcass-ccp-decision-tree-rerun.md', import.meta.url);

// From the paper: Amrinola W and Syaugi J (2025), BIO Web of Conferences 207: 04004,
// doi:10.1051/bioconf/202520704004 (CC BY 4.0). Table 6 prints four rows with columns Q1 to Q4 and "CCP No.";
// washing, freezing and storage each carry two Yes answers, live chickens carries three. Table 7 prints three
// critical limits. The hazard wording below is OURS, summarising the paper's hazard sources in our own words.
const ROWS = [
  { step: 'Live chickens', yes: 3, paperCcp: 4, type: 'B', hazard: 'Pathogens carried in on incoming live birds', control: 'Supplier control and incoming inspection', q: { q1: 'yes', q2: 'yes', q3: 'yes' }, limit: '' },
  { step: 'Washing', yes: 2, paperCcp: 1, type: 'C', hazard: 'Chlorine residue left in the wash water', control: 'Monitoring and calculation of chlorine use', q: { q1: 'yes', q2: 'yes' }, limit: 'Chlorine residue not above 1 ppm' },
  { step: 'Freezing', yes: 2, paperCcp: 2, type: 'B', hazard: 'Microbial growth if the freezing temperature is not reached', control: 'Stable freezing temperature and time', q: { q1: 'yes', q2: 'yes' }, limit: 'Minimum -40 C, process time 1 day' },
  { step: 'Storage', yes: 2, paperCcp: 3, type: 'B', hazard: 'Microbial growth during frozen storage', control: 'Stable storage temperature', q: { q1: 'yes', q2: 'yes' }, limit: 'Minimum -18 C' },
];
const plan = emptyPlan();
plan.steps = ROWS.map((r) => r.step);
plan.hazards = ROWS.map((r) => ({ ...emptyHazard(r.step), type: r.type, hazard: r.hazard, control: r.control, ...r.q, limit: r.limit }));
const an = analysePlan(plan);
const probs = problems(plan);

// The three readings of the live-chickens row.
const READINGS = [
  { name: 'Q1, Q2, Q3 all Yes', q: { q1: 'yes', q2: 'yes', q3: 'yes' } },
  { name: 'Q1 Yes, Q2 No, Q3 Yes, Q4 blank', q: { q1: 'yes', q2: 'no', q3: 'yes' } },
  { name: 'Q1 Yes, Q2 No, Q3 Yes, Q4 Yes', q: { q1: 'yes', q2: 'no', q3: 'yes', q4: 'yes' } },
].map((r) => ({ ...r, d: decide({ ...emptyHazard(), ...r.q }) }));

// ---- Figure 1: answers printed against questions the tree asks.
const W = 560, Hh = 288, L = 128, R = 20, T = 56, B = 50;
const bw = (W - L - R) / ROWS.length, maxY = 4;
const Y = (v) => Hh - B - (v / maxY) * (Hh - T - B);
const f1 = [`<svg class="blog-fig" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="For each of the four rows of the paper's decision table, the number of Yes answers printed and the number of questions the Codex tree actually asks. Three rows print two of two; the live-chickens row prints three." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  `<title>Answers printed against questions the tree asks</title>`,
  `<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Answers printed against questions the tree asks</text>`,
  `<text x="8" y="36" style="fill:var(--muted);font-size:12px">dark = Yes answers printed in the paper's table; light = questions the tool reaches</text>`];
for (const t of [0, 1, 2, 3, 4]) f1.push(`<line x1="${L}" x2="${W - R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" style="stroke:var(--line)"/><text x="${L - 6}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end" style="fill:var(--muted)">${t}</text>`);
ROWS.forEach((r, i) => {
  const asked = an.find((x) => x.h.step === r.step).d.asked.length;
  const x0 = L + i * bw + bw * 0.14, w = bw * 0.33;
  f1.push(`<rect x="${x0.toFixed(1)}" y="${Y(r.yes).toFixed(1)}" width="${w.toFixed(1)}" height="${(Hh - B - Y(r.yes)).toFixed(1)}" style="fill:${COLOURS[0]}"/>`);
  f1.push(`<rect x="${(x0 + w + 4).toFixed(1)}" y="${Y(asked).toFixed(1)}" width="${w.toFixed(1)}" height="${(Hh - B - Y(asked)).toFixed(1)}" style="fill:${COLOURS[1]};opacity:.55"/>`);
  f1.push(`<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${Hh - B + 17}" text-anchor="middle" style="fill:var(--muted)">${r.step}</text>`);
  if (r.yes > asked) f1.push(`<text x="${(x0 + w / 2).toFixed(1)}" y="${(Y(r.yes) - 6).toFixed(1)}" text-anchor="middle" style="fill:${COLOURS[0]};font-size:11px">one too many</text>`);
});
f1.push(`<line x1="${L}" x2="${W - R}" y1="${Hh - B}" y2="${Hh - B}" style="stroke:var(--muted)"/>`);
f1.push(`<text transform="translate(14 ${(T + Hh - B) / 2}) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Number of answers</text>`);
f1.push(watermark(W, Hh), '</svg>');
const fig1 = figure(f1.join(''), 'Figure 1. The tool walks the decision questions in order and stops as soon as the outcome is settled. For three of the paper\'s four rows it asks exactly the two questions the paper answers. For the live-chickens row the paper prints three Yes answers, and the only reading that gives its published conclusion makes the third one unreachable.');

// ---- Figure 2: CCP numbering.
const fig2 = chart({
  title: 'CCP numbers: the paper against flow order',
  desc: 'Plotting each step\'s CCP number against its position in the process flow: the tool numbers them 1, 2, 3, 4 along the flow, while the paper numbers the first step CCP 4 and the rest 1, 2, 3.',
  xLabel: 'Position of the step in the process flow', yLabel: 'CCP number',
  xDomain: [0.6, 4.4], yDomain: [0.5, 4.5], xTicks: [1, 2, 3, 4], yTicks: [1, 2, 3, 4],
  xFmt: (v) => `${v}. ${ROWS[v - 1].step}`,
  series: [
    { x: [1, 2, 3, 4], y: an.map((x) => x.ccp), kind: 'dots', size: 4.5, name: 'Tool: numbered along the flow' },
    { x: [1, 2, 3, 4], y: ROWS.map((r) => r.paperCcp), kind: 'dots', size: 4.5, name: 'Paper: as printed in Table 6' },
  ],
  height: 262,
});

// ---- Figure 3: the completeness grid.
const W3 = 560, H3 = 230, L3 = 120, T3 = 70, rh3 = 28;
const cw3 = (W3 - L3 - 24) / CCP_FIELDS.length;
const filled = (x, f) => x.h[f.id].trim() !== '';
const f3 = [`<svg class="blog-fig" viewBox="0 0 ${W3} ${H3}" role="img" aria-label="A grid of four critical control points by the five record fields a plan needs: only three of the twenty cells can be filled from the paper, all of them critical limits." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  `<title>What a plan needs against what the paper prints</title>`,
  `<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What a plan needs against what the paper prints</text>`,
  `<text x="8" y="36" style="fill:var(--muted);font-size:12px">filled = a value we could read; ring = the tool reports it missing</text>`];
CCP_FIELDS.forEach((f, c) => { const cx = L3 + c * cw3 + cw3 / 2; f3.push(`<text x="${cx.toFixed(1)}" y="${T3 - 14}" text-anchor="middle" transform="rotate(-24 ${cx.toFixed(1)} ${T3 - 14})" style="fill:var(--muted);font-size:11px">${f.name}</text>`); });
an.forEach((x, r) => {
  f3.push(`<text x="${L3 - 8}" y="${T3 + r * rh3 + 4}" text-anchor="end" style="fill:var(--ink)">CCP ${x.ccp} ${x.h.step}</text>`);
  CCP_FIELDS.forEach((f, c) => {
    const cx = L3 + c * cw3 + cw3 / 2, cy = T3 + r * rh3;
    f3.push(filled(x, f) ? `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="7" style="fill:var(--c-tools)"/>` : `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="6" style="fill:none;stroke:var(--muted);stroke-width:1.6"/>`);
  });
});
const have = an.reduce((s, x) => s + CCP_FIELDS.filter((f) => filled(x, f)).length, 0);
f3.push(`<text x="8" y="${H3 - 14}" style="fill:var(--ink)">${have} of ${an.length * CCP_FIELDS.length} cells filled; the tool lists ${probs.length} incomplete records</text>`);
f3.push(watermark(W3, H3), '</svg>');
const fig3 = figure(f3.join(''), `Figure 3. Each critical control point needs five things written down before a plan can be used: the critical limit, the monitoring, the corrective action, the verification and the records. From the paper we could fill ${have} of the ${an.length * CCP_FIELDS.length} cells, and the first CCP in the flow has none at all.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'answers', fig1);
md = inject(md, 'numbering', fig2);
md = inject(md, 'records', fig3);
fs.writeFileSync(ART, md);

console.log('readings of the live-chickens row:');
READINGS.forEach((r) => console.log(' ', r.name.padEnd(34), 'asks', r.d.asked.join(','), '->', r.d.text));
console.log('\nflow order vs paper:');
an.forEach((x) => console.log(' ', x.h.step.padEnd(14), 'tool CCP', x.ccp, '| paper CCP', ROWS.find((r) => r.step === x.h.step).paperCcp, '| decision', x.d.text, '| asked', x.d.asked.join(',')));
console.log('\nproblems():'); probs.forEach((p) => console.log('  -', p));
console.log('\nCCP rows in the plan table:', planTables(plan).ccps.rows.length, 'of', plan.hazards.length, 'hazards; cells filled', have, 'of', an.length * CCP_FIELDS.length, '=', (have / (an.length * CCP_FIELDS.length) * 100).toFixed(0) + '%');
for (const [lbl, n, tot] of [['GMP, section 3.1', 4, 18], ['GMP, abstract and conclusion', 5, 18], ['SSOP', 4, 8]])
  console.log(lbl.padEnd(30), n + '/' + tot, '=', (n / tot * 100).toFixed(1) + '% to improve,', ((tot - n) / tot * 100).toFixed(1) + '% in line');
console.log('one GMP aspect =', (100 / 18).toFixed(2), 'percentage points; questions in the tool:', Object.keys(QUESTIONS).length);
