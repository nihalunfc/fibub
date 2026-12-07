// Figures for src/blog/discoveries/jump-height-impulse-momentum-concentric-force-time-squat-countermovement-drop-jump-check.md.
// Maths: src/lib/sci/jump.ts (the Jump height tool: heightFromFlight h = g t^2/8, takeoffVelocity v = g t/2).
// Inputs from Kyne H and Cronin JB (2025), Sports 13(11):379, doi:10.3390/sports13110379 (CC BY 4.0 per Crossref, see article):
// 23 male athletes; jump height SJ 34.6, CMJ 37.8, DJ 31.9 cm; concentric duration 409, 273, 125 ms;
// relative concentric mean force 16.2, 19.8, 30.1 N/kg. Impulse-momentum link is our recomputation: v = (rCMF - g) x ConT.
// Run: node scripts/blog-figures/jump-height-impulse-momentum-concentric-force-time-squat-countermovement-drop-jump-check.mjs
import fs from 'node:fs';
import * as J from '../../src/lib/sci/jump.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/jump-height-impulse-momentum-concentric-force-time-squat-countermovement-drop-jump-check.md', import.meta.url);
const g = J.G;
const jumps = [['SJ', 34.6, 409, 16.2], ['CMJ', 37.8, 273, 19.8], ['DJ', 31.9, 125, 30.1]];
// Impulse-momentum: net force (rCMF - g) per kg acting for ConT gives take-off velocity; the tool turns velocity into flight time and height.
const rows = jumps.map(([n, h, t, f]) => {
  const v = (f - g) * (t / 1000), flight = (2 * v) / g, hCalc = J.heightFromFlight(flight) * 100;
  const vH = Math.sqrt(2 * g * h / 100), flightH = (2 * vH) / g;
  return { n, paper: h, v, flight, hCalc, ratio: hCalc / h, vH, flightH, fImplied: g + vH / (t / 1000), vTool: J.takeoffVelocity(flight) };
});

const ts = Array.from({ length: 36 }, (_, i) => 100 + i * 10);
const hOf = (f, t) => J.heightFromFlight((2 * (f - g) * (t / 1000)) / g) * 100;
const fig1 = chart({
  title: 'Jump height from concentric force and time',
  xLabel: 'Concentric duration (ms)', yLabel: 'Jump height (cm)',
  series: [16.2, 19.8, 30.1].map((f) => { const tt = ts.filter((t) => hOf(f, t) <= 80); return { name: `${f} N/kg`, kind: 'line', x: tt, y: tt.map((t) => +hOf(f, t).toFixed(2)) }; }).concat([
    { name: '', noLegend: true, kind: 'dots', x: jumps.map((j) => j[2]), y: jumps.map((j) => j[1]), size: 5, colour: 'var(--ink)', label: { text: 'paper: SJ', at: [409, 34.6], dx: 8, dy: -8 } },
  ]),
  xDomain: [100, 450], yDomain: [0, 80],
  desc: 'Jump height predicted by impulse and momentum, from a relative mean force of 16.2, 19.8 or 30.1 newtons per kilogram acting for a concentric time from 100 to 450 milliseconds. The three jump heights the paper reports for squat jump, countermovement jump and drop jump lie on their own force curves.',
  height: 290,
});
const fs2 = Array.from({ length: 36 }, (_, i) => 0.3 + i * 0.01);
const fig2 = chart({
  title: 'Flight time and height: h = g t² / 8',
  xLabel: 'Flight time (s)', yLabel: 'Height (cm)',
  series: [
    { name: 'Jump height tool', kind: 'line', x: fs2, y: fs2.map((t) => +(J.heightFromFlight(t) * 100).toFixed(2)) },
    { name: 'Implied by the paper', kind: 'dots', x: rows.map((r) => +r.flightH.toFixed(4)), y: jumps.map((j) => j[1]), size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [0.3, 0.65], yDomain: [10, 55],
  desc: 'The Jump height tool curve h equals g t squared over 8, with the three reported jump heights placed at the flight times they imply: about 0.53 s for the squat jump, 0.56 s for the countermovement jump and 0.51 s for the drop jump.',
  height: 275,
});
console.log(JSON.stringify(rows.map((r) => ({ ...r, v: +r.v.toFixed(3), flight: +r.flight.toFixed(3), hCalc: +r.hCalc.toFixed(2), ratio: +r.ratio.toFixed(3), vH: +r.vH.toFixed(3), flightH: +r.flightH.toFixed(3), fImplied: +r.fImplied.toFixed(2), vTool: +r.vTool.toFixed(3) })), null, 1));
// Sensitivity: rounding of rCMF to 0.05 N/kg moves each height by:
console.log(JSON.stringify(jumps.map(([n, h, t, f]) => [n, +(hOf(f + 0.05, t) - hOf(f, t)).toFixed(2), +(hOf(f, t + 0.5) - hOf(f, t)).toFixed(2)])));
// Ratios from the means: CMJ vs SJ, CMJ vs DJ, SJ vs DJ, and the rCMF and ConT ratios.
console.log(JSON.stringify({ cmjSj: +((37.8 / 34.6 - 1) * 100).toFixed(2), cmjDj: +((37.8 / 31.9 - 1) * 100).toFixed(2), sjDj: +((34.6 / 31.9 - 1) * 100).toFixed(2), rcmfCmj: +((19.8 / 16.2 - 1) * 100).toFixed(1), rcmfDj: +((30.1 / 16.2 - 1) * 100).toFixed(1),
  meanForceN_SJ: +(16.2 * 77.9).toFixed(0), meanForceN_CMJ: +(19.8 * 77.9).toFixed(0), meanForceN_DJ: +(30.1 * 77.9).toFixed(0), bwMultiple: [16.2, 19.8, 30.1].map((f) => +(f / g).toFixed(2)),
  meanAcc: [16.2, 19.8, 30.1].map((f) => +(f - g).toFixed(2)) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'imp', figure(fig1, 'Figure 1. Jump height from the impulse-momentum link, for the three force levels the paper reports. The dots are the paper\'s heights at its concentric durations; the drop jump height is far above the lowest force curve because its force is much higher, not because its time is longer.'));
  md = inject(md, 'flight', figure(fig2, 'Figure 2. The Jump height tool\'s curve h = g t² / 8, with each reported height placed at the flight time it implies.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
