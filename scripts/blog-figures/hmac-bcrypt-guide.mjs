// Figure for src/blog/guides/hmac-bcrypt.md. HMAC from the tool's own helper (src/lib/sec/hmac.ts: hmacHex, which uses
// Web Crypto like the page); bcrypt timings from bcryptjs, the same library the page loads.
// Run: node scripts/blog-figures/hmac-bcrypt-guide.mjs   (rewrites the chart inside the guide; timings depend on the machine)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { hmacHex, bytesToBase64, hexToBytes } from '../../src/lib/sec/hmac.ts';
import { chart, figure, inject } from './svg.mjs';

const bcrypt = createRequire(import.meta.url)('bcryptjs');
const ART = new URL('../../src/blog/guides/hmac-bcrypt.md', import.meta.url);
const enc = new TextEncoder();
// Worked example: our own made-up webhook body and key.
const body = '{"id":42,"status":"paid"}', key = 'demo-signing-key';
const hex = await hmacHex(enc.encode(key), enc.encode(body), 'SHA-256');
console.log('HMAC-SHA256 hex', hex, 'b64', bytesToBase64(hexToBytes(hex)));
const flipped = await hmacHex(enc.encode(key), enc.encode(body.replace('42', '43')), 'SHA-256');
console.log('one digit changed', flipped);
// RFC 4231 case 2 sanity check.
console.log('RFC 4231 #2 ok:', (await hmacHex(enc.encode('Jefe'), enc.encode('what do ya want for nothing?'), 'SHA-256')) === '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
console.log('bcrypt OpenBSD vector ok:', bcrypt.compareSync('U*U', '$2a$05$CCCCCCCCCCCCCCCCCCCCC.E5YPO9kmyuRGyh0XouQYb4YMJKvyOeW'));

const costs = [4, 5, 6, 7, 8, 9, 10, 11, 12], ms = [];
for (const c of costs) {
  const runs = c <= 8 ? 5 : c <= 10 ? 3 : 1; let best = Infinity;
  for (let i = 0; i < runs; i++) { const t = performance.now(); bcrypt.hashSync('correct horse', c); best = Math.min(best, performance.now() - t); }
  ms.push(+best.toFixed(1));
}
console.log('cost -> ms', Object.fromEntries(costs.map((c, i) => [c, ms[i]])));
const fig = chart({
  title: 'Each step of bcrypt cost doubles the time', xLabel: 'bcrypt cost', yLabel: 'Time per hash (ms, log scale)',
  series: [
    { name: 'Measured (bcryptjs, one laptop core)', kind: 'line', x: costs, y: ms.map((m) => Math.log10(m)) },
    { name: 'Doubling from cost 4', kind: 'line', dash: '4 4', x: costs, y: costs.map((c) => Math.log10(ms[0] * 2 ** (c - 4))) },
  ],
  xDomain: [4, 12], xTicks: costs, yTicks: [0, 1, 2, 3, 4].filter((t) => t >= Math.floor(Math.log10(ms[0])) && t <= Math.ceil(Math.log10(ms.at(-1)))),
  yFmt: (t) => String(10 ** t), height: 260,
  desc: `bcrypt time per hash measured at costs 4 to 12: about ${ms[0]} ms at cost 4 and ${ms.at(-1)} ms at cost 12, close to doubling per step.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cost', figure(fig, `Figure 1. Time to make one bcrypt hash with bcryptjs (the library the page uses) in Node on one laptop core, best of a few runs. Cost 10 took about ${ms[6]} ms and cost 12 about ${ms[8]} ms. Your phone or computer will be faster or slower, but the doubling is the same.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
