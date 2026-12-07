// Figures for src/blog/discoveries/hijri-date-verification-civil-and-astronomical-calendars-differ-by-one-day.md,
// made with the maths of the Historic calendar converter (src/lib/sci/calendars.ts).
// Run: node scripts/blog-figures/hijri-date-verification-civil-and-astronomical-calendars-differ-by-one-day.mjs
import fs from 'node:fs';
import { islamicToJdn, jdnToIslamic, julianToJdn, jdnToJulian, weekday, WEEKDAYS, ISLAMIC_MONTHS } from '../../src/lib/sci/calendars.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/hijri-date-verification-civil-and-astronomical-calendars-differ-by-one-day.md', import.meta.url);

// The twelve Hijri / Julian pairs the paper states in its text (Zein and El-Wakil 2021, Religions 12(1) 42, CC BY 4.0).
// `ah` is the Hijri year on the paper's own count (n BH read as the year -n), `m`, `d` the Hijri month and day;
// `jy, jm, jd` and `wd` are the Julian-calendar date and weekday the paper prints beside it.
const PAIRS = [
  { what: 'Hijri epoch, 1 Muharram 1 AH', ah: 1, m: 1, d: 1, jy: 622, jm: 7, jd: 16, wd: 'Friday', said: 'SCC' },
  { what: 'the Hijrah, 12 Rabi I 0 AH', ah: 0, m: 3, d: 12, jy: 621, jm: 10, jd: 5, wd: 'Monday', said: '-' },
  { what: 'Badr, 17 Ramadan 1 AH', ah: 1, m: 9, d: 17, jy: 623, jm: 3, jd: 25, wd: 'Friday', said: '-' },
  { what: 'Khaybar covenant, 3 Ramadan 9 AH', ah: 9, m: 9, d: 3, jy: 630, jm: 12, jd: 14, wd: 'Friday', said: 'SCC' },
  { what: 'Farewell Pilgrimage, 9 Dhu al-Hijjah 10 AH', ah: 10, m: 12, d: 9, jy: 632, jm: 3, jd: 6, wd: 'Friday', said: '-' },
  { what: 'death, option A: 28 Safar 11 AH', ah: 11, m: 2, d: 28, jy: 632, jm: 5, jd: 25, wd: 'Monday', said: '-' },
  { what: 'death, option B: 2 Rabi I 12 AH', ah: 12, m: 3, d: 2, jy: 633, jm: 5, jd: 17, wd: 'Monday', said: '-' },
  { what: 'death, option C: 12 Rabi I 13 AH', ah: 13, m: 3, d: 12, jy: 634, jm: 5, jd: 16, wd: 'Monday', said: '-' },
  { what: 'Hammat Gader inscription, 17 Shaban 42 AH', ah: 42, m: 8, d: 17, jy: 662, jm: 12, jd: 5, wd: 'Monday', said: 'SCC' },
  { what: 'Christians covenant, 29 Rabi II 4 AH', ah: 4, m: 4, d: 29, jy: 625, jm: 10, jd: 7, wd: 'Monday', said: 'SAC' },
  { what: 'first revelation, 17 Ramadan 11 BH', ah: -11, m: 9, d: 17, jy: 611, jm: 8, jd: 2, wd: 'Monday', said: 'SAC' },
  { what: 'birth, 12 Rabi I 51 BH', ah: -51, m: 3, d: 12, jy: 572, jm: 4, jd: 11, wd: 'Monday', said: 'SAC' },
];

const rows = PAIRS.map((p, i) => {
  const civil = islamicToJdn(p.ah, p.m, p.d);      // tabular (civil) Hijri calendar, epoch JDN 1948440
  const paper = julianToJdn(p.jy, p.jm, p.jd);     // the Julian date the paper prints
  const v = jdnToJulian(civil);
  return {
    n: i + 1, what: p.what, said: p.said,
    civilJdn: civil, paperJdn: paper, offset: paper - civil,
    civilJulian: `${v.d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][v.m - 1]} ${v.y}`,
    civilWeekday: WEEKDAYS[weekday(civil)], paperWeekday: p.wd,
    weekdayOk: WEEKDAYS[weekday(paper)] === p.wd,
    backToHijri: (() => { const h = jdnToIslamic(paper); return `${h.d} ${ISLAMIC_MONTHS[h.m - 1]} ${h.y}`; })(),
  };
});

const matchCivil = rows.filter((r) => r.offset === 0);
const matchAstro = rows.filter((r) => r.offset === -1);
const other = rows.filter((r) => r.offset !== 0 && r.offset !== -1);

// Figure 1: the offset of each printed date from the civil (tabular) Hijri calendar.
const fig1 = chart({
  title: 'Each printed date against the tabular (civil) Hijri calendar',
  xLabel: 'The paper’s dates, in the order listed below', yLabel: 'Printed date − civil date (days)',
  series: [
    { name: 'On the civil calendar', kind: 'dots', x: matchCivil.map((r) => r.n), y: matchCivil.map((r) => r.offset), size: 5 },
    { name: 'One day earlier (astronomical)', kind: 'dots', x: matchAstro.map((r) => r.n), y: matchAstro.map((r) => r.offset), size: 5 },
  ],
  xDomain: [0.5, 12.5], yDomain: [-1.6, 0.6], xTicks: rows.map((r) => r.n), yTicks: [-1, 0],
  hlines: [{ y: 0, text: 'civil epoch, 16 July 622' }, { y: -1, text: 'astronomical epoch, 15 July 622' }],
  desc: `Twelve Hijri dates from the paper, each compared with the tabular civil Hijri calendar. ${matchCivil.length} land on it exactly and ${matchAstro.length} land one day earlier, on the astronomical variant. None is out by more than one day.`,
  height: 250,
});

// Figure 2: how far the tabular calendar's mean month drifts from the true synodic month.
const SYNODIC = 29.530588853;                       // mean synodic month, days (astronomical constant)
const YEARS = Array.from({ length: 61 }, (_, i) => 1 + i * 25);
const drift = YEARS.map((y) => (islamicToJdn(y, 1, 1) - islamicToJdn(1, 1, 1)) - 12 * (y - 1) * SYNODIC);
const fig2 = chart({
  title: 'The tabular Hijri calendar against the real new moon',
  xLabel: 'Hijri year (AH)', yLabel: 'Tabular − 12 × synodic months (days)',
  series: [{ name: 'Tabular calendar', kind: 'line', x: YEARS, y: drift.map((v) => +v.toFixed(4)) }],
  xDomain: [1, 1501], hlines: [{ y: 0, text: '' }],
  desc: 'The tabular Hijri calendar keeps pace with the mean lunar month to better than a day for well over a thousand years, so a one-day offset in a published conversion is a choice of epoch, not accumulated drift.',
  height: 250,
});

const meanMonth = (islamicToJdn(361, 1, 1) - islamicToJdn(1, 1, 1)) / (360 * 12);
console.log(JSON.stringify({
  rows, matchCivil: matchCivil.length, matchAstro: matchAstro.length, other: other.length,
  weekdaysOk: rows.filter((r) => r.weekdayOk).length,
  meanTabularMonth: +meanMonth.toFixed(9), synodic: SYNODIC,
  driftPerMonth: +(meanMonth - SYNODIC).toFixed(9),
  yearsForOneDay: Math.round(1 / ((meanMonth - SYNODIC) * 12)),
  driftAt1501: +drift[drift.length - 1].toFixed(3),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'offsets', figure(fig1, `Figure 1. The twelve Hijri dates the paper prints, each turned into a Julian day number by the Historic calendar converter's maths and compared with the Julian date printed beside it. ${matchCivil.length} sit exactly on the tabular civil calendar (offset 0) and ${matchAstro.length} sit one day earlier, on the astronomical variant. Nothing is out by more than a day.`));
  md = inject(md, 'drift', figure(fig2, 'Figure 2. How far the tabular Hijri calendar’s own 1 Muharram runs from twelve mean synodic months per year. It stays inside a day for more than a thousand years, which is why a one-day disagreement between two published conversions is about the epoch, not the arithmetic.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
