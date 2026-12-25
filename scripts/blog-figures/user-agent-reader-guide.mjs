// Figure for src/blog/guides/user-agent-reader.md, made with the User-agent reader's own parser (src/lib/dev/ua.ts: parseUA, SAMPLES).
// Run: node scripts/blog-figures/user-agent-reader-guide.mjs
import fs from 'node:fs';
import { parseUA, SAMPLES } from '../../src/lib/dev/ua.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/user-agent-reader.md', import.meta.url);
const EXTRA = [
  ['Firefox on Android', 'Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0'],
  ['Chrome on iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.54 Mobile/15E148 Safari/604.1'],
  ['curl', 'curl/8.5.0'],
];
const all = [...SAMPLES, ...EXTRA].map(([name, s]) => { const r = parseUA(s); return { name, len: s.length, r }; });
for (const a of all) console.log(a.name, a.len, a.r.browser, a.r.version, a.r.engine, a.r.os, a.r.osVersion, a.r.device, a.r.model || '-', a.r.reduced, a.r.notes.length);
all.sort((a, b) => a.len - b.len);
const fig = chart({
  title: 'Nine user-agent strings, by length', xLabel: 'String (shortest to longest)', yLabel: 'Characters',
  series: [{ name: 'Length', kind: 'dots', x: all.map((_, i) => i + 1), y: all.map((a) => a.len), size: 5 }],
  xTicks: all.map((_, i) => i + 1), xFmt: (t) => String(t), xDomain: [0.5, all.length + 0.5], yDomain: [0, 160],
  desc: `From ${all[0].len} characters (${all[0].name}) to ${all.at(-1).len} (${all.at(-1).name}).`, height: 250,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'length', figure(fig, `Length of the nine strings read in this article: ${all.map((a, i) => `${i + 1} ${a.name}`).join(', ')}. Each was read by the User-agent reader's own parser; the longest strings carry the most borrowed tokens, not the most facts.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
