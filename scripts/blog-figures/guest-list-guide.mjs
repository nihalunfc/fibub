// Figure for src/blog/guides/guest-list.md, made with the Guest list's own code (src/lib/everyday/guest-list.ts: summarize).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/guest-list-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const { summarize } = await import('../../src/lib/everyday/guest-list.ts');

const ART = new URL('../../src/blog/guides/guest-list.md', import.meta.url);
// A made-up party: 24 invited rows (each one guest) with 0, 1 or 2 plus-ones. Replies arrive in a fixed made-up order:
// about 2 in 3 say yes, 1 in 6 maybe, 1 in 6 no. Row i's eventual answer and plus-ones come from simple repeating patterns, no random numbers.
const FINAL = ['yes', 'yes', 'maybe', 'yes', 'no', 'yes'], PLUS = [1, 0, 0, 2, 0, 1, 0, 0];
const rows = Array.from({ length: 24 }, (_, i) => ({ id: i + 1, household: 'H' + (i + 1), name: 'Guest ' + (i + 1), rsvp: 'pending', plus: PLUS[i % PLUS.length], meal: '', diet: '', note: '', final: FINAL[(i * 5) % FINAL.length] }));
const xs = [], low = [], high = [], inv = [];
for (let k = 0; k <= rows.length; k++) {
  const list = rows.map((g, i) => ({ ...g, rsvp: i < k ? g.final : 'pending' }));
  const s = summarize(list); xs.push(k); low.push(s.headcount); high.push(s.invited - s.no); inv.push(s.invited);
}
const last = summarize(rows.map((g) => ({ ...g, rsvp: g.final })));
console.log('invited', inv[0], 'low', low.join(','), '\nhigh', high.join(','), '\nfinal', JSON.stringify({ headcount: last.headcount, maybe: last.maybe, no: last.no, possible: last.possible }));
const fig = chart({
  title: 'What the headcount can still be as replies come in', xLabel: 'Replies received (of 24 guests)', yLabel: 'People',
  series: [{ name: 'At most (everyone left says yes)', kind: 'line', x: xs, y: high }, { name: 'At least (only the yeses)', kind: 'line', x: xs, y: low, dash: '5 4' }],
  xDomain: [0, 24], yDomain: [0, Math.ceil(inv[0] / 10) * 10], hlines: [{ y: inv[0], text: `${inv[0]} invited` }], height: 290,
  desc: `With no replies the headcount could be anything from 0 to ${inv[0]} people. After all 24 replies it is ${last.headcount} people coming, with ${last.maybe} still maybe, so between ${last.headcount} and ${last.possible}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'range', figure(fig, `A made-up party of 24 guests with 0 to 2 plus-ones each (${inv[0]} people invited). After each reply, summarize() from the Guest list gives the people coming (the lower line) and the most that could still come, which is everyone invited minus those who said no (the upper line). The gap is the unanswered and maybe guests; it closes only as replies land. No real guest data.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
