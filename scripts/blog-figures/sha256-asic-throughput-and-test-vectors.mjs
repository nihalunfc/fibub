// Figures for src/blog/discoveries/sha256-asic-throughput-and-test-vectors.md, made with the maths of the
// Checksum checker (src/lib/sci/checksum.ts: hashBlob, Crc32, Md5).
// Run: node scripts/blog-figures/sha256-asic-throughput-and-test-vectors.mjs
import fs from 'node:fs';
import { hashBlob, Crc32, Md5 } from '../../src/lib/sci/checksum.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sha256-asic-throughput-and-test-vectors.md', import.meta.url);
const enc = new TextEncoder();
const sha = async (bytes) => (await hashBlob(new Blob([bytes]), ['sha256'])).sha256;

// ---------------------------------------------------------------------------
// The paper: Franck LD, Ginja GA, Carmo JP, Afonso JA, Luppe M (2023), "Custom ASIC Design for SHA-256
// Using Open-Source Tools", Computers 13(1): 9, doi:10.3390/computers13010009, CC BY 4.0.
// Its two published test vectors and the clock / cycle / area / power figures of its Table 5 and Table 1.
const VECTORS = [
  { input: 'abc', digest: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad' },
  { input: 'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq', digest: '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1' },
];
// The second input appears on the publisher's page with a run of spaces before "hijk"; we hash both.
const AS_PRINTED = 'abcdbcdecdefdefgefghfghighij   hijkijkljklmklmnlmnomnopnopq';

const THIS = { name: 'This work', mhz: 97.9, um2: 104585, ge: 27863, cycles: 65, mw: 51.9, node: 'SKY130 130 nm' };
const RELATED = [
  { name: '[10]', mhz: 472, ge: 35600, mw: 4.97 },
  { name: '[11]', mhz: 819, um2: 164856, cycles: 67 },
  { name: '[12]', mhz: 208, um2: 211955, cycles: 65 },
  { name: '[13]', mhz: 1530, um2: 14273, mw: 6.86 },
  { name: '[14]', mhz: 227, um2: 38885, cycles: 32 },
  { name: '[15]', mhz: 446, um2: 209773, cycles: 1, mw: 252 },
  { name: '[16]', mhz: 5150, ge: 31550, cycles: 67, mw: 13.5 },
  { name: '[17]', mhz: 254, cycles: 16, mw: 1850 },
  { name: '[18]', mhz: 503, um2: 209624, cycles: 8, mw: 128 },
];
const TARGET_PERIOD_NS = 13; // the paper's stated clock constraint
const BLOCK_BITS = 512;

// Derived quantities the paper does not print.
const throughput = (d) => (d.cycles ? (d.mhz * 1e6 * BLOCK_BITS) / d.cycles : NaN); // bits per second
const pJperBit = (d) => (d.mw && d.cycles ? (d.mw * 1e-3) / throughput(d) * 1e12 : NaN);
const all = [THIS, ...RELATED];

// Padding: one 0x80 byte, zeros, then a 64-bit length, so a message of L bytes fills ceil((L+9)/64) blocks.
const blocks = (L) => Math.ceil((L + 9) / 64);
const latencyNs = (L) => (blocks(L) * THIS.cycles * 1000) / THIS.mhz;

// ---------------------------------------------------------------------------
async function main() {
  // Check 1: the two published test vectors, hashed by the tool.
  const got = [];
  for (const v of VECTORS) got.push(await sha(enc.encode(v.input)));
  const printedRun = await sha(enc.encode(AS_PRINTED));
  const crc = new Crc32().update(enc.encode('abc')).digest();
  const md5 = new Md5().update(enc.encode('abc')).digest();

  // Check 2: the avalanche. Flip each bit of a 64-byte message and count how many of the 256 digest bits move.
  const msg = enc.encode('fibub.com checks published numbers, one bit at a time. Pad me.');
  const base = new Uint8Array(64); base.set(msg.slice(0, 64));
  const bits = (hexA, hexB) => {
    let n = 0;
    for (let i = 0; i < 64; i += 2) {
      let x = parseInt(hexA.slice(i, i + 2), 16) ^ parseInt(hexB.slice(i, i + 2), 16);
      while (x) { n += x & 1; x >>= 1; }
    }
    return n;
  };
  const d0 = await sha(base), changed = [];
  for (let b = 0; b < 512; b++) {
    const m = base.slice(); m[b >> 3] ^= 1 << (7 - (b & 7));
    changed.push(bits(d0, await sha(m)));
  }
  const mean = changed.reduce((s, v) => s + v, 0) / changed.length;

  const f = (x, d = 3) => Number(x.toFixed(d));
  console.log('vector 1:', got[0] === VECTORS[0].digest, 'vector 2:', got[1] === VECTORS[1].digest);
  console.log('second input as printed on the page (with the space run):', printedRun);
  console.log('CRC32 and MD5 of "abc":', crc, md5);
  console.log('this work: throughput', f(throughput(THIS) / 1e6, 1), 'Mbit/s; energy', f(pJperBit(THIS), 1), 'pJ/bit; area per GE', f(THIS.um2 / THIS.ge, 4), 'um2');
  console.log('1.38 x 2.72 =', f(1.38 * 2.72, 4));
  console.log('clock: target period', TARGET_PERIOD_NS, 'ns =', f(1000 / TARGET_PERIOD_NS, 1), 'MHz; achieved', THIS.mhz, 'MHz =', f(1000 / THIS.mhz, 2), 'ns');
  console.log('energy per 512-bit block:', f((THIS.mw * 1e-3 * THIS.cycles) / (THIS.mhz * 1e6) * 1e9, 2), 'nJ');
  for (const d of RELATED) if (d.cycles) console.log(` ${d.name}: ${f(throughput(d) / 1e9, 3)} Gbit/s${d.mw ? `, ${f(pJperBit(d), 2)} pJ/bit` : ''}`);
  console.log('blocks for the two vectors:', blocks(3), blocks(56), '| latency', f(latencyNs(3), 1), f(latencyNs(56), 1), 'ns');
  console.log('avalanche over 512 single-bit flips: mean', f(mean, 3), 'min', Math.min(...changed), 'max', Math.max(...changed));

  // ---------------------------------------------------------------------------
  const withCycles = all.filter((d) => d.cycles);
  const c1 = chart({
    title: 'Throughput the paper never prints, from clock and cycles',
    xLabel: 'Cycles per 512-bit block', yLabel: 'Throughput (Gbit/s, log scale)',
    desc: 'Throughput against cycles per block for the seven designs in the paper whose clock and cycle count are both given, on a log scale. The fully unrolled design reaches 228 Gbit per second; this work reaches 0.77.',
    series: [
      { name: 'Published designs', x: withCycles.map((d) => d.cycles), y: withCycles.map((d) => Math.log10(throughput(d) / 1e9)), kind: 'dots', size: 3.6 },
    ],
    yFmt: (t) => (10 ** t >= 1 ? String(+(10 ** t).toPrecision(2)) : String(+(10 ** t).toPrecision(2))),
    hlines: [{ y: Math.log10(throughput(THIS) / 1e9), text: 'this work, 0.771' }],
  });

  // A histogram of the 512 counts, with the binomial expectation for 256 fair coins.
  const lo = Math.min(...changed), hi = Math.max(...changed);
  const bins = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const hist = bins.map((k) => changed.filter((v) => v === k).length);
  const lgamma = (x) => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5, s2 = 1.000000000190015; t -= (x + 0.5) * Math.log(t); for (let j = 0; j < 6; j++) s2 += g[j] / ++y; return -t + Math.log((2.5066282746310005 * s2) / x); };
  const lnChoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
  const expect = bins.map((k) => 512 * Math.exp(lnChoose(256, k) - 256 * Math.LN2));
  const c2 = chart({
    title: 'One flipped input bit moves half the digest',
    xLabel: 'Digest bits changed (of 256)', yLabel: 'Number of the 512 flips',
    desc: `How many of the 512 single-bit flips changed each number of digest bits, from ${lo} to ${hi}, against the binomial expectation for 256 fair coins.`,
    series: [
      { name: 'Measured', x: bins, y: hist, kind: 'step' },
      { name: '256 fair coins', x: bins, y: expect, kind: 'line', colour: 'var(--muted)', dash: '4 4' },
    ],
    vlines: [{ x: 128, text: 'half of 256' }, { x: mean, text: `mean ${f(mean, 2)}`, left: true, dy: 16 }],
  });

  const LEN = Array.from({ length: 193 }, (_, i) => i);
  const c3 = chart({
    title: 'Latency is a staircase in the message length',
    xLabel: 'Message length (bytes)', yLabel: 'Latency at 97.9 MHz (ns)',
    desc: 'Latency of the published design against message length, from the padding rule and the stated 65 cycles per block at 97.9 MHz. It steps up at 56, 120 and 184 bytes.',
    series: [{ name: 'Latency', x: LEN, y: LEN.map(latencyNs), kind: 'step' }],
    vlines: [{ x: 56, text: '56' }, { x: 120, text: '120' }, { x: 184, text: '184', left: true }],
  });

  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'throughput', figure(c1, 'Figure 1. Throughput against cycles per 512-bit block for the designs in the paper that state both a clock and a cycle count, worked out as clock x 512 / cycles. The paper reports no throughput at all, yet it is fixed by two columns it does report.'));
  md = inject(md, 'avalanche', figure(c2, 'Figure 3. The avalanche effect, measured with the Checksum checker\u2019s own SHA-256. Each of the 512 bits of a single-block message was flipped in turn; the step line counts how many flips changed each number of digest bits, and the dashed curve is the binomial expectation for 256 fair coins.'));
  md = inject(md, 'latency', figure(c3, 'Figure 2. Latency of the published design against message length, from its stated 65 cycles per block and 97.9 MHz clock together with the padding rule the paper states. A 55-byte message costs one block; a 56-byte message costs two.'));
  fs.writeFileSync(ART, md);
  console.log('charts written into', ART.pathname);
}
await main();
