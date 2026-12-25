// Figures and every number for src/blog/discoveries/cryopreserved-skin-storage-days-need-six-samples.md
// Made with the maths of the Cryovial inventory tool (src/lib/sci/cryovial.ts): freezePlan, mixName,
// freezeSchedule, addDays, isDate, addBox, addVials, thaw, occupancy, freePositions, lineSummary, thawLog, toCsv.
// Run: node scripts/blog-figures/cryopreserved-skin-storage-days-need-six-samples.mjs
import fs from 'node:fs';
import * as C from '../../src/lib/sci/cryovial.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/cryopreserved-skin-storage-days-need-six-samples.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs, all printed in the protocol and the "Expected Results" of
// Kokubu H, Feghali-Bostwick C (2026), Methods and Protocols 9(6): 169, doi:10.3390/mps9060169 (CC BY 4.0).
// ---------------------------------------------------------------------------
const P = {
  biopsiesPerVial: 6,       // punch biopsies placed in one 2 mL cryovial
  vialSizeMl: 2,            // the cryovial
  mediumMl: 1,              // mL of cryopreservation medium per vial
  dmsoPct: 10,              // 10 % DMSO in heat-inactivated FBS
  serumPct: 90,             // the balance of the medium
  ratePerMin: 1,            // about 1 C per minute in a slow-cooling container
  startC: 20,               // room temperature
  endC: -80,                // the freezer the vials go into
  delayMin: 5,              // cooling begins within about 5 min of immersion
  holdHoursLo: 12, holdHoursHi: 24,   // hours at -80 C before liquid nitrogen
  m80Lo: 9, m80Hi: 106,     // days at -80 C, range printed for the RT-qPCR samples
  lnLo: 2, lnHi: 99,        // days in liquid nitrogen, range printed
  totLo: 23, totHi: 121,    // total storage, range printed
  totMedian: 49.5,          // total storage, median printed
  thawC: 42, thawMinLo: 2, thawMinHi: 3,
  washes: 3, washMl: 5, washSec: 30,
};

const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------------------------------------------------------------------------
// 1. The freezing medium and the cooling time, from the tool's freezing helper.
// One vial is one "sample" here: the tool's cells-per-vial field is left empty, because the paper
// freezes tissue punches and states plainly that it did not count or quantify cells.
// ---------------------------------------------------------------------------
const plan = C.freezePlan({ vials: 1, cellsPerVial: 1, mlPerVial: P.mediumMl, dmsoPct: P.dmsoPct, serumPct: P.serumPct, extraPct: 0, startC: P.startC, endC: P.endC, rateCPerMin: P.ratePerMin });
const mix = C.mixName(P.dmsoPct, P.serumPct);
const dmsoUl = plan.dmsoMl * 1000, serumUl = plan.serumMl * 1000;
// What the tool says if the vial's own size is typed in place of the fill volume.
const overfill = C.freezePlan({ vials: 1, cellsPerVial: 1, mlPerVial: P.vialSizeMl, dmsoPct: P.dmsoPct, serumPct: P.serumPct, extraPct: 0, startC: P.startC, endC: P.endC, rateCPerMin: P.ratePerMin });
// Cooling time against cooling rate.
const rates = [];
for (let r = 0.3; r <= 3.0001; r += 0.025) rates.push(r3(r));
const coolMins = rates.map((r) => C.freezePlan({ vials: 1, cellsPerVial: 1, mlPerVial: P.mediumMl, dmsoPct: P.dmsoPct, serumPct: P.serumPct, extraPct: 0, startC: P.startC, endC: P.endC, rateCPerMin: r }).coolMin);
const coolAt1 = plan.coolMin;
const inFreezerLo = P.holdHoursLo * 60 - P.delayMin - coolAt1, inFreezerHi = P.holdHoursHi * 60 - P.delayMin - coolAt1;
const thawTotalSec = P.thawMinHi * 60 + P.washes * P.washSec;

// ---------------------------------------------------------------------------
// 2. The storage-day audit. Each sample has a days-at-minus-80 a and a days-in-nitrogen b,
// with a + b its total storage. The paper prints a range for each of the three, and a median
// for the total. Those six numbers constrain each other.
// ---------------------------------------------------------------------------
const envelope = [P.m80Lo + P.lnLo, P.m80Hi + P.lnHi];           // what the two ranges allow for a total
const forcedByMaxM80 = P.totHi - P.m80Hi;                        // the longest -80 sample's nitrogen time, at most
const forcedByMaxLn = P.totHi - P.lnHi;                          // the longest nitrogen sample's -80 time, at most
const forcedByMinM80 = P.totLo - P.m80Lo;                        // the shortest -80 sample's nitrogen time, at least
const forcedByMinLn = P.totLo - P.lnLo;                          // the shortest nitrogen sample's -80 time, at least
const minimaShareSample = P.m80Lo + P.lnLo >= P.totLo;           // could one sample hold both printed minima?
const maximaShareSample = P.m80Hi + P.lnHi <= P.totHi;           // could one sample hold both printed maxima?
// Two distinct samples must have a total of at least 101 days.
const bigOne = P.m80Hi + P.lnLo, bigTwo = P.lnHi + P.m80Lo;
// Cohort size. An integer data set with a median of 49.5 has an even count.
const oddPossible = Number.isInteger(P.totMedian);
const fourFeasible = [];
for (let t3 = Math.max(bigOne, bigTwo); t3 <= P.totHi; t3++) { const t2 = 2 * P.totMedian - t3; if (t2 >= P.totLo && t2 <= t3) fourFeasible.push([t2, t3]); }
// A six-sample cohort that meets every printed fact, used as the witness.
const WITNESS = [
  { name: 'Donor 1', m80: 9, ln: 14 },
  { name: 'Donor 2', m80: 21, ln: 2 },
  { name: 'Donor 3', m80: 30, ln: 10 },
  { name: 'Donor 4', m80: 50, ln: 9 },
  { name: 'Donor 5', m80: 106, ln: 2 },
  { name: 'Donor 6', m80: 22, ln: 99 },
].map((s) => ({ ...s, tot: s.m80 + s.ln }));
const sorted = [...WITNESS].map((s) => s.tot).sort((a, b) => a - b);
const median = (sorted[2] + sorted[3]) / 2;
const witnessOk = {
  m80Range: Math.min(...WITNESS.map((s) => s.m80)) === P.m80Lo && Math.max(...WITNESS.map((s) => s.m80)) === P.m80Hi,
  lnRange: Math.min(...WITNESS.map((s) => s.ln)) === P.lnLo && Math.max(...WITNESS.map((s) => s.ln)) === P.lnHi,
  totRange: sorted[0] === P.totLo && sorted[5] === P.totHi,
  median: median === P.totMedian,
};

// ---------------------------------------------------------------------------
// 3. The witness cohort put through the real inventory: boxes, places, dates, thaw log.
// ---------------------------------------------------------------------------
const inv = C.newInventory();
const box = C.addBox(inv, { freezer: '-80 C freezer', rack: 'Shelf 1', name: 'Skin box 1', rows: 9 });
const FREEZE = '2026-01-05';
const vials = WITNESS.map((s, i) => C.addVials(inv, box.id, C.posName(Math.floor(i / 9), i % 9), 1, {
  line: s.name, frozen: C.addDays(FREEZE, i), medium: mix, who: 'Study', note: `${P.biopsiesPerVial} punch biopsies`,
})[0]);
const transfers = WITNESS.map((s, i) => C.addDays(C.addDays(FREEZE, i), s.m80));
const thawDates = WITNESS.map((s, i) => C.addDays(C.addDays(FREEZE, i), s.tot));
vials.forEach((v, i) => C.thaw(inv, [v.id], thawDates[i], 'Study', `${WITNESS[i].m80} d at -80 C, ${WITNESS[i].ln} d in nitrogen`));
const spanOf = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const spans = inv.vials.map((v) => spanOf(v.frozen, v.thawed));
const log = C.thawLog(inv);
const summary = C.lineSummary(inv);
const use = C.boxUse(inv, box);
const freeNow = C.freePositions(inv, box).length;
const occ = C.occupancy(inv, box.id).size;
const csv = C.toCsv(inv);
const roundTrip = (() => { const i2 = C.newInventory(); const res = C.importCsv(i2, csv); return { res, spans: i2.vials.map((v) => spanOf(v.frozen, v.thawed)) }; })();
const sched = C.freezeSchedule(FREEZE, P.holdHoursHi, 30);
// The inventory's own boxes-and-places arithmetic, for a study of this shape.
const perBox = box.rows * box.cols;
const vialsFor = (biopsies) => Math.ceil(biopsies / P.biopsiesPerVial);
const boxesFor = (biopsies) => Math.ceil(vialsFor(biopsies) / perBox);
const donors = [];
for (let n = 1; n <= 120; n++) donors.push(n);

// ---------------------------------------------------------------------------
// Figure 1: cooling time against cooling rate, from freezePlan.
// ---------------------------------------------------------------------------
const fig1 = chart({
  title: 'Time to reach -80 C from room temperature',
  xLabel: 'cooling rate (C per minute)',
  yLabel: 'minutes of cooling',
  width: 560, height: 280,
  xDomain: [0.3, 3], yDomain: [0, 340],
  series: [{ name: 'freezePlan', x: rates, y: coolMins.map((m) => (m <= 340 ? m : null)), kind: 'line', colour: 'var(--ink)' }],
  vlines: [{ x: 1, text: 'the paper: about 1 C/min' }],
  hlines: [{ y: coolAt1, text: `${coolAt1} min` }],
  desc: 'At about one degree per minute the 100 degree fall from room temperature to -80 C takes 100 minutes.',
});

// ---------------------------------------------------------------------------
// Figure 2: the region the paper's own ranges leave for one sample's two storage times.
// ---------------------------------------------------------------------------
const aGrid = [];
for (let a = P.m80Lo; a <= P.m80Hi; a++) aGrid.push(a);
const lowEdge = aGrid.map((a) => { const b = P.totLo - a; return b >= P.lnLo && b <= P.lnHi ? b : null; });
const highEdge = aGrid.map((a) => { const b = P.totHi - a; return b >= P.lnLo && b <= P.lnHi ? b : null; });
const fig2 = chart({
  title: 'What the printed ranges allow for one sample',
  xLabel: 'days at -80 C',
  yLabel: 'days in liquid nitrogen',
  width: 560, height: 300,
  xDomain: [0, 115], yDomain: [0, 110],
  series: [
    { name: 'total = 23 days (the shortest printed)', x: aGrid, y: lowEdge, kind: 'line', colour: 'var(--muted)', dash: '4 3' },
    { name: 'total = 121 days (the longest printed)', x: aGrid, y: highEdge, kind: 'line', colour: 'var(--ink)' },
    { name: 'a six-sample set that fits every printed fact', x: WITNESS.map((s) => s.m80), y: WITNESS.map((s) => s.ln), kind: 'dots', size: 4.2, colour: 'var(--c-blog)' },
  ],
  vlines: [{ x: P.m80Hi, text: '106 d', left: true }],
  hlines: [{ y: P.lnHi, text: '99 d' }],
  desc: 'The corner where both printed maxima meet lies far outside the printed total range, so no sample can hold both.',
});

// ---------------------------------------------------------------------------
// Figure 3: total storage per sample, read back from the inventory's own dates.
// ---------------------------------------------------------------------------
const order = [...WITNESS].sort((a, b) => a.tot - b.tot);
const fig3 = chart({
  title: 'Total storage of each sample, from the thaw log',
  xLabel: 'sample, shortest storage first',
  yLabel: 'days between freezing and thawing',
  width: 560, height: 280,
  xDomain: [0.5, 6.5], yDomain: [0, 135],
  series: [
    { name: 'from the inventory dates', x: order.map((_, i) => i + 1), y: order.map((s) => s.tot), kind: 'dots', size: 4.2, colour: 'var(--c-blog)' },
    { name: 'days at -80 C only', x: order.map((_, i) => i + 1), y: order.map((s) => s.m80), kind: 'dots', size: 2.2, colour: 'var(--ink)' },
  ],
  hlines: [{ y: P.totMedian, text: 'median 49.5 d' }, { y: P.totLo, text: '23 d' }, { y: P.totHi, text: '121 d' }],
  desc: 'The six samples reproduce the printed range of 23 to 121 days and the printed median of 49.5 days.',
});

// ---------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cooling', figure(fig1, `Figure 1. The cooling time the tool's freezing helper returns for a fall from ${P.startC} °C to ${P.endC} °C, against the cooling rate. The paper's slow-cooling container gives about one degree a minute, so the vials take ${coolAt1} minutes to arrive, inside a stated hold of ${P.holdHoursLo} to ${P.holdHoursHi} hours.`));
md = inject(md, 'region', figure(fig2, 'Figure 2. Every sample in the study must sit inside this region: between the two printed total-storage limits, and inside the printed ranges for each stage. The top-right corner, where the longest stay at −80 °C meets the longest stay in nitrogen, is 205 days and lies well outside it. Amber: the six-sample set we built to satisfy every printed number.'));
md = inject(md, 'spans', figure(fig3, `Figure 3. The six samples' total storage, worked out by the inventory from the freezing and thawing dates it holds. The set reproduces the printed minimum, maximum and median exactly; no set of two or four samples can.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('mix name', mix, '| per vial: medium', plan.totalMl, 'mL =', dmsoUl, 'uL DMSO +', serumUl, 'uL serum, carrier', plan.mediumMl, 'mL');
console.log('warnings at 1 mL in the vial:', plan.warn.length ? plan.warn : '(none)');
console.log('warnings if the vial size 2 mL is typed instead:', overfill.warn);
console.log('coolMin at 1 C/min', coolAt1, 'min; at 0.5', C.freezePlan({ vials: 1, cellsPerVial: 1, mlPerVial: 1, dmsoPct: 10, serumPct: 90, extraPct: 0, startC: 20, endC: -80, rateCPerMin: 0.5 }).coolMin, '; at 2', C.freezePlan({ vials: 1, cellsPerVial: 1, mlPerVial: 1, dmsoPct: 10, serumPct: 90, extraPct: 0, startC: 20, endC: -80, rateCPerMin: 2 }).coolMin);
console.log('inside the -80 freezer before nitrogen:', r3(inFreezerLo / 60), 'to', r3(inFreezerHi / 60), 'h after cooling and the 5 min delay');
console.log('thaw and wash, longest stated:', thawTotalSec, 's =', r3(thawTotalSec / 60), 'min');
console.log('envelope the two stage ranges allow for a total:', envelope, '| printed total range', [P.totLo, P.totHi]);
console.log('could one sample hold both printed minima?', minimaShareSample, '| both printed maxima?', maximaShareSample);
console.log('the 106 d sample has at most', forcedByMaxM80, 'd in nitrogen; the 99 d sample at most', forcedByMaxLn, 'd at -80');
console.log('the 9 d sample has at least', forcedByMinM80, 'd in nitrogen; the 2 d sample at least', forcedByMinLn, 'd at -80');
console.log('two samples must each total at least', Math.min(bigOne, bigTwo), 'days (', bigOne, 'and', bigTwo, ')');
console.log('an odd cohort is possible?', oddPossible, '| four-sample cohorts that fit:', fourFeasible.length);
console.log('witness cohort', WITNESS.map((s) => `${s.name} ${s.m80}+${s.ln}=${s.tot}`).join(' | '));
console.log('witness checks', witnessOk, 'median', median, 'sorted totals', sorted.join(','));
console.log('inventory: box', C.boxLabel(box), use, '| occupied', occ, '| free places', freeNow);
console.log('vial places', inv.vials.map((v) => v.pos).join(','), '| all dates valid', inv.vials.every((v) => C.isDate(v.frozen) && C.isDate(v.thawed)));
console.log('transfer dates (frozen + days at -80)', transfers.join(', '));
console.log('thaw dates', thawDates.join(', '));
console.log('spans read back from the dates', spans.sort((a, b) => a - b).join(','), '| match the witness totals', spans.join(',') === sorted.join(','));
console.log('thaw log rows', log.length, '| line summary rows', summary.length, '| oldest', summary.map((s) => `${s.line} ${s.oldest}`).join(', '));
console.log('CSV round trip', roundTrip.res, '| spans after import', roundTrip.spans.sort((a, b) => a - b).join(','));
console.log('freezeSchedule from', FREEZE, sched.map((s) => `${s.date}: ${s.what.slice(0, 44)}`).join(' | '));
console.log('places per box', perBox, '| 120 biopsies need', vialsFor(120), 'vials and', boxesFor(120), 'box(es); 600 need', vialsFor(600), 'vials and', boxesFor(600), 'boxes');
console.log('fig sizes', fig1.length, fig2.length, fig3.length);
