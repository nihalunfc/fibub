import fs from 'node:fs';
import { registerHooks } from 'node:module';
// the libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
// Figures for src/blog/guides/pet-health-record.md, made with the Pet health record's own code (src/lib/pet-health-record.ts: dues, weights, SOON_DAYS).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/pet-health-record-guide.mjs   (rewrites the charts inside the guide)
const { dues, weights, SOON_DAYS, parseDay, DAY, isoDay } = await import('../../src/lib/pet-health-record.ts');
const ART = new URL('../../src/blog/guides/pet-health-record.md', import.meta.url);

// Our own made-up dog "Milo", "today" fixed at 2026-12-08. Each record: what, date done, next due date.
const today = parseDay('2026-12-08');
const day = (n) => isoDay(today + n * DAY);
const R = (kind, note, done, next) => ({ pet: 'Milo', kind, note, date: day(done), next: next === null ? '' : day(next), weight: 0 });
const recs = [R('Vaccine', 'Rabies', -380, -15), R('Medicine', 'Flea', -75, 5), R('Medicine', 'Worming', -60, 30), R('Vet visit', 'Check-up', -200, 165), R('Vaccine', 'Booster', -30, 335), R('Vet visit', 'Dental', -400, -3)];
const ds = dues(recs, today);
const names = ds.map((d) => d.r.note);
const fig1 = chart({
  title: 'Days left until each next due date', xLabel: 'Records, soonest first', yLabel: 'Days left (below 0 = overdue)',
  series: [{ name: 'Days left', kind: 'dots', x: ds.map((_, i) => i + 1), y: ds.map((d) => d.left), size: 5 }],
  xTicks: ds.map((_, i) => i + 1), xFmt: (t) => names[t - 1] ?? '', xDomain: [0.5, ds.length + 0.5], yDomain: [-40, 360],
  hlines: [{ y: 0, text: 'due today' }, { y: SOON_DAYS, text: '' }],
  desc: 'Six made-up pet records through dues(): ' + ds.map((d) => `${d.r.note} ${d.left} days (${d.state})`).join(', ') + '.', height: 280,
});

// Weigh-ins for the same dog: a growing puppy. weights() gives first, latest and the change.
const wts = [[-270, 9.1], [-240, 11.4], [-210, 13.6], [-180, 15.2], [-150, 16.9], [-120, 18.0], [-60, 19.1], [-5, 19.6]];
const wrecs = wts.map(([d, w]) => ({ pet: 'Milo', kind: 'Weight', note: '', date: day(d), next: '', weight: w }));
const wl = weights(wrecs)[0];
const fig2 = chart({
  title: 'Milo\'s weight, as the Weights section reads it', xLabel: 'Days before today', yLabel: 'Weight (kg)',
  series: [{ name: 'Weigh-ins', kind: 'line', x: wts.map((p) => p[0]), y: wts.map((p) => p[1]) }, { name: 'Weigh-ins', kind: 'dots', x: wts.map((p) => p[0]), y: wts.map((p) => p[1]), size: 3.5, noLegend: true }],
  xDomain: [-280, 0], yDomain: [8, 21], desc: `Eight made-up weigh-ins; weights() reports ${wl.first} kg to ${wl.latest} kg, a change of +${wl.change} kg over ${wl.n} weigh-ins.`, height: 260,
});
console.log(JSON.stringify({ ds: ds.map((d) => [d.r.note, d.left, d.state]), wl, sizes: [fig1, fig2].map((s) => s.length) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'due', figure(fig1, `Six made-up records for a dog, sorted and labelled by dues(). The dashed lines mark today and the 30-day "due soon" line. Dental and rabies are overdue, flea and worming are due soon, the rest are later.`));
  md = inject(md, 'weights', figure(fig2, `Eight made-up weigh-ins for a growing dog. weights() keeps the first and latest and reports ${wl.first} kg to ${wl.latest} kg, +${wl.change} kg over ${wl.n} weigh-ins. Growth slows as the dog nears full size.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
