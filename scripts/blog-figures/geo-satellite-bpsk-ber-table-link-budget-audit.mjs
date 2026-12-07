// Figures for src/blog/discoveries/geo-satellite-bpsk-ber-table-link-budget-audit.md, made with the maths of the
// BER simulator (src/lib/sci/eng-modem.ts: theory, simulate, ebn0For, wilson) and a link budget worked by hand.
// Run: node scripts/blog-figures/geo-satellite-bpsk-ber-table-link-budget-audit.mjs
import fs from 'node:fs';
import { theory, simulate, ebn0For, wilson, db } from '../../src/lib/sci/eng-modem.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/geo-satellite-bpsk-ber-table-link-budget-audit.md', import.meta.url);

// Inputs from the paper: Achar V, Naragund P, Pughal P, Nataraj V (2026), E3S Web of Conferences 692: 05006,
// doi:10.1051/e3sconf/202669205006 (CC BY 4.0). Uplink 14 GHz, downlink 12 GHz, GEO altitude 35,786 km,
// Ptx 50 dBW, Gtx 35 dBi, Gsat 30 dBi (receive and transmit), Grx 40 dBi, misc losses 2 dB, BPSK, 1e5 Monte
// Carlo samples, Eb/N0 swept 0 to 12 dB in 2 dB steps, computed link Eb/N0 of -43.25 dB (up) and -179.55 dB (down).
const EB = [0, 2, 4, 6, 8, 10, 12];
const PAPER = {
  total: [0.4985, 0.4982, 0.5008, 0.4997, 0.4993, 0.4990, 0.4994],
  up: [0.5000, 0.5005, 0.5017, 0.5004, 0.4994, 0.4984, 0.4994],
  dn: [0.5002, 0.4098, 0.5015, 0.5000, 0.4992, 0.4990, 0.4995],
};
const LINK = { ptx: 50, gtx: 35, gsat: 30, grx: 40, lmisc: 2, d: 35786e3, fUp: 14e9, fDn: 12e9, n: 1e5, ebUp: -43.25, ebDn: -179.55 };

const c = 299792458, k = 1.380649e-23;
const fspl = (f) => 20 * Math.log10((4 * Math.PI * LINK.d * f) / c);
const fsplUp = fspl(LINK.fUp), fsplDn = fspl(LINK.fDn);
const prUp = LINK.ptx + LINK.gtx + LINK.gsat - fsplUp - LINK.lmisc;
// Implied total noise power in the bit bandwidth if Eb/N0 really were -43.25 dB.
const nImplied = prUp - LINK.ebUp;
const thermal = (B, T) => 10 * Math.log10(k * T * B);
// OUR ASSUMPTION: a 290 K system noise temperature and a 36 MHz transponder, since the paper states neither.
const T0 = 290, B0 = 36e6;
const n0 = 10 * Math.log10(k * T0);          // dBW/Hz
const prN0 = prUp - n0;                       // dBHz
const ebn0At = (rb) => prN0 - 10 * Math.log10(rb);

const rows = EB.map((e, i) => ({ e, th: theory('bpsk', db(e)).ber, paper: PAPER.total[i], up: PAPER.up[i], dn: PAPER.dn[i] }));
const atLink = [LINK.ebUp, LINK.ebDn].map((e) => ({ e, th: theory('bpsk', db(e)).ber, sim: simulate('bpsk', db(e), LINK.n, 7) }));
const se = Math.sqrt(0.25 / LINK.n);
const thUp = theory('bpsk', db(LINK.ebUp)).ber;
const meanUp = PAPER.up.reduce((a, b) => a + b, 0) / PAPER.up.length;
const zUp = (meanUp - thUp) / (Math.sqrt((thUp * (1 - thUp)) / LINK.n) / Math.sqrt(PAPER.up.length));
const thresholds = [1e-3, 1e-5, 1e-6].map((b) => ({ b, ebn0: ebn0For('bpsk', b) }));

// Chart 1: BER against Eb/N0, log y.
const XS = Array.from({ length: 71 }, (_, i) => i * 0.2);
const fig1 = chart({
  title: 'BPSK bit error rate: theory and the published table',
  xLabel: 'Eb/N0 (dB)', yLabel: 'Bit error rate',
  xDomain: [0, 14], yDomain: [-9.4, 0.2],
  yTicks: [0, -2, -4, -6, -8], yFmt: (t) => (t === 0 ? '1' : `1e${t}`),
  hlines: [{ y: Math.log10(0.5), text: 'a coin flip (0.5)' }],
  series: [
    { name: 'BPSK in AWGN (theory)', x: XS, y: XS.map((e) => Math.log10(theory('bpsk', db(e)).ber)), kind: 'line' },
    { name: 'Paper, total BER', x: EB, y: PAPER.total.map(Math.log10), kind: 'dots', size: 3.2 },
    { name: 'Paper, uplink BER', x: EB, y: PAPER.up.map(Math.log10), kind: 'dots', size: 2.2 },
  ],
  desc: 'The theoretical BPSK bit error rate falls from 0.0787 at 0 dB to 9.0e-9 at 12 dB, while the published table stays near 0.5 at every Eb/N0.',
});

// Chart 2: what Eb/N0 the uplink really has, against the data rate.
const RB = Array.from({ length: 61 }, (_, i) => 6 + i * 0.1); // log10 bits per second, 1 Mbps to 1 Tbps
const fig2 = chart({
  title: 'Uplink Eb/N0 against data rate, recomputed',
  xLabel: 'Data rate (bits per second)', yLabel: 'Eb/N0 (dB)',
  xDomain: [6, 12], yDomain: [-50, 55],
  xTicks: [6, 7, 8, 9, 10, 11, 12], xFmt: (t) => `1e${t}`,
  yTicks: [-50, -40, -20, 0, 10.53, 20, 40],
  hlines: [{ y: thresholds[2].ebn0, text: '10.53 dB: BER 1e-6' }, { y: LINK.ebUp, text: 'the paper: −43.25 dB' }],
  series: [{ name: 'Eb/N0 from the paper’s own link parameters', x: RB, y: RB.map((l) => ebn0At(10 ** l)), kind: 'line' }],
  desc: 'With the paper’s transmit power, antenna gains and free-space loss, and a 290 K receiver, the uplink Eb/N0 falls from about 51 dB at 1 Mbps to 0.5 dB at 1 Tbps, never reaching the -43.25 dB the paper reports.',
});

console.log(JSON.stringify({
  fsplUp, fsplDn, prUp, nImplied, nImpliedW: 10 ** (nImplied / 10),
  thermal36: thermal(B0, T0), thermal500: thermal(500e6, T0), excess: nImplied - thermal(B0, T0),
  n0, prN0, ebn0_1M: ebn0At(1e6), ebn0_36M: ebn0At(36e6), ebn0_10G: ebn0At(10e9),
  rows, atLink: atLink.map((a) => ({ e: a.e, th: a.th, sim: a.sim.ber, ci: wilson(a.sim.bitErr, a.sim.bits) })),
  se, thUp, meanUp, zUp, thresholds,
  rbAtThreshold: 10 ** ((prN0 - thresholds[2].ebn0) / 10),
}, null, 1));

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ber', figure(fig1, `Figure 1. The exact BPSK bit error rate in additive white Gaussian noise, from the BER simulator's maths, against the two BER columns printed in the paper. Theory falls by seven and a half orders of magnitude over the same 12 dB; the published points do not move.`));
md = inject(md, 'ebn0', figure(fig2, `Figure 2. The uplink Eb/N0 implied by the paper's own transmit power, antenna gains, 14 GHz free-space loss and 2 dB of miscellaneous loss, with a 290 K receiver (our assumption), plotted against data rate. The dashed lines mark the 10.53 dB that BPSK needs for a bit error rate of one in a million and the −43.25 dB the paper reports.`));
fs.writeFileSync(ART, md);
