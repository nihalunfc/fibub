// Figures for src/blog/discoveries/composite-metal-foam-crash-rails-raise-safe-impact-speed-32-48-percent.md, made with
// the maths of the Collision calculator (src/lib/sci/phcollision.ts), the Equations of motion tool (src/lib/sci/suvat.ts)
// and the Unit converter (src/lib/sci/eng-units.ts).
// Run: node scripts/blog-figures/composite-metal-foam-crash-rails-raise-safe-impact-speed-32-48-percent.mjs
import fs from 'node:fs';
import { collide1D } from '../../src/lib/sci/phcollision.ts';
import { solve } from '../../src/lib/sci/suvat.ts';
import { convert } from '../../src/lib/sci/eng-units.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/composite-metal-foam-crash-rails-raise-safe-impact-speed-32-48-percent.md', import.meta.url);

// From the paper (Kaushik and Rabiei 2026, J. Compos. Sci. 10, 474, doi:10.3390/jcs10090474, CC BY 4.0):
// abstract: the CMF-core rail raises the impact speed at which the critical accident severity and HIC are exceeded by
// 33.73 % and 39.50 % against a double-octagon aluminium rail, and 31.93 % and 48.24 % against a rectangular steel rail;
// figure captions: impact speeds 15.56, 17.40, 24.59 and 29.06 m/s; the critical limit is 1000 for both measures.
const SPEEDS = [15.56, 17.40, 24.59, 29.06];
const GAINS = [{ k: 'Severity vs aluminium', p: 33.73 }, { k: 'HIC vs aluminium', p: 39.50 }, { k: 'Severity vs steel', p: 31.93 }, { k: 'HIC vs steel', p: 48.24 }];
// Our assumptions, not the paper's: a 1,500 kg car hitting a rigid wall (modelled as a 1e12 kg body at rest, e = 0)
// and a steady 20 g or 30 g deceleration while the front crushes.
const M = 1500, WALL = 1e12, G0 = 9.80665;
const kJ = (v) => collide1D(M, v, WALL, 0, 0).lost / 1000;
const kmh = (v) => convert(`${v} m/s to km/h`).value;
const crush = (v, g) => { const s = solve({ u: v, v: 0, a: -g * G0 }); return s.ok ? s.sols[0] : null; };
const res = {
  kmh: SPEEDS.map((v) => kmh(v).toFixed(1)), kJ: SPEEDS.map((v) => kJ(v).toFixed(1)),
  energyRatio: GAINS.map((g) => ({ ...g, speedX: (1 + g.p / 100).toFixed(4), energyX: ((1 + g.p / 100) ** 2).toFixed(3), kJat5556: (kJ(15.56) * (1 + g.p / 100) ** 2).toFixed(0), kmhAt5556: kmh(15.56 * (1 + g.p / 100)).toFixed(1) })),
  crush20: SPEEDS.map((v) => crush(v, 20).s.toFixed(3)), t20ms: SPEEDS.map((v) => (crush(v, 20).t * 1000).toFixed(1)),
  crush30: SPEEDS.map((v) => crush(v, 30).s.toFixed(3)),
  steady06: (() => { const s = solve({ u: 15.56, v: 0, s: 0.6 }); return s.ok ? { a: s.sols[0].a.toFixed(1), g: (-s.sols[0].a / G0).toFixed(2), tms: (s.sols[0].t * 1000).toFixed(1) } : null; })(),
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: energy a 1,500 kg car brings into a rigid wall, from the Collision calculator, with the paper's test speeds.
const vs = Array.from({ length: 71 }, (_, i) => i * 0.5);
const fig1 = chart({
  title: 'Crash energy grows with the square of speed', xLabel: 'Impact speed (m/s)', yLabel: 'Energy to absorb (kJ)',
  series: [
    { name: '1,500 kg car', kind: 'line', x: vs, y: vs.map(kJ), noLegend: true },
    { name: 'test speeds', kind: 'dots', size: 5, x: SPEEDS, y: SPEEDS.map(kJ), colour: 'var(--c-tools)', noLegend: true },
  ],
  xDomain: [0, 35], yDomain: [0, 800], yTicks: [0, 200, 400, 600, 800],
  vlines: [{ x: 15.56, text: `15.56 m/s = ${kmh(15.56).toFixed(0)} km/h`, left: true, dy: 30 }, { x: 29.06, text: `29.06 m/s: ${kJ(29.06).toFixed(0)} kJ`, left: true, dy: 60 }],
  desc: `Kinetic energy of a 1,500 kilogram car against impact speed. At the paper's four test speeds, 15.56, 17.40, 24.59 and 29.06 metres a second, it is ${res.kJ.join(', ')} kilojoules.`,
  height: 270,
});
// Figure 2: crush length needed for a steady 20 g or 30 g stop, from the Equations of motion tool.
const fig2 = chart({
  title: 'A steady stop needs crush length that grows as speed squared', xLabel: 'Impact speed (m/s)', yLabel: 'Crush length (m)',
  series: [
    { name: 'steady 20 g', kind: 'line', x: vs.slice(1), y: vs.slice(1).map((v) => crush(v, 20).s) },
    { name: 'steady 30 g', kind: 'line', x: vs.slice(1), y: vs.slice(1).map((v) => crush(v, 30).s), colour: 'var(--muted)' },
    { name: 'test speeds', kind: 'dots', size: 5, x: SPEEDS, y: SPEEDS.map((v) => crush(v, 20).s), colour: 'var(--c-tools)', noLegend: true },
  ],
  xDomain: [0, 35], yDomain: [0, 3], yTicks: [0, 1, 2, 3],
  desc: `Distance over which a car must crush to stop at a steady 20 g or 30 g deceleration. At 20 g it is ${res.crush20.join(', ')} metres for the paper's four test speeds.`,
  height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'energy', figure(fig1, `Figure 1. Kinetic energy lost when a 1,500 kg car (our assumption) sticks to a rigid wall, from the Collision calculator with e = 0, and the paper's four test speeds as dots.`));
  md = inject(md, 'crush', figure(fig2, `Figure 2. From the Equations of motion tool (v² = u² + 2as with v = 0): the crush length for a steady 20 g or 30 g stop. A plateau like the one the foam rail gives is the lowest peak deceleration possible for a given crush length; the 20 g and 30 g levels are our illustration, not the paper's results.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
