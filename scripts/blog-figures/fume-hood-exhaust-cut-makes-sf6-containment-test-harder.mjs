// Figures for src/blog/discoveries/fume-hood-exhaust-cut-makes-sf6-containment-test-harder.md, made with the maths of
// the Fume hood ventilation tool (src/lib/sci/fumehood.ts) and fibub's formula parser (src/lib/sci/chem.ts).
// Run: node scripts/blog-figures/fume-hood-exhaust-cut-makes-sf6-containment-test-harder.mjs
import fs from 'node:fs';
import { molarVolume, mgToPpm, ppmToMg, steady, hoodFlow, sashTable } from '../../src/lib/sci/fumehood.ts';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/fume-hood-exhaust-cut-makes-sf6-containment-test-harder.md', import.meta.url);

// From the paper: Liebsch and Paschereit (2021), Fluids 6(8): 279, doi:10.3390/fluids6080279 (CC BY 4.0).
// Tracer 10 % SF6 in N2 at 4.5 L/min; pass marks 0.65 ppm mean and 3.25 ppm peak; the sweep ran 440 -> 310 m3/h;
// the lowest flows that contained were 410 (as built), 360 (improved nozzles) and 320 m3/h (fluidic oscillators).
const MIX = 0.10, SUPPLY_LMIN = 4.5, SF6_LMIN = MIX * SUPPLY_LMIN;
const LIMIT_PPM = 0.65, PEAK_PPM = 3.25;
const POINTS = [{ name: 'as built', q: 410 }, { name: 'improved nozzles', q: 360 }, { name: 'fluidic oscillators', q: 320 }];
const JETS = [48, 14.1, 6.8];
const V_FACE = 0.2; // m/s, average in the sash plane
const WIDTH = 1.2; // m, OUR ASSUMPTION for the sash table (the paper gives no hood width)

// Our assumption: laboratory air at 20 C and 101.325 kPa.
const MW = molarMass(parseFormula('SF6'));
const VM = molarVolume(20, 101.325);
const G_MGS = ((SF6_LMIN / VM) * MW * 1000) / 60; // mg/s of SF6

const ductPpm = (q) => mgToPpm(steady(G_MGS, q / 3600, 1), MW, VM);
const ratioPpm = (q) => (SF6_LMIN / ((q * 1000) / 60)) * 1e6; // pure volume ratio, no gas law
const factor = (q) => ductPpm(q) / LIMIT_PPM;

const QS = Array.from({ length: 131 }, (_, i) => 310 + i);
const fig1 = chart({
  title: 'How hard the containment test gets as the flow falls',
  xLabel: 'Exhaust flow (m³/h)', yLabel: 'Containment factor needed',
  series: [{ name: '', noLegend: true, kind: 'line', x: QS, y: QS.map((q) => +factor(q).toFixed(3)) }],
  xDomain: [310, 440], yDomain: [90, 140],
  vlines: POINTS.map((p, i) => ({ x: p.q, text: `${p.q}`, dy: i * 16, left: i > 0 })),
  desc: `The containment factor a hood must reach to keep the breathing zone under 0.65 ppm, against exhaust flow, for a 0.45 L/min SF6 release. It rises from 101 at 410 cubic metres per hour to 130 at 320.`,
  height: 270,
});

const HEIGHTS = Array.from({ length: 61 }, (_, i) => 0.2 + i * 0.015);
const fig2 = chart({
  title: 'Face velocity against sash height, flow held constant',
  xLabel: 'Working sash height (m), hood 1.2 m wide', yLabel: 'Face velocity (m/s)',
  series: POINTS.map((p) => ({ name: `${p.q} m³/h`, kind: 'line', x: HEIGHTS, y: sashTable(WIDTH, HEIGHTS, p.q / 3600, V_FACE).map((r) => +r.vCav.toFixed(4)) })),
  xDomain: [0.2, 1.1], yDomain: [0.05, 0.55],
  hlines: [{ y: 0.3, text: '0.3 m/s' }, { y: 0.5, text: '0.5 m/s' }],
  desc: 'Face velocity against working sash height for a constant-volume hood at 410, 360 and 320 cubic metres per hour, with the usual 0.3 to 0.5 metres per second band marked. At a half-open 0.5 metre sash all three are near 0.15 to 0.19 metres per second.',
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'factor', figure(fig1, `Figure 1. The containment factor a fume hood must reach for a fixed 0.65 ppm breathing-zone pass mark, worked out with the Fume hood ventilation tool's maths from the paper's 0.45 L/min SF₆ release. The three marked flows are the lowest that passed for the hood as built and with the two jet designs. Not the paper's measurements.`));
md = inject(md, 'sash', figure(fig2, `Figure 2. Face velocity at the sash for a constant-volume hood 1.2 m wide (our assumption) at the paper's three operating flows, from the tool's sash table. The dashed lines mark the 0.3 to 0.5 m/s band hoods are usually asked for.`));
fs.writeFileSync(ART, md);

const area = hoodFlow(1, 1, 1) && (POINTS[0].q / 3600) / V_FACE;
console.log('SF6 molar mass', MW, 'molar volume (20 C)', VM.toFixed(4));
console.log('SF6 release', SF6_LMIN, 'L/min =', G_MGS.toFixed(3), 'mg/s');
for (const p of POINTS) console.log(p.q, 'm3/h:', steady(G_MGS, p.q / 3600, 1).toFixed(2), 'mg/m3 =', ductPpm(p.q).toFixed(3), 'ppm (volume ratio', ratioPpm(p.q).toFixed(3), ') factor', factor(p.q).toFixed(1));
console.log('peak/mean limit', PEAK_PPM / LIMIT_PPM, '; limit as % of duct at 410:', ((LIMIT_PPM / ductPpm(410)) * 100).toFixed(2));
console.log('sash area from', V_FACE, 'm/s at 410 m3/h:', area.toFixed(4), 'm2; height on a', WIDTH, 'm hood:', (area / WIDTH).toFixed(4), 'm');
console.log('ppmToMg(65.854) =', ppmToMg(65.854, MW, VM).toFixed(2));
console.log('v at 0.5 m sash:', POINTS.map((p) => +sashTable(WIDTH, [0.5], p.q / 3600, V_FACE)[0].vCav.toFixed(4)));
console.log('v and VAV flow at 0.9 m sash, 410:', sashTable(WIDTH, [0.9], 410 / 3600, V_FACE).map((r) => [+r.vCav.toFixed(4), +(r.qVav * 3600).toFixed(1)]));
console.log('jet air as % of exhaust:', JETS.map((j, i) => +((100 * j) / POINTS[i].q).toFixed(2)));
console.log('oscillator saving with jet air counted:', (100 * (1 - (320 + 6.8) / 410)).toFixed(1), '%');
