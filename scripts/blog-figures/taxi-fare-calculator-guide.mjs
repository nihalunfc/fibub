// Figure for src/blog/guides/taxi-fare-calculator.md, made with the tool's own maths (src/lib/everyday/taxi-fare-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/taxi-fare-calculator-guide.mjs
import fs from 'node:fs';
import { fare, breakEven, OPTIONS, TRIP } from '../../src/lib/everyday/taxi-fare-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/taxi-fare-calculator.md', import.meta.url);
// The guide's worked example (made-up rates)
const t = { dist: 8, mins: 20, people: 3 };
const A = { name: 'Taxi', base: 4, perDist: 2.6, perMin: 0.35, booking: 0, minimum: 0, surge: 1, extras: 0, tipPct: 15 };
const B = { name: 'App', base: 2.5, perDist: 1.6, perMin: 0.4, booking: 3, minimum: 10, surge: 1.3, extras: 0, tipPct: 10 };
console.log(fare(A, t), fare(B, t), breakEven(A, B, t), breakEven(OPTIONS[0], OPTIONS[1], TRIP));
const X = Array.from({ length: 30 }, (_, i) => i + 1);
const per = TRIP.mins / TRIP.dist;
const SHORT = ['Taxi', 'App', 'App, 1.5 surge'];
const fig = chart({
  title: 'Fare by trip length (tool example rates)', xLabel: 'Trip (km)', yLabel: 'Total fare',
  series: OPTIONS.map((o, i) => ({ name: SHORT[i], kind: 'line', x: X, y: X.map((d) => +fare(o, { dist: d, mins: d * per, people: 1 }).total.toFixed(2)), dash: i === 2 ? '5 4' : undefined })),
  xDomain: [1, 30], yDomain: [0, 100], height: 300,
  desc: 'With the tool example rates, the taxi costs less than the app on trips under about 3 km because of the app minimum fare and booking fee; beyond that the app is cheaper. The app at a 1.5 surge costs the most at every length.',
});
console.log(X.slice(0, 8).map((d) => OPTIONS.map((o) => fare(o, { dist: d, mins: d * per, people: 1 }).total.toFixed(2)).join('/')).join('  '));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'distance', figure(fig, 'fare() from src/lib/everyday/taxi-fare-calculator.ts with the tool\'s three made-up example options, at 25 minutes per 12 km. These are not any company\'s rates; put in your city\'s.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
