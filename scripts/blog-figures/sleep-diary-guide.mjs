// Figure for src/blog/guides/sleep-diary.md, made with the tool's own code (src/lib/sleep-diary.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/sleep-diary-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/sleep-diary.md', import.meta.url);
const put = (name, svg, caption) => { if (!fs.existsSync(ART)) return; fs.writeFileSync(ART, inject(fs.readFileSync(ART, 'utf8'), name, figure(svg, caption))); console.log('Chart written:', name, (svg.length / 1024).toFixed(1) + ' KB'); };
const { night, summary } = await import('../../src/lib/sleep-diary.ts');
const N = (inBed, outBed, latency, awake) => ({ date: '', inBed, outBed, latency, awake, wakeups: 1 });
const ex = [N('23:00', '07:00', 20, 40), N('23:30', '06:30', 30, 60), N('22:45', '06:45', 15, 30)];
console.log('example', JSON.stringify(ex.map(night)), JSON.stringify(summary(ex)));
const A = Array.from({ length: 121 }, (_, i) => i);
const eff = (bedH, a) => { const r = night(N('23:00', `${String((23 + bedH) % 24).padStart(2, '0')}:00`, 20, a)); return r && !('error' in r) ? +r.eff.toFixed(1) : null; };
const S = [7, 8, 9].map((h) => ({ name: `${h} h in bed`, kind: 'line', x: A, y: A.map((a) => eff(h, a)), dash: h === 8 ? undefined : h === 7 ? '5 4' : '2 3' }));
const svg = chart({
  title: 'Sleep efficiency by minutes awake in the night', xLabel: 'Minutes awake in the night', yLabel: 'Sleep efficiency (%)',
  series: S, xDomain: [0, 120], yDomain: [50, 100], height: 280, yFmt: (v) => v + '',
  desc: `With 20 minutes to fall asleep and an hour awake, efficiency is ${eff(7, 60)} % for 7 hours in bed, ${eff(8, 60)} % for 8 hours and ${eff(9, 60)} % for 9 hours.`,
});
put('eff', svg, 'Efficiency from night() with 20 minutes to fall asleep, bed time 23:00, and 7, 8 or 9 hours in bed, as the minutes awake run from 0 to 120. The same time awake costs a shorter night more. These are made-up nights to show the maths, not a target, and the real numbers are only estimates from memory, not medical advice.');
