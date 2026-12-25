// Figure for src/blog/guides/totp-tester.md, made with the tester's own code (src/lib/sec/otp.ts).
// Run: node scripts/blog-figures/totp-tester-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { base32Encode, base32Decode, hotp, totp, totpCounter } from '../../src/lib/sec/otp.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/totp-tester.md', import.meta.url);
const key = new TextEncoder().encode('fibub-demo-key-2026!');
const T = Date.UTC(2026, 0, 1) / 1000;
const b32 = base32Encode(key);
const mac = crypto.createHmac('sha1', Buffer.from(key)); const cb = Buffer.alloc(8); cb.writeBigUInt64BE(BigInt(totpCounter(T))); const h = mac.update(cb).digest('hex');
console.log(b32, b32.length, T, totpCounter(T), h.slice(0, 16), h.slice(-2));
console.log(await totp(key, T), await totp(key, T - 30), await totp(key, T + 30), await totp(key, T, 'SHA-256'), await hotp(key, 0), await hotp(key, 1));
console.log('RFC 6238', await totp(new TextEncoder().encode('12345678901234567890'), 59, 'SHA-1', 8), Buffer.from(base32Decode(b32)).toString());

// The code for 24 steps (12 minutes) starting at midnight, with SHA-1 and SHA-256.
const S = Array.from({ length: 24 }, (_, i) => i);
const c1 = await Promise.all(S.map((i) => totp(key, T + 30 * i))), c256 = await Promise.all(S.map((i) => totp(key, T + 30 * i, 'SHA-256')));
console.log(c1.join(' '), '\n' + c256.join(' '));
const k = (c) => +(+c / 1000).toFixed(3);
const fig = chart({
  title: 'The test secret\'s code every 30 seconds after midnight', xLabel: 'Minutes after 00:00:00 UTC, 1 Jan 2026', yLabel: 'Code ÷ 1000',
  series: [{ name: 'SHA-1', kind: 'dots', x: S.map((i) => i / 2), y: c1.map(k), size: 3.5 }, { name: 'SHA-256', kind: 'dots', x: S.map((i) => i / 2), y: c256.map(k), size: 3.5 }],
  xDomain: [-0.5, 12], yDomain: [0, 1000], height: 270,
  desc: `First codes with SHA-1: ${c1.slice(0, 4).join(', ')}; with SHA-256: ${c256.slice(0, 4).join(', ')}. Each step's code bears no visible relation to the one before.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'steps', figure(fig, 'The six-digit code for the test secret in each 30-second step from midnight, from totp() with SHA-1 and SHA-256 (dots, code divided by 1,000). The codes jump around the whole range from one step to the next and the two hashes never agree, so a code that is off by one step or made with the wrong hash is simply a different number.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
