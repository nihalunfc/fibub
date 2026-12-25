// Figures for src/blog/discoveries/birch-loudspeaker-enclosure-sealed-box-cutoff-165-hz-thiele-small-consistency.md,
// made with the maths of the Speaker box designer (src/lib/sci/phbox.ts).
// Run: node scripts/blog-figures/birch-loudspeaker-enclosure-sealed-box-cutoff-165-hz-thiele-small-consistency.mjs
import fs from 'node:fs';
import { sealed, sealedDb, cutoff, efficiency, vd, sealedVolumeFor, C_AIR, RHO_AIR } from '../../src/lib/sci/phbox.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/birch-loudspeaker-enclosure-sealed-box-cutoff-165-hz-thiele-small-consistency.md', import.meta.url);

// Inputs from the paper: Horak and Boruvka (2025), Forests 16(10): 1530, doi:10.3390/f16101530 (CC BY 4.0), Table 1
// (Dayton RS 75-4 driver) and its text (net enclosure volume about 0.39 dm3, 10 mm walls, no port).
const D = { fs: 177, qts: 0.83, vas: 0.14, qes: 0.97, sd: 12, xmax: 1.1 };
const QMS = 5.76, RE = 3.1, BL = 2.01, MMS = 1.1e-3, CMS = 0.72e-3; // kg and m/N
const VB = 0.39; // litres, net
const SPL_SHEET = 85.2; // dB, quoted in the paper's Table 1

const box = sealed(D, VB);
const baffle = cutoff((f) => sealedDb(f, D.fs, D.qts), 1, 20000); // driver in an infinite baffle: fc = Fs, Qtc = Qts
const eff = efficiency(D);

// --- Internal consistency of the printed Thiele-Small set (every formula is standard small-signal theory) ---
const fsFromMC = 1 / (2 * Math.PI * Math.sqrt(MMS * CMS));
const vasFromCms = RHO_AIR * C_AIR ** 2 * (D.sd / 1e4) ** 2 * CMS * 1000; // litres
const qtsFromQ = (D.qes * QMS) / (D.qes + QMS);
const qesFromBl = (2 * Math.PI * D.fs * MMS * RE) / BL ** 2;
// 2.83 V into Re is more than one watt on a 4-ohm driver, which is the usual reason a data sheet reads high.
const wattsAt283 = 2.83 ** 2 / RE;
const splAt283 = eff.spl + 10 * Math.log10(wattsAt283);

// --- Figure 1: the sealed box against the driver in an infinite baffle ---
const fl = Array.from({ length: 241 }, (_, i) => Math.log10(20) + (i / 240) * (Math.log10(500) - Math.log10(20)));
const fig1 = chart({
  title: 'Dayton RS 75-4 in the paper\'s 0.39 L box',
  xLabel: 'Frequency (Hz)', yLabel: 'Relative output (dB)',
  series: [
    { name: '0.39 L sealed box', kind: 'line', x: fl, y: fl.map((l) => +sealedDb(10 ** l, box.fc, box.qtc).toFixed(3)) },
    { name: 'Driver in an infinite baffle', kind: 'line', dash: '5 3', x: fl, y: fl.map((l) => +sealedDb(10 ** l, D.fs, D.qts).toFixed(3)) },
  ],
  xDomain: [Math.log10(20), Math.log10(500)], yDomain: [-45, 5],
  xTicks: [20, 30, 50, 70, 100, 200, 300, 500].map(Math.log10), xFmt: (t) => String(Math.round(10 ** t)),
  bands: [{ x0: Math.log10(20), x1: Math.log10(60), text: 'band the paper discusses' }],
  hlines: [{ y: -3, text: '−3 dB' }],
  vlines: [{ x: Math.log10(box.f3), text: `f3 ${box.f3.toFixed(0)} Hz`, dy: 150 }],
  desc: `The sealed-box roll-off for the paper's driver and box volume: −3 dB at ${box.f3.toFixed(0)} Hz, and ${sealedDb(45, box.fc, box.qtc).toFixed(0)} dB at 45 Hz.`,
  height: 300,
});

// --- Figure 2: how little the box volume can move f3 here ---
const vols = Array.from({ length: 161 }, (_, i) => 0.1 * Math.exp((i / 160) * Math.log(50 / 0.1)));
const fig2 = chart({
  title: 'Cutoff and Qtc against net box volume',
  xLabel: 'Net box volume (litres, log scale)', yLabel: 'f3 (Hz)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: vols.map(Math.log10), y: vols.map((v) => +sealed(D, v).f3.toFixed(3)) },
  ],
  xDomain: [-1, Math.log10(50)], yDomain: [140, 200],
  xTicks: [0.1, 0.39, 1, 3, 10, 50].map(Math.log10), xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  vlines: [{ x: Math.log10(VB), text: 'the paper\'s box', dy: 0 }],
  hlines: [{ y: +baffle.toFixed(1), text: `infinite baffle, ${baffle.toFixed(0)} Hz` }],
  desc: `f3 against net box volume for this driver. Even a 50 litre box only reaches ${sealed(D, 50).f3.toFixed(0)} Hz, against ${box.f3.toFixed(0)} Hz for the paper's 0.39 litres.`,
  height: 270,
});

const at = (f) => +sealedDb(f, box.fc, box.qtc).toFixed(2);
console.log(JSON.stringify({
  box: { alpha: +box.alpha.toFixed(4), fc: +box.fc.toFixed(2), qtc: +box.qtc.toFixed(4), f3: +box.f3.toFixed(2), peak: +box.peak.toFixed(3) },
  baffleF3: +baffle.toFixed(2),
  response: [20, 25, 30, 35, 38, 45, 60, 100, 177].map((f) => [f, at(f)]),
  big50L: { f3: +sealed(D, 50).f3.toFixed(2), qtc: +sealed(D, 50).qtc.toFixed(4) },
  volFor707: +sealedVolumeFor(D, Math.SQRT1_2).toFixed(4),
  consistency: {
    fsFromMC: +fsFromMC.toFixed(2), vasFromCms: +vasFromCms.toFixed(4),
    qtsFromQ: +qtsFromQ.toFixed(4), qesFromBl: +qesFromBl.toFixed(4),
  },
  sensitivity: { eta: +(eff.eta * 100).toFixed(4), spl1W: +eff.spl.toFixed(2), wattsAt283: +wattsAt283.toFixed(3), splAt283: +splAt283.toFixed(2), sheet: SPL_SHEET },
  vd: +vd(D.sd, D.xmax).toFixed(3),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'response', figure(fig1, `Figure 1. The low-frequency roll-off of the paper's driver in its 0.39 litre sealed box (solid) and in an infinite baffle (dashed), from the Speaker box designer's closed-box maths. The shaded strip is the 20-60 Hz band the paper's results discuss; the box is ${Math.abs(at(45)).toFixed(0)} dB down in the middle of it.`));
  md = inject(md, 'volume', figure(fig2, 'Figure 2. The same driver\'s −3 dB point against net box volume, from 0.1 to 50 litres. Because its equivalent volume Vas is only 0.14 litres, no practical box moves the cutoff much.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
