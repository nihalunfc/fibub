// Figures and every number for src/blog/discoveries/malaria-ev-protocol-named-waits-and-rotor-radii.md
// Made with the maths of the Protocol timer (src/lib/sci/protocol.ts: parseDuration, parseSteps, total, words,
// clock, start, advance, view) and the Centrifuge calculator (src/lib/sci/centrifuge.ts: rcf, rpmFor, RCF_CONST).
// Run: node scripts/blog-figures/malaria-ev-protocol-named-waits-and-rotor-radii.mjs
import fs from 'node:fs';
import * as P from '../../src/lib/sci/protocol.ts';
import { rcf, rpmFor, RCF_CONST, hms } from '../../src/lib/sci/centrifuge.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/malaria-ev-protocol-named-waits-and-rotor-radii.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs. Every value below is printed in the procedure of
// Opadokun T, Rohrbach P (2024), Methods and Protocols 7(6): 92, doi:10.3390/mps7060092 (CC BY 4.0):
// the "Time to Complete" line at the head of each numbered section, and the waits named inside it.
// Ranges are written as [low, high] minutes. Only waits the paper puts a number on are listed, so each
// section's sum is a floor on its bench time, never an estimate of it.
// ---------------------------------------------------------------------------
const SECTIONS = [
  { id: '3.1.1', name: 'Fresh red blood cells', stated: [60, 60], waits: [['Wash spin, 10 min', [10, 10]], ['Wash spin, 10 min', [10, 10]], ['Wash spin, 10 min', [10, 10]]] },
  { id: '3.1.2', name: 'Thawing frozen parasites', stated: [60, 60], waits: [['Rest after thawing, 5 min', [5, 5]], ['Wash spin, 5 min', [5, 5]], ['Wash spin, 5 min', [5, 5]]] },
  { id: '3.1.3', name: 'Culture check and medium change', stated: [30, 30], waits: [['Wash spin, 5 min', [5, 5]], ['Methanol fixing, 3 to 5 s', [0.05, 0.0833]], ['Giemsa staining, 8 to 10 min', [8, 10]]] },
  { id: '3.1.4', name: 'Sorbitol synchronisation', stated: [40, 40], waits: [['Pre-spin, 5 min', [5, 5]], ['Vortex, 30 s', [0.5, 0.5]], ['Sorbitol lysis, 10 min', [10, 10]], ['Vortex, 10 s', [0.1667, 0.1667]], ['Wash spin, 5 min', [5, 5]]] },
  { id: '3.1.5', name: 'Percoll synchronisation', stated: [90, 90], waits: [['Pre-spin, 5 min', [5, 5]], ['Percoll gradient, 15 min', [15, 15]], ['Wash spin, 5 min', [5, 5]]] },
  { id: '3.2', name: 'Harvesting conditioned medium', stated: [120, 120], waits: [['Harvest spin, 5 min', [5, 5]], ['Hold at 4 C, 30 min', [30, 30]], ['Clear dead cells, 15 min', [15, 15]], ['Clear debris, 20 min', [20, 20]]] },
  { id: '3.3.1', name: 'EV pellet 1', stated: [300, 360], waits: [['Pellet 1 spin, 1 h', [60, 60]], ['Pellet 1 wash, 1 h', [60, 60]], ['Pellet 1 concentration, 1 h', [60, 60]]] },
  { id: '3.3.2', name: 'EV pellet 2', stated: [420, 540], waits: [['Vivacell concentration, 30 to 40 min', [30, 40]], ['Pellet 2 spin, 2 h', [120, 120]], ['Pellet 2 wash, 1.5 h', [90, 90]], ['Pellet 2 concentration, 1 h', [60, 60]]] },
  { id: '3.4.1', name: 'Parasite controls by saponin lysis', stated: [60, 60], waits: [['Wash spin, 3 min', [3, 3]], ['Saponin on ice, 3 to 5 min', [3, 5]], ['Parasite wash spin, 3 min', [3, 3]]] },
  { id: '3.4.2', name: 'Red cell ghosts and cytosol', stated: [120, 120], waits: [['Red cell wash, 10 min', [10, 10]], ['Ghost membrane spin, 15 min', [15, 15]], ['Cytosol spin, 15 min', [15, 15]]] },
  { id: '3.4.3', name: 'EV and cell lysates', stated: [60, 60], waits: [['Lysis on ice, 15 to 20 min', [15, 20]], ['Clearing spin, 15 min', [15, 15]]] },
  { id: '3.4.4', name: 'Gel electrophoresis', stated: [90, 150], waits: [['Heat denaturation, 5 min', [5, 5]], ['Gel run, 20 to 40 min', [20, 40]]] },
];
// Printed "x g (rpm)" pairs, with the rotor the paper names for each.
const SPINS = [
  { label: 'JA-25.50, pellet 1', g: 10000, rpm: 9000, rotor: 'JA-25.50 fixed angle' },
  { label: 'TLA100.3, pellet 1 concentration', g: 10000, rpm: 14000, rotor: 'TLA100.3 fixed angle' },
  { label: 'SW-28, pellet 2', g: 100000, rpm: 24000, rotor: 'SW-28 swinging bucket' },
  { label: 'TLA100.3, pellet 2 concentration', g: 100000, rpm: 45000, rotor: 'TLA100.3 fixed angle' },
  { label: 'Figure 5 caption against section 3.2', g: 300, rpm: 2000, rotor: 'not named in that step' },
];

const sum = (a) => a.reduce((x, y) => x + y, 0);
const r3 = (x) => Math.round(x * 1000) / 1000;
const hhmm = (min) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')} min`;

// ---------------------------------------------------------------------------
// 1. The paper's own phrasing through the timer's duration reader.
// ---------------------------------------------------------------------------
const PHRASES = ['5 min', '10 min', '1 h', '1.5 h', '2 h', '15 min', '30 s', '20 min', '30-40 min', '3-5 min', '1.5-2.5 h', '8-10 min', '20-40 min', '24-48 h', 'overnight', '~1 h 30 min'];
const read = PHRASES.map((p) => [p, P.parseDuration(p)]);
const readable = read.filter(([, s]) => Number.isFinite(s));
const unreadable = read.filter(([, s]) => !Number.isFinite(s));

// The seven sections whose named waits are a single number each, as one protocol in the tool's own text format.
const single = SECTIONS.filter((s) => s.waits.every((w) => w[1][0] === w[1][1]));
const stepText = single.flatMap((s) => s.waits.map(([n, [lo]]) => `${s.id} ${n.split(',')[0]}, ${lo >= 1 ? `${lo} min` : `${Math.round(lo * 60)} s`}`)).join('\n');
const parsedSteps = P.parseSteps(stepText);
const parsedTotal = P.total(parsedSteps.steps);

// A protocol the paper's text cannot give a timer, because the duration is a range.
const rangeText = SECTIONS.flatMap((s) => s.waits.filter((w) => w[1][0] !== w[1][1]).map(([n]) => `${s.id} ${n.split(',')[0]}, ${n.split(', ')[1]}`)).join('\n');
const rangeParsed = P.parseSteps(rangeText);

// ---------------------------------------------------------------------------
// 2. Named waits against the stated "Time to Complete" of each section.
// ---------------------------------------------------------------------------
const rows = SECTIONS.map((s) => {
  const lo = sum(s.waits.map((w) => w[1][0])), hi = sum(s.waits.map((w) => w[1][1]));
  return { ...s, waitLo: lo, waitHi: hi, slackLo: s.stated[0] - hi, slackHi: s.stated[1] - lo, shareLo: (100 * lo) / s.stated[1], shareHi: (100 * hi) / s.stated[0] };
});
const broken = rows.filter((r) => r.waitLo > r.stated[1]);
const statedLo = sum(rows.map((r) => r.stated[0])), statedHi = sum(rows.map((r) => r.stated[1]));
const waitLo = sum(rows.map((r) => r.waitLo)), waitHi = sum(rows.map((r) => r.waitHi));
const cum = rows.map(((a) => (r) => (a += r.stated[1]))(0));
const cumLo = rows.map(((a) => (r) => (a += r.stated[0]))(0));

// ---------------------------------------------------------------------------
// 3. The long day: pellet 1 then pellet 2, run on the timer from 09:00.
// ---------------------------------------------------------------------------
const day = [...SECTIONS.find((s) => s.id === '3.3.1').waits, ...SECTIONS.find((s) => s.id === '3.3.2').waits]
  .map(([n, [lo]]) => ({ name: n.split(',')[0], sec: lo * 60 }));
const t0 = Date.UTC(2026, 11, 8, 9, 0, 0);
let run = P.start({ name: 'Pellet 1 and pellet 2', steps: day, auto: true }, t0, 'ev');
const dayTotal = P.total(day);
const v0 = P.view(run, t0);
const finish = new Date(v0.finishAt);
const alarms = P.advance(run, t0 + 24 * 3600e3).events.map((e) => [new Date(e.at).toISOString().slice(11, 16), e.name]);

// ---------------------------------------------------------------------------
// 4. What radius each printed speed-and-force pair implies.
// ---------------------------------------------------------------------------
const radii = SPINS.map((s) => ({ ...s, rCm: s.g / rcf(s.rpm, 1), rMm: (10 * s.g) / rcf(s.rpm, 1) }));
const tla = radii.filter((r) => r.rotor.startsWith('TLA'));
const tlaSpread = (100 * Math.abs(tla[0].rCm - tla[1].rCm)) / ((tla[0].rCm + tla[1].rCm) / 2);
const smallest = Math.min(...radii.slice(0, 4).map((r) => r.rCm));
const rpm300 = radii.slice(0, 4).map((r) => ({ label: r.label, rpm: rpmFor(300, r.rCm) }));
const g2000 = radii.slice(0, 4).map((r) => ({ label: r.label, g: rcf(2000, r.rCm) }));

// ---------------------------------------------------------------------------
// Figure 1: stated section time against the named waits inside it.
// ---------------------------------------------------------------------------
const xs = rows.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Each section: the time stated, and the waits named inside it',
  xLabel: 'section, in the order the protocol runs (1 = 3.1.1, 12 = 3.4.4)',
  yLabel: 'minutes',
  width: 560, height: 300,
  xDomain: [0.5, 12.5], yDomain: [0, 580],
  series: [
    { name: 'stated "Time to Complete" (high end)', x: xs, y: rows.map((r) => r.stated[1]), kind: 'dots', size: 4.2, colour: 'var(--c-blog)' },
    { name: 'stated (low end)', x: xs, y: rows.map((r) => r.stated[0]), kind: 'dots', size: 2.2, colour: 'var(--c-blog)' },
    { name: 'named waits added up (low end)', x: xs, y: rows.map((r) => r.waitLo), kind: 'dots', size: 4.2, colour: 'var(--ink)' },
  ],
  desc: 'In all twelve sections the waits the paper names add up to less than the time the paper allows for the section.',
});

// ---------------------------------------------------------------------------
// Figure 2: bench time accumulating through the protocol.
// ---------------------------------------------------------------------------
const fig2 = chart({
  title: 'Bench time adding up across the protocol',
  xLabel: 'section, in the order the protocol runs',
  yLabel: 'hours at the bench, running total',
  width: 560, height: 280,
  xDomain: [1, 12], yDomain: [0, 29],
  series: [
    { name: 'slowest stated run', x: xs, y: cum.map((m) => m / 60), kind: 'step', colour: 'var(--c-blog)' },
    { name: 'fastest stated run', x: xs, y: cumLo.map((m) => m / 60), kind: 'step', colour: 'var(--ink)' },
    { name: 'named waits only', x: xs, y: rows.map(((a) => (r) => (a += r.waitLo) / 60)(0)), kind: 'step', colour: 'var(--muted)', dash: '4 3' },
  ],
  hlines: [{ y: 24, text: 'one day of wall-clock time' }],
  desc: 'The twelve sections add up to between 24 and 28 hours at the bench, of which about half is named waiting.',
});

// ---------------------------------------------------------------------------
// Figure 3: the radius each printed speed-and-force pair implies.
// ---------------------------------------------------------------------------
const fig3 = chart({
  title: 'Rotor radius implied by each printed speed and force',
  xLabel: 'speed (rpm)',
  yLabel: 'radius the pair implies (mm)',
  width: 560, height: 290,
  xDomain: [0, 48000], yDomain: [0, 180],
  series: [
    { name: 'spins with a named rotor', x: radii.slice(0, 4).map((r) => r.rpm), y: radii.slice(0, 4).map((r) => r.rMm), kind: 'dots', size: 4.4, colour: 'var(--ink)' },
    { name: '300 x g at 2000 rpm', x: [2000], y: [radii[4].rMm], kind: 'dots', size: 4.4, colour: 'var(--c-blog)' },
  ],
  hlines: [{ y: radii[4].rMm, text: `${Math.round(radii[4].rMm)} mm` }],
  desc: 'The four spins with a named rotor imply radii of 44 to 155 mm, and the rotor named twice gives the same answer twice; the 300 x g at 2000 rpm pair implies 67 mm.',
});

// ---------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sections', figure(fig1, 'Figure 1. For each of the twelve numbered sections, the time the paper allows (amber, the two ends of its range) and the sum of the waits it names inside that section (black). Every black point sits below its amber point, so the published section times are consistent with their own contents.'));
md = inject(md, 'cumulative', figure(fig2, `Figure 2. The stated section times added up in running order. The whole procedure is ${hhmm(statedLo)} to ${hhmm(statedHi)} at the bench, spread over the days the culture needs; the dashed line is the part the paper gives a timer-ready number for.`));
md = inject(md, 'radii', figure(fig3, `Figure 3. The radius each printed pair of speed and force implies, from the Centrifuge calculator's own formula. The two TLA100.3 rows agree to ${r3(tlaSpread)} %. The 300 x g written in the Figure 5 caption beside the 2000 rpm of section 3.2 implies ${Math.round(radii[4].rMm)} mm, which is not the radius of any rotor the paper gives numbers for.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('parseDuration readable', readable.length, 'of', PHRASES.length);
console.table(read.map(([p, s]) => ({ phrase: p, seconds: s, words: Number.isFinite(s) ? P.words(s) : 'not read' })));
console.log('unreadable phrases', unreadable.map(([p]) => p).join(' | '));
console.log('single-valued sections', single.length, 'steps parsed', parsedSteps.steps.length, 'errors', parsedSteps.errors.length, 'total', parsedTotal, 's =', P.words(parsedTotal));
console.log('range steps written out:', rangeParsed.steps.length, 'parsed,', rangeParsed.errors.length, 'rejected');
console.log('first rejection:', rangeParsed.errors[0]);
console.table(rows.map((r) => ({ section: r.id, stated: `${r.stated[0]}-${r.stated[1]}`, named: `${r3(r.waitLo)}-${r3(r.waitHi)}`, slack: `${r3(r.slackLo)}-${r3(r.slackHi)}`, share: `${Math.round(r.shareLo)}-${Math.round(r.shareHi)} %` })));
console.log('sections where the named waits exceed the stated time:', broken.length);
console.log('stated total', statedLo, 'to', statedHi, 'min =', hhmm(statedLo), 'to', hhmm(statedHi));
console.log('named waits total', r3(waitLo), 'to', r3(waitHi), 'min =', hhmm(waitLo), 'to', hhmm(waitHi), '=', Math.round((100 * waitLo) / statedHi), 'to', Math.round((100 * waitHi) / statedLo), '% of the stated time');
console.log('longest two sections', rows.filter((r) => r.stated[1] >= 300).map((r) => `${r.id} ${r.stated.join('-')} min`).join(', '));
console.log('the long day: steps', day.length, 'total', P.words(dayTotal), 'start 09:00 UTC, finish', finish.toISOString().slice(11, 16));
console.log('view at the start: step 1 left', P.clock(v0.left), 'whole run left', P.clock(v0.runLeft));
console.log('alarms', alarms.map((a) => a.join(' ')).join(' | '));
console.log('clock(): two hours into the long day, time left is', P.clock(dayTotal - 7200));
console.table(radii.map((r) => ({ spin: r.label, rpm: r.rpm, g: r.g, radius_mm: r3(r.rMm) })));
console.log('RCF constant (x g per cm per rpm squared)', RCF_CONST.toExponential(4), '| 1.118e-5 textbook form', (RCF_CONST * 1e5).toFixed(4), 'e-5');
console.log('TLA100.3 printed twice: radii', r3(tla[0].rCm), r3(tla[1].rCm), 'cm, spread', r3(tlaSpread), '%');
console.log('smallest named-rotor radius', r3(smallest), 'cm');
console.table(rpm300.map((r, i) => ({ rotor: r.label, rpm_for_300g: Math.round(r.rpm), g_at_2000rpm: Math.round(g2000[i].g) })));
console.log('hms sanity', hms(1), hms(0.5), hms(2.5));
console.log('fig sizes', fig1.length, fig2.length, fig3.length);
