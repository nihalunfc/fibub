// Figures for src/blog/guides/flight-time-calculator.md, made with the Flight time calculator's own maths
// (src/lib/everyday/flight-time-calculator.ts: AIRPORTS, gcKm, flightHours, localToUtc, showLocal, co2kg).
// Run: node scripts/blog-figures/flight-time-calculator-guide.mjs
import fs from 'node:fs';
import { AIRPORTS, gcKm, flightHours, localToUtc, showLocal, co2kg, SHORT_KM } from '../../src/lib/everyday/flight-time-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/flight-time-calculator.md', import.meta.url);
const ap = (c) => AIRPORTS.find((a) => a.code === c);
const hm = (h) => { const tm = Math.round(h * 60); return `${Math.floor(tm / 60)} h ${String(tm % 60).padStart(2, '0')} min`; }; // as Tool.astro shows it
// Arrival is rounded to the minute, as Tool.astro now does. Worked example: Vancouver to Tokyo, and Toronto to Montreal.
for (const [a, b, dt] of [['YVR', 'NRT', '2027-03-20T13:00'], ['YYZ', 'YUL', '2027-03-20T08:00'], ['YYZ', 'LHR', '2027-03-20T21:00']]) {
  const A = ap(a), B = ap(b); if (!A || !B) { console.log('missing', a, b); continue; }
  const km = gcKm(A, B), h = flightHours(km), u = localToUtc(dt, A.tz);
  console.log(a, b, km.toFixed(1), (km * 0.621371).toFixed(0), 'mi', h.toFixed(3), hm(h), 'leave', showLocal(u, A.tz), 'arrive', showLocal(u + Math.round(h * 60) * 60000, B.tz),
    'econ', co2kg(km, 'Economy', true).toFixed(1), 'bus', co2kg(km, 'Business', true).toFixed(1), 'econ noRF', co2kg(km, 'Economy', false).toFixed(1));
}
// Figures: flight time and CO2 per economy and business passenger, against great-circle distance.
const ds = Array.from({ length: 121 }, (_, i) => 100 + i * 100);
const fig1 = chart({
  title: 'Rule-of-thumb flight time', xLabel: 'Great-circle distance (km)', yLabel: 'Hours',
  series: [{ name: 'Time', kind: 'line', x: ds, y: ds.map((d) => +flightHours(d).toFixed(3)) }], xDomain: [0, 12100], yDomain: [0, 16],
  desc: '0.5 hours plus the distance at 800 km/h: 1.75 h for 1,000 km, 13 h for 10,000 km.', height: 230,
});
const step = ds.flatMap((d) => (d === 3700 ? [3699.9, 3700] : [d]));
const fig2 = chart({
  title: 'CO2e per passenger, with the high-altitude uplift', xLabel: 'Great-circle distance (km)', yLabel: 'kg CO2e per passenger',
  series: [{ name: 'Economy', kind: 'line', x: step, y: step.map((d) => +co2kg(d, 'Economy', true).toFixed(1)) }, { name: 'Business', kind: 'line', x: step, y: step.map((d) => +co2kg(d, 'Business', true).toFixed(1)) }],
  xDomain: [0, 12100], yDomain: [0, 4200], vlines: [{ x: SHORT_KM, text: 'long-haul from 3,700 km' }],
  desc: `At 3,699 km economy is ${co2kg(3699, 'Economy', true).toFixed(0)} kg; at 3,700 km it is ${co2kg(3700, 'Economy', true).toFixed(0)} kg, because the long-haul factor is lower.`, height: 270,
});
console.log('step', co2kg(3699, 'Economy', true).toFixed(1), co2kg(3700, 'Economy', true).toFixed(1), co2kg(3699, 'Business', true).toFixed(1), co2kg(3700, 'Business', true).toFixed(1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'time', figure(fig1, 'Typical flight time from the calculator\'s own flightHours(): 30 minutes for taxi, climb and descent, plus the great-circle distance at 800 km/h. Real timetables differ with winds and routes.'));
  md = inject(md, 'co2', figure(fig2, 'CO2e per passenger from the calculator\'s own co2kg(), using the DEFRA 2025 factors quoted in its sources (not re-checked at gov.uk). The jump at 3,700 km is where the short-haul factor gives way to the long-haul one.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
