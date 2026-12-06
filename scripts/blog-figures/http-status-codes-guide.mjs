// Figure for src/blog/guides/http-status-codes.md, counted from the HTTP status codes tool's own list (src/lib/everyday/httpcodes.ts: CODES, klass, filterCodes).
// Run: node scripts/blog-figures/http-status-codes-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { CODES, klass, filterCodes } from '../../src/lib/everyday/httpcodes.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/http-status-codes.md', import.meta.url);
const cls = [1, 2, 3, 4, 5];
const count = (f) => cls.map((k) => CODES.filter((c) => klass(c.code) === k && f(c)).length);
const all = count(() => true), core = count((c) => c.src === 'RFC 9110'), vendor = count((c) => /not standard/.test(c.src));
console.log(JSON.stringify({ total: CODES.length, all, core, vendor, timeout: filterCodes('timeout', 0).map((c) => c.code), gateway: filterCodes('gateway', 0).map((c) => c.code) }));

const fig = chart({
  title: 'How many codes the list holds in each class', xLabel: 'Class', yLabel: 'Codes listed',
  series: [
    { name: 'All listed', kind: 'dots', x: cls, y: all, size: 5 },
    { name: 'Defined in RFC 9110', kind: 'dots', x: cls, y: core, size: 5 },
    { name: 'Vendor, not standard', kind: 'dots', x: cls, y: vendor, size: 5 },
  ],
  xTicks: cls, xFmt: (t) => `${t}xx`, xDomain: [0.5, 5.5], yDomain: [0, 32], height: 260,
  desc: `Of ${CODES.length} codes, 4xx has ${all[3]}, 5xx ${all[4]} (${vendor[4]} of them vendor codes), 2xx ${all[1]}, 3xx ${all[2]} and 1xx ${all[0]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'classes', figure(fig, `The ${CODES.length} codes in the tool's list, counted by class from its own data. Client errors (4xx) are the biggest group; most vendor codes are Cloudflare 52x server errors.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
