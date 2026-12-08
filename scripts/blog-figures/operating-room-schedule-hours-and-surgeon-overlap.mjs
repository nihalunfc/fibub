// Figures for src/blog/discoveries/operating-room-schedule-hours-and-surgeon-overlap.md, made with the maths of the
// Equipment booking planner (src/lib/sci/booking.ts: occurrences, clashes, hoursBy, problems).
// Run: node scripts/blog-figures/operating-room-schedule-hours-and-surgeon-overlap.mjs
import fs from 'node:fs';
import { occurrences, clashes, hoursBy, problems } from '../../src/lib/sci/booking.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/operating-room-schedule-hours-and-surgeon-overlap.md', import.meta.url);

// Sitanggang, Rosyidi and Laksono (2023), E3S Web of Conf. 465: 02019, CC BY 4.0.
// Table 4: which room and which time block each case was given, and the surgeon assigned to it.
// Hours come from Table 2 and match Table 4 case for case.
const SCHED = [
  [1, 'OR1', 'P9', 'S1', 4], [1, 'OR2', 'P13', 'S3', 5], [1, 'OR3', 'P3', 'S6', 4],
  [2, 'OR1', 'P14', 'S4', 4], [2, 'OR2', 'P4', 'S6', 3], [2, 'OR3', 'P1', 'S2', 3],
  [3, 'OR1', 'P6', 'S2', 2], [3, 'OR2', 'P10', 'S5', 3], [3, 'OR3', 'P2', 'S1', 2],
  [4, 'OR1', 'P5', 'S2', 2], [4, 'OR2', 'P7', 'S2', 3], [4, 'OR3', 'P12', 'S1', 1],
  [5, 'OR1', 'P15', 'S3', 2], [5, 'OR2', 'P11', 'S5', 2], [5, 'OR3', 'P8', 'S4', 1],
];
// Table 2: the duration of every case, in hours.
const DUR = { P1: 3, P2: 2, P3: 4, P4: 3, P5: 2, P6: 2, P7: 3, P8: 1, P9: 4, P10: 3, P11: 2, P12: 1, P13: 5, P14: 4, P15: 2 };
const ROOMS = ['OR1', 'OR2', 'OR3'], SURGEONS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
const DAY_HOURS = 5; // "The standard working hours are 5 hours with 5 slot or time block."

// A booking in the planner's own shape. Times are wall clock; hour 0 is the start of the working day.
const BASE = Date.UTC(2023, 0, 2, 8, 0) / 6e4;
const at = (h) => new Date((BASE + h * 60) * 6e4).toISOString().slice(0, 16);
const mk = (id, inst, title, s, e) => ({ id, instrument: inst, title, start: at(s), end: at(e), repeat: 'none', count: 1, until: '', skip: [], notes: '' });

// Reading A, the paper's own words: five one-hour slots, so block t begins t-1 hours into the day.
const A = SCHED.map((r, i) => mk('a' + i, r[1], `${r[2]} (${r[3]})`, r[0] - 1, r[0] - 1 + r[4]));
// Reading B: the blocks run back to back in each room, each as long as its case needs.
const cur = {};
const B = SCHED.map((r, i) => { const s = cur[r[1]] ?? 0; cur[r[1]] = s + r[4]; return mk('b' + i, r[1], `${r[2]} (${r[3]})`, s, s + r[4]); });

const view = (list) => { const occ = occurrences(list); return { occ, cl: clashes(occ), hours: Object.fromEntries(hoursBy(occ)), bad: list.flatMap(problems) }; };
const VA = view(A), VB = view(B);
const surgeonView = (list, s) => view(SCHED.filter((r) => r[3] === s).map((r) => list.find((b) => b.title.startsWith(r[2] + ' '))));

const hrsAfterStart = (o) => (o.start - BASE) / 60;
const finish = (v) => Math.max(...v.occ.map((o) => (o.end - BASE) / 60));

// ---- Figure 1: hours booked in each room as the day goes on (reading B) ----
const grid = Array.from({ length: 65 }, (_, i) => i / 4); // quarter hours, 0 to 16
const booked = (v, room) => grid.map((t) => v.occ.filter((o) => o.instrument === room).reduce((a, o) => a + Math.max(0, Math.min(t, (o.end - BASE) / 60) - hrsAfterStart(o)), 0));
const fig1 = chart({
  title: 'Hours of surgery booked in each room, hour by hour',
  xLabel: 'Hours after the start of the working day', yLabel: 'Hours of surgery booked',
  desc: 'With the five blocks run back to back, the three operating rooms accumulate 14, 16 and 11 hours of surgery. The stated working day is 5 hours, marked by the dashed line.',
  xDomain: [0, 16], yDomain: [0, 17],
  series: ROOMS.map((room, i) => ({ name: room, x: grid, y: booked(VB, room), kind: 'line', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  vlines: [{ x: DAY_HOURS, text: 'end of the 5-hour day' }],
});

// ---- Figure 2: how many cases are running at once in each room, under the paper's own one-hour slots ----
const fine = Array.from({ length: 29 }, (_, i) => i / 4); // 0 to 7 hours
const concurrent = (v, room) => fine.map((t) => v.occ.filter((o) => o.instrument === room && hrsAfterStart(o) <= t && (o.end - BASE) / 60 > t).length);
const fig2 = chart({
  title: 'Cases running at once in one room, with one-hour blocks',
  xLabel: 'Hours after the start of the working day', yLabel: 'Cases running at once in that room',
  desc: 'If the five time blocks are the one hour each the paper implies, every room has up to three cases running at the same time, which is 23 double-bookings in all.',
  xDomain: [0, 7], yDomain: [0, 3.6], yTicks: [0, 1, 2, 3],
  series: ROOMS.map((room, i) => ({ name: room, x: fine, y: concurrent(VA, room), kind: 'step', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  hlines: [{ y: 1, text: 'one room, one case' }],
});

// ---- Figure 3: load per surgeon ----
const cases = SURGEONS.map((s) => SCHED.filter((r) => r[3] === s).length);
const surgHours = SURGEONS.map((s) => SCHED.filter((r) => r[3] === s).reduce((a, r) => a + r[4], 0));
const fig3 = chart({
  title: 'Cases and hours given to each surgeon',
  xLabel: 'Surgeon', yLabel: 'Cases (large dots) and hours (small dots)',
  desc: 'Surgeon 2 is given four cases and ten hours. The paper states that a surgeon may handle at most three, marked by the dashed line.',
  xDomain: [0.5, 6.5], yDomain: [0, 11],
  xTicks: SURGEONS.map((_, i) => i + 1), xFmt: (t) => SURGEONS[t - 1] ?? '',
  series: [
    { name: 'Cases', x: SURGEONS.map((_, i) => i + 1), y: cases, kind: 'dots', size: 6 },
    { name: 'Hours', x: SURGEONS.map((_, i) => i + 1), y: surgHours, kind: 'dots', size: 3 },
  ],
  hlines: [{ y: 3, text: 'the paper’s limit: three cases' }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rooms', figure(fig1, 'Figure 1. Surgery hours accumulating in each operating room when the five blocks are run back to back, computed from the planner’s own occurrence list. The rooms reach 14, 16 and 11 hours against a stated 5-hour working day.'));
md = inject(md, 'conc', figure(fig2, 'Figure 2. Cases running at the same time in each room if a time block really is one hour, as the paper’s own "5 hours with 5 slot" sentence implies. The planner reports 23 room double-bookings in this reading.'));
md = inject(md, 'surgeons', figure(fig3, 'Figure 3. Cases and hours per surgeon from the published assignment. Surgeon 2 has four cases; the paper’s own constraint allows three.'));
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article ----
console.log('durations in Table 2 match Table 4 case for case:', SCHED.every((r) => DUR[r[2]] === r[4]));
console.log('total surgery hours', Object.values(DUR).reduce((a, b) => a + b, 0), 'capacity', ROOMS.length * DAY_HOURS, 'ratio', (41 / 15).toFixed(2));
console.log('reading A: valid bookings', VA.bad.length === 0, 'room clashes', VA.cl.filter((c) => c.kind === 'instrument').length, 'hours', JSON.stringify(VA.hours), 'last finish h', finish(VA));
console.log('reading B: valid bookings', VB.bad.length === 0, 'room clashes', VB.cl.filter((c) => c.kind === 'instrument').length, 'hours', JSON.stringify(VB.hours), 'last finish h', finish(VB));
for (const s of SURGEONS) {
  const a = surgeonView(A, s), b = surgeonView(B, s);
  console.log(`${s}: ${SCHED.filter((r) => r[3] === s).length} cases, ${SCHED.filter((r) => r[3] === s).reduce((x, r) => x + r[4], 0)} h; overlaps A ${a.cl.length}, B ${b.cl.length}`, b.cl.map((c) => `${c.a.title}&${c.b.title} ${(c.to - c.from) / 60}h`).join(' '));
}
const OT = { P1: 3.6, P2: 2.4, P3: 3.6, P4: 2.4, P5: 1.7, P6: 2.4, P7: 1.7, P8: 0.8, P9: 2, P10: 1.7, P11: 0.8, P12: 2.4, P13: 3.2, P14: 1.7, P15: 0.8 };
const CAN = { P1: 1, P2: 1.3, P3: 2, P4: 2, P5: 1, P6: 1.5, P7: 1.3, P8: 1.5, P9: 1.3, P10: 1.8, P11: 1, P12: 1.3, P13: 2, P14: 2, P15: 1.5 };
const s2 = (o) => +Object.values(o).reduce((a, b) => a + b, 0).toFixed(2);
let subsets = 0; const v = Object.values(OT);
for (let m = 0; m < 1 << 15; m++) { let t = 0; for (let i = 0; i < 15; i++) if ((m >> i) & 1) t += v[i]; if (Math.abs(t - 16) < 0.005) subsets++; }
console.log('overtime column total', s2(OT), 'cancellation column total', s2(CAN), 'subsets of the overtime column summing to 16.0:', subsets);
