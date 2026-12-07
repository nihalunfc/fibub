// Figure for src/blog/guides/subnet-calculator.md, made with the calculator's own code (src/lib/dev/ip.ts).
// Run: node scripts/blog-figures/subnet-calculator-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { parseCidr, dotted, bin, kind, split } from '../../src/lib/dev/ip.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/subnet-calculator.md', import.meta.url);
const n = parseCidr('172.20.37.200/21'), m = parseCidr('172.20.37.200 255.255.248.0');
console.log([n.network, n.broadcast, n.first, n.last, n.wildcard, n.mask].map(dotted).join(' '), n.total, n.hosts, m.prefix, bin(n.ip), bin(n.mask), kind(n.ip).slice(0, 26));
const s24 = split(n, 24); console.log(s24.count, dotted(s24.rows[0].network), dotted(s24.rows.at(-1).network), s24.rows[0].hosts, parseCidr('10.0.0.0/31').hosts);

// Splitting the /21 at each longer prefix: how many subnets, and usable hosts in each (log scale).
const P = Array.from({ length: 10 }, (_, i) => 22 + i); // /22 to /31
const rows = P.map((p) => { const s = split(n, p); return { p, count: s.count, hosts: s.rows[0].hosts }; });
console.log(JSON.stringify(rows));
const lg = (v) => Math.log10(v);
const fig = chart({
  title: 'Splitting 172.20.32.0/21 into smaller subnets', xLabel: 'New prefix length', yLabel: 'Count (log scale)',
  series: [
    { name: 'Number of subnets', kind: 'line', x: P, y: rows.map((r) => lg(r.count)) },
    { name: 'Usable hosts in each', kind: 'line', x: P, y: rows.map((r) => lg(r.hosts)), dash: '5 4' },
  ],
  xDomain: [22, 31], yDomain: [0, 3.2], yTicks: [0, 1, 2, 3], yFmt: (t) => String(10 ** t), xFmt: (t) => '/' + t, vlines: [{ x: 24, text: '/24: 8 × 254', dy: 16 }], height: 280,
  desc: rows.map((r) => `/${r.p}: ${r.count} subnets of ${r.hosts} usable`).join('; ') + '.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'split', figure(fig, 'For the company\'s /21, the number of subnets and the usable hosts in each, from split() for every prefix from /22 to /31. Each extra bit doubles the subnets and roughly halves the hosts, but every subnet loses two addresses to its network and broadcast, so small subnets waste more: at /30 each has only 2 usable hosts out of 4. /31 links keep both (RFC 3021).'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
