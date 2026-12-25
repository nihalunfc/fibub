// Figure for src/blog/guides/workout-log.md, made with the Workout log's own code (src/lib/everyday/workout-log.ts: est1rm, volume).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/workout-log-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// The libs import siblings without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { est1rm, volume, summarise } = await import('../../src/lib/everyday/workout-log.ts');
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/workout-log.md', import.meta.url);

// Our made-up lifter uses 80 kg for a single set of 1 to 12 reps.
const reps = Array.from({ length: 12 }, (_, i) => i + 1);
const w = () => 80;
const series = ['Epley', 'Brzycki', 'Lombardi'].map((f) => ({ name: f, kind: 'line', x: reps, y: reps.map((r) => +est1rm(80, r, f).toFixed(1)) }));
const sq = [{ w: 100, reps: 5, sets: 3, ex: 'Squat', id: 1, date: '' }, { w: 110, reps: 3, sets: 2, ex: 'Squat', id: 2, date: '' }];
console.log(JSON.stringify({ volume: sq.map(volume), epley: summarise(sq).perEx[0], brz: summarise(sq, 'Brzycki').perEx[0], first: [est1rm(100, 5), est1rm(100, 5, 'Brzycki')], brz37: est1rm(100, 37, 'Brzycki'), brz36: est1rm(100, 36, 'Brzycki'), lan37: est1rm(100, 37, 'Lander'), perReps: reps.map((r) => [r, volume({ w: 80, reps: r, sets: 1 }), +est1rm(80, r).toFixed(1), +est1rm(80, r, 'Brzycki').toFixed(1), +est1rm(80, r, 'Lombardi').toFixed(1)]) }));
const svg = chart({
  title: 'Estimated 1RM for one set at 80 kg', xLabel: 'Reps in the set', yLabel: 'Estimated 1RM (kg)',
  series, xDomain: [1, 12], yDomain: [70, 130],
  desc: 'For 80 kg, three formulas agree at 1 rep (80 kg) and spread apart as reps rise; at 12 reps they give about 103 to 115 kg.', height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'formulas', figure(svg, 'One set at 80 kg for 1 to 12 reps through est1rm(), the log\'s own function, for three of its seven formulas. All give 80 kg for a single rep and drift apart as reps rise, which is why the log lets you pick the formula and why sets of 10 reps or fewer are the safer basis.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
}
