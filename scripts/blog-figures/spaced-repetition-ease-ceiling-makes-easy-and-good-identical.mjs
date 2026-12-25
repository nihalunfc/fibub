// Figures for src/blog/discoveries/spaced-repetition-ease-ceiling-makes-easy-and-good-identical.md, made with the
// maths of the Flashcards tool (src/lib/sci/flashcards.ts: sm2, efDelta, grade, todayQueue, stats, newCard).
// Run: node scripts/blog-figures/spaced-repetition-ease-ceiling-makes-easy-and-good-identical.mjs
import fs from 'node:fs';
import { sm2, efDelta, grade, newCard, stats, GRADES } from '../../src/lib/sci/flashcards.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/spaced-repetition-ease-ceiling-makes-easy-and-good-identical.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs from the paper: Ibrayeva, Z., Temirkhan, Z. and Yelubay, A. (2026), Frontiers in Education 11: 1849750,
// doi:10.3389/feduc.2026.1849750 (CC BY 4.0). Its stated scheduling rules:
//   next interval = previous interval x ease factor, the factor bounded between 1.3 and 2.5;
//   a correct answer under 1,500 ms raises the ease factor by 0.10; a correct answer above 2,500 ms raises it by nothing;
//   an incorrect answer re-queues the item after one minute; items below 0.85 estimated recall get priority.
const PAPER = { efLo: 1.3, efHi: 2.5, bump: 0.10, noBump: 0, requeueMin: 1, recallTarget: 0.85 };
// Table 2, as printed (reaction time in ms with its SD, accuracy in per cent, confidence on a 5-point scale).
const T2 = {
  T0: { eg: { rt: 1845, sd: 112, ci: [1814, 1876], acc: 41.2, conf: 1.8 }, cg: { rt: 1852, sd: 115, ci: [1820, 1884], acc: 40.8, conf: 1.8 } },
  T1: { eg: { rt: 942, sd: 88, ci: [917, 967], acc: 89.4, conf: 4.4 }, cg: { rt: 1520, sd: 124, ci: [1485, 1555], acc: 76.2, conf: 3.2 } },
  T2: { eg: { rt: 1055, sd: 95, ci: [1028, 1082], acc: 81.5, conf: 3.9 }, cg: { rt: 1710, sd: 142, ci: [1670, 1750], acc: 54.1, conf: 2.1 } },
};
const CLAIMED = { dropEg: 7.9, dropCg: 22.1, gainEg: 903, lostEg: 113, lostEgPc: 12.5, gainCg: 332, lostCg: 190, lostCgPc: 57.2 };
const GAP_DAYS = 28; // T1 was 24 h after the last session; T2 four weeks later, with no scheduled rehearsal.

// ---------------------------------------------------------------------------
// 1. The paper's two reaction-time rules against SM-2's own grade deltas.
const deltas = GRADES.map((g) => ({ ...g, d: +efDelta(g.q).toFixed(10) }));
const easyQ = deltas.find((g) => Math.abs(g.d - PAPER.bump) < 1e-12);
const goodQ = deltas.find((g) => Math.abs(g.d - PAPER.noBump) < 1e-12);

// 2. Three schedules: SM-2 as published with grade Easy, the paper's capped rule with Easy, and SM-2 with Good.
function run(q, cap) {
  let s = { ef: 2.5, n: 0, interval: 0 };
  const rows = [];
  let day = 0;
  for (let i = 1; i <= 10; i++) {
    s = sm2(s, q);
    if (cap) s = { ...s, ef: Math.min(PAPER.efHi, Math.max(PAPER.efLo, s.ef)) };
    day += s.interval;
    rows.push({ i, interval: s.interval, ef: s.ef, day });
  }
  return rows;
}
const easyFree = run(easyQ.q, false), easyCap = run(easyQ.q, true), goodFree = run(goodQ.q, false);
const identical = easyCap.every((r, i) => r.interval === goodFree[i].interval && r.ef === goodFree[i].ef);
const ratio = easyFree.map((r, i) => r.interval / easyCap[i].interval);

// 3. Where the study's four-week unrehearsed gap falls in the schedule.
const reviewDays = easyCap.map((r) => r.day);
const before = reviewDays.filter((d) => d <= GAP_DAYS).length;
const nextAfter = reviewDays.find((d) => d > GAP_DAYS);
const longestGapSoFar = Math.max(...easyCap.slice(0, before).map((r) => r.interval));

// 4. The paper's own arithmetic, re-added.
const audit = [
  ['accuracy drop, experimental group (pp)', T2.T1.eg.acc - T2.T2.eg.acc, CLAIMED.dropEg],
  ['accuracy drop, control group (pp)', T2.T1.cg.acc - T2.T2.cg.acc, CLAIMED.dropCg],
  ['reaction-time gain, experimental (ms)', T2.T0.eg.rt - T2.T1.eg.rt, CLAIMED.gainEg],
  ['reaction time lost again, experimental (ms)', T2.T2.eg.rt - T2.T1.eg.rt, CLAIMED.lostEg],
  ['share of that gain lost, experimental (%)', (100 * (T2.T2.eg.rt - T2.T1.eg.rt)) / (T2.T0.eg.rt - T2.T1.eg.rt), CLAIMED.lostEgPc],
  ['reaction-time gain, control (ms)', T2.T0.cg.rt - T2.T1.cg.rt, CLAIMED.gainCg],
  ['reaction time lost again, control (ms)', T2.T2.cg.rt - T2.T1.cg.rt, CLAIMED.lostCg],
  ['share of that gain lost, control (%)', (100 * (T2.T2.cg.rt - T2.T1.cg.rt)) / (T2.T0.cg.rt - T2.T1.cg.rt), CLAIMED.lostCgPc],
];
// Confidence intervals: a 95 % interval on a mean of 51 is mean +- 1.96 SD/sqrt(51).
const ciCheck = Object.entries(T2).flatMap(([t, g]) => Object.entries(g).map(([k, v]) => {
  const half = (v.ci[1] - v.ci[0]) / 2;
  return { cell: `${t} ${k.toUpperCase()}`, half, implied: (half * Math.sqrt(51)) / v.sd };
}));

// 5. A whole-class review load, run through the tool's own card objects.
const DECK_N = 120, NEW_PER_DAY = 10, DAYS = 90;
let deck = { id: 'd', name: 'Vocabulary', newPerDay: NEW_PER_DAY, cards: Array.from({ length: DECK_N }, (_, i) => newCard(`front ${i}`, `back ${i}`, '', `c${i}`)) };
const load = [];
for (let day = 0; day <= DAYS; day++) {
  const due = deck.cards.filter((c) => c.log.length && c.due <= day);
  const fresh = deck.cards.filter((c) => !c.log.length).slice(0, NEW_PER_DAY);
  const studied = [...due, ...fresh];
  const byId = new Map(studied.map((c) => [c.id, grade(c, goodQ.q, day)]));
  deck = { ...deck, cards: deck.cards.map((c) => byId.get(c.id) ?? c) };
  load.push({ day, n: studied.length, due: due.length, fresh: fresh.length });
}
const st = stats(deck, DAYS, 30, 14);
const peak = load.reduce((a, b) => (b.n > a.n ? b : a));
const steady = load.slice(60).reduce((a, b) => a + b.n, 0) / load.slice(60).length;

// ---------------------------------------------------------------------------
const fig1 = chart({
  title: 'Interval after each review, three ways',
  xLabel: 'Review number', yLabel: 'Interval (days)',
  series: [
    { name: 'SM-2 Easy, no cap', kind: 'line', x: easyFree.map((r) => r.i), y: easyFree.map((r) => Math.log10(r.interval)) },
    { name: 'the paper’s rule (capped)', kind: 'line', x: easyCap.map((r) => r.i), y: easyCap.map((r) => Math.log10(r.interval)), colour: 'var(--c-tools)' },
    { name: 'SM-2 Good', kind: 'line', x: goodFree.map((r) => r.i), y: goodFree.map((r) => Math.log10(r.interval)), colour: 'var(--ink)', dash: '6 4' },
  ],
  xDomain: [1, 10], yDomain: [0, 5],
  yFmt: (v) => (Number.isInteger(v) ? String(10 ** v) : ''),
  desc: 'The interval after each review on a logarithmic scale. With the ease factor capped at 2.5, the Easy schedule lies exactly on the Good schedule for all ten reviews; without the cap it reaches 46,757 days by the tenth.',
  height: 300,
});

const fig2 = chart({
  title: 'When each review falls, and where the study tested',
  xLabel: 'Day since the card was first seen', yLabel: 'Review number',
  series: [
    { name: 'the paper’s rule (capped)', kind: 'dots', x: easyCap.map((r) => r.day), y: easyCap.map((r) => r.i), size: 4, colour: 'var(--c-tools)' },
    { name: 'the paper’s rule', noLegend: true, kind: 'line', x: easyCap.map((r) => r.day), y: easyCap.map((r) => r.i), colour: 'var(--c-tools)' },
    { name: 'SM-2 Easy, no cap', kind: 'dots', x: easyFree.map((r) => r.day), y: easyFree.map((r) => r.i), size: 4, colour: 'var(--c-blog)' },
    { name: 'SM-2 Easy, no cap', noLegend: true, kind: 'line', x: easyFree.map((r) => r.day), y: easyFree.map((r) => r.i), colour: 'var(--c-blog)' },
  ],
  xDomain: [0, 120], yDomain: [0, 8],
  vlines: [{ x: GAP_DAYS, text: `the study’s delayed test, day ${GAP_DAYS}` }],
  bands: [{ x0: reviewDays[before - 1], x1: nextAfter, text: '' }],
  desc: `The cumulative day of each scheduled review. The study's delayed post-test, 28 days after the last session, falls between the ${before}rd and ${before + 1}th scheduled reviews of a card learned on day 0.`,
  height: 300,
});

const fig3 = chart({
  title: 'Daily review load for a 120-card deck, 10 new a day',
  xLabel: 'Day', yLabel: 'Cards answered that day',
  series: [
    { name: 'all cards', kind: 'line', x: load.map((r) => r.day), y: load.map((r) => r.n) },
    { name: 'cards coming back (not new)', kind: 'line', x: load.map((r) => r.day), y: load.map((r) => r.due), colour: 'var(--c-tools)' },
  ],
  xDomain: [0, DAYS], yDomain: [0, 34],
  desc: `A 120-card vocabulary deck answered Good every time, run through the Flashcards tool's own scheduler: the load peaks at ${peak.n} cards on day ${peak.day} and settles near ${steady.toFixed(1)} a day once the deck is learned.`,
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'intervals', figure(fig1, 'Figure 1. The interval after each review, on a logarithmic scale. The paper’s rule caps the ease factor at 2.5, which is where a new card already starts, so its Easy schedule (blue) sits exactly on top of the Good schedule (dashed) at every review. Unbounded SM-2 (amber) pulls away from the third review onwards.'));
md = inject(md, 'calendar', figure(fig2, `Figure 2. The same schedules as calendar days. Under the capped rule a card learned on day 0 is reviewed on days ${reviewDays.slice(0, 5).join(', ')} and so on; the study's delayed test on day ${GAP_DAYS} falls inside the shaded gap between the ${before}rd and ${before + 1}th reviews.`));
md = inject(md, 'load', figure(fig3, `Figure 3. A 120-card deck introduced at 10 new cards a day and answered Good every time, run through the Flashcards tool's own card objects and scheduler. Nothing here comes from the paper.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('--- SM-2 grade deltas');
for (const g of deltas) console.log('  q=%s %s: %s', g.q, g.name.padEnd(7), g.d);
console.log('  the paper\'s +%s matches grade %s (%s); its "no increase" matches grade %s (%s)', PAPER.bump, easyQ.q, easyQ.name, goodQ.q, goodQ.name);
console.log('--- schedules (interval / ease factor / day)');
console.log('  Easy, no cap :', easyFree.map((r) => `${r.interval}/${r.ef}/${r.day}`).join('  '));
console.log('  Easy, capped :', easyCap.map((r) => `${r.interval}/${r.ef}/${r.day}`).join('  '));
console.log('  Good         :', goodFree.map((r) => `${r.interval}/${r.ef}/${r.day}`).join('  '));
console.log('  capped Easy identical to Good for all ten reviews:', identical);
console.log('  interval ratio, no cap over capped:', ratio.map((x) => x.toFixed(2)).join(' '));
console.log('--- the 28-day gap: %s reviews fall on or before day 28 (last on day %s), the next on day %s; longest interval reached so far %s days',
  before, reviewDays[before - 1], nextAfter, longestGapSoFar);
console.log('--- the paper\'s own arithmetic');
for (const [name, got, said] of audit) console.log('  %s: recomputed %s, paper says %s %s', name.padEnd(42), got.toFixed(2), said, Math.abs(got - said) <= 0.05 ? 'OK' : 'MISMATCH');
console.log('--- 95 %% intervals: half-width over SD/sqrt(51)');
for (const c of ciCheck) console.log('  %s: half-width %s ms, implies z = %s', c.cell.padEnd(7), c.half.toFixed(1), c.implied.toFixed(3));
const zMean = ciCheck.reduce((a, c) => a + c.implied, 0) / ciCheck.length;
console.log('  mean implied multiplier %s (Student t at 50 degrees of freedom and 97.5 %% is 2.00856)', zMean.toFixed(5));
console.log('--- deck load: peak %s cards on day %s; mean over days 60-%s = %s; stats() says %s cards, %s mature, mean ease %s, %s answers in the last 30 days',
  peak.n, peak.day, DAYS, steady.toFixed(2), st.total, st.mature, st.avgEf.toFixed(2), st.reviews30);
