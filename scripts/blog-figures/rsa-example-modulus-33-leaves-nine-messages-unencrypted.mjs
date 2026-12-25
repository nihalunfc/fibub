// Figures for src/blog/discoveries/rsa-example-modulus-33-leaves-nine-messages-unencrypted.md, made with the
// maths of the Number theory toolkit (src/lib/sci/numtheory.ts: modPow, modInv, gcd, factorise, nextPrime, phi).
// Run: node scripts/blog-figures/rsa-example-modulus-33-leaves-nine-messages-unencrypted.mjs
import fs from 'node:fs';
import * as T from '../../src/lib/sci/numtheory.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rsa-example-modulus-33-leaves-nine-messages-unencrypted.md', import.meta.url);

// Inputs from the paper: Suwarjono, Sumaryanti and Lamalewa (2021), E3S Web of Conferences 328: 03005,
// doi:10.1051/e3sconf/202132803005 (CC BY 4.0). Its worked RSA example: p = 3, q = 11, n = 33, m = 20,
// e = 3, d = 7, plaintext 9, ciphertext 3.
const p = 3n, q = 11n, n = 33n, e = 3n, d = 7n, PLAIN = 9n;
const phi = (p - 1n) * (q - 1n), lam = T.lcm(p - 1n, q - 1n);

// Every message, encrypted and decrypted with the paper's own key.
const xs = Array.from({ length: 33 }, (_, i) => BigInt(i));
const enc = xs.map((x) => T.modPow(x, e, n));
const dec = enc.map((c) => T.modPow(c, d, n));
const fixed = xs.filter((x, i) => enc[i] === x);
const failures = xs.filter((x, i) => dec[i] !== x);
const shares = xs.filter((x) => x > 0n && T.gcd(x, n) > 1n);
const fixedFormula = (1n + T.gcd(e - 1n, p - 1n)) * (1n + T.gcd(e - 1n, q - 1n));

const fig1 = chart({
  title: 'Every message under the paper’s own key (n = 33, e = 3)', xLabel: 'Message x', yLabel: 'Ciphertext x³ mod 33',
  series: [
    { name: 'Encrypted', kind: 'dots', x: xs.map(Number), y: enc.map(Number), size: 3.4 },
    { name: 'Unchanged (x³ ≡ x)', kind: 'dots', x: fixed.map(Number), y: fixed.map(Number), size: 6.5, colour: 'var(--c-blog)' },
    { name: '', noLegend: true, kind: 'line', x: [0, 32], y: [0, 32], dash: '3 4', colour: 'var(--muted)' },
  ],
  xDomain: [-0.5, 32.5], yDomain: [-1, 33], xTicks: [0, 4, 8, 12, 16, 20, 24, 28, 32], height: 290,
  desc: 'The ciphertext of every one of the 33 possible messages under the paper’s key. Nine of them land on the dashed diagonal, meaning the ciphertext equals the message and the encryption has done nothing.',
});

// How the two weaknesses shrink as the modulus grows: 9 unconcealed messages out of n, and the share of
// messages with a factor in common with n. Primes come from the tool's own nextPrime.
const log10 = (x) => { const s = x.toString(); return s.length - 1 + Math.log10(Number(s.slice(0, 15)) / 10 ** Math.min(14, s.length - 1)); };
const sizes = [2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256];
const rows = sizes.map((b) => {
  const pp = T.nextPrime(2n ** BigInt(b)), qq = T.nextPrime(pp + 1n);
  const N = pp * qq, f = (1n + T.gcd(2n, pp - 1n)) * (1n + T.gcd(2n, qq - 1n));
  const P = Number(pp), Q = Number(qq);
  return { bits: N.toString(2).length, unconcealed: log10(f) - log10(N), share: Math.log10(1 / P + 1 / Q - 1 / (P * Q)) };
});
const here = { bits: 6, unconcealed: Math.log10(9 / 33), share: Math.log10(1 - Number(phi) / Number(n)) };
const fig2 = chart({
  title: 'Why a toy modulus is not a small version of the real thing', xLabel: 'Size of the modulus n (bits)', yLabel: 'Share of all messages',
  series: [
    { name: 'Unchanged by encryption', kind: 'line', x: rows.map((r) => r.bits), y: rows.map((r) => +r.unconcealed.toFixed(3)) },
    { name: 'Share a factor with n', kind: 'line', x: rows.map((r) => r.bits), y: rows.map((r) => +r.share.toFixed(3)) },
    { name: '', noLegend: true, kind: 'dots', x: [here.bits, here.bits], y: [+here.unconcealed.toFixed(3), +here.share.toFixed(3)], size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [0, 520], yDomain: [-80, 2], yTicks: [0, -10, -20, -30, -40, -50, -60, -70, -80],
  yFmt: (t) => (t === 0 ? '1' : `1e${Math.round(t)}`), vlines: [{ x: 6, text: 'the paper’s n = 33' }], height: 290,
  desc: 'The share of messages that encryption leaves unchanged, and the share that share a factor with the modulus, against the size of the modulus. Both are large fractions for a 6-bit modulus and vanish for a real one, because the count of unchanged messages stays at nine however big n gets.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'map', figure(fig1, 'Figure 1. The ciphertext of all 33 possible messages under the paper’s own key. The nine larger points sit on the dashed diagonal: for those messages the ciphertext is the message. The map is still one-to-one, so decryption works — there is just nothing to decrypt for a quarter of the inputs.'));
md = inject(md, 'scale', figure(fig2, 'Figure 2. The same two weaknesses as the modulus grows, with the paper’s n = 33 marked. The number of messages left unchanged is nine whatever the size of n, so its share falls as 9/n; the share of messages with a factor in common with n falls as about 1/p + 1/q. Both are a quarter to a third of the message space at 6 bits and nothing at all at 2048.'));
fs.writeFileSync(ART, md);

console.log('n', (p * q).toString(), 'phi', phi.toString(), 'lambda', lam.toString(), '| e*d', (e * d).toString(), 'mod phi', ((e * d) % phi).toString(), 'mod lambda', ((e * d) % lam).toString());
console.log('modInv(3, 20) =', String(T.modInv(3n, 20n)), '| 9^3 mod 33 =', String(T.modPow(9n, 3n, 33n)), '| 3^7 mod 33 =', String(T.modPow(3n, 7n, 33n)));
console.log('unchanged messages:', fixed.length, fixed.join(', '), '| formula (1+gcd(e-1,p-1))(1+gcd(e-1,q-1)) =', fixedFormula.toString());
console.log('decryption failures:', failures.length, '| distinct ciphertexts:', new Set(enc.map(String)).size);
console.log('messages sharing a factor with n:', shares.length, shares.join(', '), '| gcd(9, 33) =', String(T.gcd(9n, 33n)), 'gcd(3, 33) =', String(T.gcd(3n, 33n)));
console.log('factorise 33 ->', T.factorText(T.factorise(33n).factors), '| phi(33) =', String(T.phi(33n)));
for (let k = 2n; k <= 21n; k++) if (T.gcd(k, phi) === 1n) {
  let f = 0; for (const x of xs) if (T.modPow(x, k, n) === x) f++;
  console.log('  e =', String(k).padStart(2), 'd =', String(T.modInv(k, phi)), 'unchanged', f);
}
console.log('2^512 has', (2n ** 512n).toString().length, 'digits, leading', (2n ** 512n).toString().slice(0, 6), '| a 512-bit prime pair gives n with', (2n ** 1024n).toString().length, 'digits');
console.log('scaling rows:', rows.map((r) => `${r.bits}b:${(10 ** r.unconcealed).toExponential(2)}`).join(' '));
console.log('fig sizes', fig1.length, fig2.length);
