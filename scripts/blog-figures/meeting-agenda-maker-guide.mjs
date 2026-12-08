// Figure for src/blog/guides/meeting-agenda-maker.md, made with the tool's own code (src/lib/docs/meeting-agenda-maker.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/meeting-agenda-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/meeting-agenda-maker.md', import.meta.url);
const put = (name, svg, caption) => { if (!fs.existsSync(ART)) return; fs.writeFileSync(ART, inject(fs.readFileSync(ART, 'utf8'), name, figure(svg, caption))); console.log('Chart written:', name, (svg.length / 1024).toFixed(1) + ' KB'); };
const { emptyAgenda, plan } = await import('../../src/lib/docs/meeting-agenda-maker.ts');
const mk = (budget) => { const a = emptyAgenda(); a.start = '09:30'; a.length = '60'; a.items = [['Welcome', 5], ['Budget', budget], ['Hiring', 20], ['Any other business', 15]].map(([topic, m]) => ({ topic, owner: '', mins: String(m) })); return plan(a); };
const e = mk(25); console.log('example', e.rows.map((r) => r.from + '-' + r.to).join(' '), e.total, e.diff, e.verdict);
const B = Array.from({ length: 41 }, (_, i) => i + 5);
const spare = B.map((b) => mk(b).diff);
const svg = chart({
  title: 'Spare minutes in a 60-minute meeting', xLabel: 'Minutes given to the Budget item', yLabel: 'Spare (+) or over (-) minutes',
  series: [{ name: 'plan().diff', kind: 'line', x: B, y: spare }],
  xDomain: [5, 45], yDomain: [-25, 35], hlines: [{ y: 0, text: 'exactly full' }], vlines: [{ x: 20, text: 'fits at 20' }], height: 280,
  desc: `With Budget at 25 minutes the agenda is ${-spare[20]} minutes over; at 20 it is exactly full; at 5 there are ${spare[0]} spare minutes.`,
});
put('spare', svg, 'The four-item agenda (Welcome 5, Hiring 20, Any other business 15, and a Budget item from 5 to 45 minutes) run through plan(). Every extra Budget minute takes one minute off the spare time; the line crosses zero at 20 minutes, the longest Budget item that still fits.');
