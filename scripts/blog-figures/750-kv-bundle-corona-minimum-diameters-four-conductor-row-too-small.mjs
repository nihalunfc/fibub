// Figures for src/blog/discoveries/750-kv-bundle-corona-minimum-diameters-four-conductor-row-too-small.md.
// Maths: src/lib/sci/corona.ts (onset, bundleRadius, airDensity, pressureAtKPa, vsRadius), the library behind
// the Corona onset calculator. Every onset voltage, air density and required diameter below comes from it.
// Run: node scripts/blog-figures/750-kv-bundle-corona-minimum-diameters-four-conductor-row-too-small.mjs
import fs from 'node:fs';
import * as C from '../../src/lib/sci/corona.ts';
import { chart, figure, inject } from './svg.mjs';

const SLUG = '750-kv-bundle-corona-minimum-diameters-four-conductor-row-too-small';
const ART = new URL(`../../src/blog/discoveries/${SLUG}.md`, import.meta.url);

// From the paper: Zhang X., Wang Y., Jia Y. and Jiang Q. (2023), Analysis of 750 kV Conductors in 750 kV
// Substations, E3S Web of Conferences 441: 02002, doi:10.1051/e3sconf/202344102002 (CC BY 4.0).
// Table 1: altitude 2000 m, interphase distance 11 m, intrabundle distance 40 cm, and a minimum conductor
// diameter per bundle size. Tables 2 and 3: corona inception voltages per arrangement, in kV.
const ALT = 2000, S_BUNDLE = 40, D_PHASE = 1100;        // m, cm, cm
const MIN_D = [{ n: 2, d: 60.0 }, { n: 3, d: 41.6 }, { n: 4, d: 24.4 }];   // mm, Table 1
const INCEPTION = [                                     // kV, Tables 2 and 3
  { label: '2× JLHN58K-1600', n: 2, V: 912, table: 'both' },
  { label: '3× LGJK-1250', n: 3, V: 928, table: '2' },
  { label: '3× LGJK-630', n: 3, V: 880, table: '3' },
  { label: '3× NRLH58GJ-1000/125', n: 3, V: 824, table: '2' },
  { label: '3× NRLH58GJ-1000/125', n: 3, V: 928, table: '3' },
  { label: '4× LGJ-800/100', n: 4, V: 1115, table: '2' },
  { label: '4× NRLH58GJ-630/80', n: 4, V: 1031, table: 'both' },
  { label: '4× LGJ-630/80', n: 4, V: 1031, table: '3' },
];
// Our assumptions, stated in the article: the paper gives no air temperature and no surface condition.
const T_AIR = 20, M_ROUGH = 0.93;                       // °C; "smooth, weathered solid conductor"
const P_ALT = C.pressureAtKPa(ALT);

const geom = (n, dMm) => ({ kind: 'line', r: dMm / 20, D: D_PHASE, n, s: S_BUNDLE, phases: 3 });
const run = (n, dMm, m = M_ROUGH, p = P_ALT, opLL = 0) =>
  C.onset({ geom: geom(n, dMm), m, t: T_AIR, p, opV: opLL ? opLL / Math.sqrt(3) : 0, opIsRms: true });
const onsetLL = (n, dMm, m = M_ROUGH, p = P_ALT) => run(n, dMm, m, p).lineToLineRms;
// Bisection: the conductor diameter (mm) whose onset equals a target line-to-line RMS voltage.
const needD = (n, target, m = M_ROUGH, p = P_ALT) => {
  let lo = 0.5, hi = 600;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (onsetLL(n, mid, m, p) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
};
const needM = (n, dMm, target) => { let lo = 0.05, hi = 2; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (onsetLL(n, dMm, mid) < target) lo = mid; else hi = mid; } return (lo + hi) / 2; };

const say = (k, v) => console.log(k.padEnd(56), v);
say('pressure at 2000 m (kPa)', P_ALT.toFixed(3));
say('relative air density delta at 2000 m, 20 C', C.airDensity(T_AIR, P_ALT, C.REFS[0]).toFixed(5));
say('delta at sea level, 20 C', C.airDensity(T_AIR, 101.325, C.REFS[0]).toFixed(5));
for (const { n, d } of MIN_D) {
  const o = run(n, d, M_ROUGH, P_ALT, 750);
  say(`Table 1 row n=${n}, d=${d} mm`, `Req=${o.req.toFixed(3)} cm, E0=${o.E0.toFixed(2)} kV/cm, onset L-L rms=${o.lineToLineRms.toFixed(1)} kV, field at 750 kV=${o.margin.surfaceField.toFixed(2)} kV/cm, margin ${o.margin.percent.toFixed(1)} %`);
}
const CRIT = onsetLL(3, 41.6);        // the criterion the 3-bundle minimum encodes
say('criterion implied by 3 x 41.6 mm (kV L-L rms)', CRIT.toFixed(1));
say('2-conductor diameter needed at that criterion', needD(2, CRIT).toFixed(2) + ' mm (paper 60.0)');
say('3-conductor diameter needed at that criterion', needD(3, CRIT).toFixed(2) + ' mm (paper 41.6)');
say('4-conductor diameter needed at that criterion', needD(4, CRIT).toFixed(2) + ' mm (paper 24.4)');
say('5- and 6-conductor diameters needed', `${needD(5, CRIT).toFixed(2)} / ${needD(6, CRIT).toFixed(2)} mm`);

// The ratio test: parameter-free, because m, delta and the target voltage all cancel to first order.
console.log('\nratio of required diameters, swept over m and target voltage');
const r23 = [], r34 = [];
for (const m of [0.70, 0.75, 0.83, 0.93, 1.0]) for (const V of [700, 800, 900, 1000, 1100]) {
  const a = needD(2, V, m), b = needD(3, V, m), c = needD(4, V, m);
  r23.push(a / b); r34.push(b / c);
}
say('d2/d3 required (min..max)', `${Math.min(...r23).toFixed(4)} .. ${Math.max(...r23).toFixed(4)}  | paper ${(60.0 / 41.6).toFixed(4)}`);
say('d3/d4 required (min..max)', `${Math.min(...r34).toFixed(4)} .. ${Math.max(...r34).toFixed(4)}  | paper ${(41.6 / 24.4).toFixed(4)}`);
say('m recovered from 2 x 60.0 mm and 912 kV', needM(2, 60.0, 912).toFixed(4));
say('m recovered from 3 x 41.6 mm and 928 kV', needM(3, 41.6, 928).toFixed(4));
console.log('\nimplied conductor diameter behind each printed inception voltage (m = 0.93)');
for (const r of INCEPTION) say(`  ${r.label} (Table ${r.table}), ${r.V} kV`, needD(r.n, r.V).toFixed(1) + ' mm');

// --- Figure 1: required diameter against conductors per bundle --------------------------------------
const ns = [1, 2, 3, 4, 5, 6, 7, 8];
const need = ns.map((n) => needD(n, CRIT));
const fig1 = figure(chart({
  title: 'Conductor diameter needed for the same corona onset',
  xLabel: 'Conductors per bundle', yLabel: 'Conductor diameter (mm)',
  xDomain: [0.7, 8.3], yDomain: [0, 120], xTicks: ns,
  series: [
    { name: `Needed for ${CRIT.toFixed(0)} kV onset at 2000 m`, x: ns, y: need },
    { name: 'Printed in the paper’s Table 1', x: MIN_D.map((r) => r.n), y: MIN_D.map((r) => r.d), kind: 'dots', size: 5, colour: 'var(--c-tools)' },
  ],
  desc: 'The conductor diameter needed to keep the same corona onset voltage falls steeply with the number of conductors in the bundle; the paper’s two- and three-conductor figures sit on that curve while its four-conductor figure sits far below it, near the six-conductor point.',
}), 'Figure 1. The diameter one subconductor needs so that a bundle of n of them, 40 cm apart with 11 m between phases at 2000 m, starts to corona at the same voltage. The curve is the Corona onset calculator run backwards; the dots are the paper’s own Table 1. Two of the three land on it. The four-conductor dot lands between the five- and six-conductor points.');

// --- Figure 2: onset voltage against conductor diameter for 2, 3 and 4 conductors -------------------
const dm = [];
for (let d = 10; d <= 70; d += 0.5) dm.push(d);
const fig2 = figure(chart({
  title: 'Corona onset against conductor diameter, by bundle size',
  xLabel: 'Diameter of one subconductor (mm)', yLabel: 'Onset voltage, line to line (kV rms)',
  xDomain: [10, 70], yDomain: [300, 1500],
  series: [
    { name: 'Two conductors', x: dm, y: dm.map((d) => onsetLL(2, d)) },
    { name: 'Three conductors', x: dm, y: dm.map((d) => onsetLL(3, d)), colour: 'var(--c-tools)' },
    { name: 'Four conductors', x: dm, y: dm.map((d) => onsetLL(4, d)), colour: 'var(--ink)', dash: '5 4' },
    { name: 'Table 1 minimum diameters', x: MIN_D.map((r) => r.d), y: MIN_D.map((r) => onsetLL(r.n, r.d)), kind: 'dots', size: 5, colour: 'var(--c-blog)' },
  ],
  hlines: [{ y: 750, text: '750 kV, the nominal system voltage' }],
  desc: 'Onset voltage rises with conductor diameter and with bundle size. The two- and three-conductor minimum diameters from the paper land together near 935 kV, while the four-conductor one lands near 740 kV, below the 750 kV nominal system voltage.',
}), 'Figure 2. Onset voltage from Peek’s law through the bundle equivalent radius, at the paper’s geometry and altitude, with our 20 °C and a smooth-weathered surface factor m = 0.93. The three printed minimum diameters should all give the same onset. Two do; the four-conductor one falls about 200 kV short.');

// --- Figure 3: onset against altitude ---------------------------------------------------------------
const alts = [];
for (let z = 0; z <= 3500; z += 50) alts.push(z);
const curve = (n, d) => alts.map((z) => onsetLL(n, d, M_ROUGH, C.pressureAtKPa(z)));
const crossAlt = (n, d, target) => { let lo = 0, hi = 9000; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (onsetLL(n, d, M_ROUGH, C.pressureAtKPa(mid)) > target) lo = mid; else hi = mid; } return (lo + hi) / 2; };
for (const { n, d } of MIN_D) say(`altitude where n=${n}, d=${d} mm falls to 750 kV`, crossAlt(n, d, 750).toFixed(0) + ' m');
say('altitude where n=4, d=32.5 mm falls to 750 kV', crossAlt(4, 32.5, 750).toFixed(0) + ' m');
const fig3 = figure(chart({
  title: 'What 2000 metres of altitude does to corona onset',
  xLabel: 'Height above sea level (m)', yLabel: 'Onset voltage, line to line (kV rms)',
  xDomain: [0, 3500], yDomain: [550, 1250],
  series: [
    { name: 'Two × 60.0 mm', x: alts, y: curve(2, 60.0) },
    { name: 'Three × 41.6 mm', x: alts, y: curve(3, 41.6), colour: 'var(--c-tools)' },
    { name: 'Four × 24.4 mm', x: alts, y: curve(4, 24.4), colour: 'var(--ink)', dash: '5 4' },
  ],
  hlines: [{ y: 750, text: '750 kV' }],
  vlines: [{ x: ALT, text: 'the paper’s site, 2000 m', left: true }],
  desc: 'Onset voltage falls steadily with height because the air thins. The two- and three-conductor arrangements stay above 750 kV past 3000 metres, while the four-conductor minimum crosses 750 kV below 2000 metres.',
}), 'Figure 3. Onset voltage against height, with the pressure taken from the standard atmosphere inside the Corona onset calculator and the temperature held at 20 °C (our assumption). Thin air lowers the relative air density to 0.798 at 2000 m, and Peek’s onset gradient falls with it; this is the whole reason a high-altitude substation needs fatter conductors.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bundle', fig1);
md = inject(md, 'diameter', fig2);
md = inject(md, 'altitude', fig3);
fs.writeFileSync(ART, md);
console.log('\nwrote 3 figures into', ART.pathname);
for (const [n, f] of [['bundle', fig1], ['diameter', fig2], ['altitude', fig3]]) console.log(' ', n, (Buffer.byteLength(f) / 1024).toFixed(1), 'kB');
