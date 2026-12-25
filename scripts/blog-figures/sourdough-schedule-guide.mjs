import fs from 'node:fs';
import { registerHooks } from 'node:module';
// the libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
// Figures for src/blog/guides/sourdough-schedule.md, made with the Sourdough schedule's own code (src/lib/sourdough-schedule.ts: plan, tempFactor, RATIOS).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/sourdough-schedule-guide.mjs   (rewrites the charts inside the guide)
// The rise times here are the tool's rules of thumb (about 24 C reference, twice as fast per 8 C warmer), not measurements.
const { plan, RATIOS, tempFactor, feed } = await import('../../src/lib/sourdough-schedule.ts');
const ART = new URL('../../src/blog/guides/sourdough-schedule.md', import.meta.url);
const bake = Date.UTC(2026, 11, 12, 10, 0);
const temps = Array.from({ length: 21 }, (_, i) => 14 + i); // 14 to 34 C
const ids = Object.keys(RATIOS);
const get = (ratio, t, o = {}) => plan({ bake, temp: t, ratio, cold: false, coldH: 12, autolyse: true, ...o });
const levain = ids.map((id) => temps.map((t) => get(id, t).levainMin / 60));
const fig1 = chart({
  title: 'Starter peak time by kitchen temperature (rule of thumb)', xLabel: 'Kitchen temperature (C)', yLabel: 'Hours to peak after feeding',
  series: ids.map((id, i) => ({ name: id, kind: 'line', x: temps, y: levain[i] })),
  xDomain: [14, 34], yDomain: [0, 35], vlines: [{ x: 24, text: '24 C reference' }],
  desc: `Hours for the starter to peak: at 24 C ${ids.map((id, i) => `${id} ${levain[i][10]} h`).join(', ')}; at 14 C ${ids.map((id, i) => `${id} ${levain[i][0].toFixed(1)} h`).join(', ')}.`, height: 290,
});
// Whole-process length: from feeding the starter to putting the loaf in the oven, 1:1:1 and 1:5:5, room proof vs 12 h cold proof.
const span = (ratio, t, cold) => { const p = get(ratio, t, { cold }); return (bake - p.steps[0].at) / 36e5; };
const combos = [['1:1:1', false], ['1:5:5', false], ['1:1:1', true], ['1:5:5', true]];
const fig2 = chart({
  title: 'Hours from feeding the starter to the oven', xLabel: 'Kitchen temperature (C)', yLabel: 'Hours',
  series: combos.map(([r, c], i) => ({ name: `${r}, ${c ? '12 h cold proof' : 'room proof'}`, kind: 'line', x: temps, y: temps.map((t) => span(r, t, c)), dash: c ? '5 4' : undefined })),
  xDomain: [14, 34], yDomain: [0, 70], desc: `At 24 C the whole timeline from feed to bake is ${combos.map(([r, c]) => `${span(r, 24, c).toFixed(1)} h (${r}, ${c ? 'cold' : 'room'})`).join(', ')}.`, height: 310,
});
console.log(JSON.stringify({ feed: feed(110, '1:5:5'), levain24: ids.map((id, i) => [id, levain[i][10]]), levain14: ids.map((id, i) => [id, +levain[i][0].toFixed(2)]), levain30: ids.map((id, i) => [id, +levain[i][16].toFixed(2)]), span24: combos.map(([r, c]) => span(r, 24, c)), span30: combos.map(([r, c]) => +span(r, 30, c).toFixed(2)), f20: +tempFactor(20).toFixed(3), f32: +tempFactor(32).toFixed(3), bulk20: get('1:1:1', 20).bulkMin, bulk28: get('1:1:1', 28).bulkMin, sizes: [fig1, fig2].map((s) => s.length) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'peak', figure(fig1, 'Time for the starter to peak after feeding, from the tool\'s rule of thumb: a middle value at 24 C for each ratio (5, 7 and 11 hours), then twice as fast for each 8 C warmer and twice as slow for each 8 C cooler. The page keeps the temperature between 10 and 35 C. This is an approximation, not a measurement of any real starter.'));
  md = inject(md, 'span', figure(fig2, 'Hours between feeding the starter and putting the loaf in the oven, for a room-temperature proof and a 12 hour cold proof, using the same rule of thumb. The cold proof is a fixed time in the fridge, so only the starter and bulk steps stretch or shrink with the kitchen.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
