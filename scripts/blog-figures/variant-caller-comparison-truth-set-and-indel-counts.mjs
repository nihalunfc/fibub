// Figures for src/blog/discoveries/variant-caller-comparison-truth-set-and-indel-counts.md, made with the maths of the
// VCF viewer (src/lib/sci/vcf.ts: VcfStats, varType, isTransition, gtKind) plus plain arithmetic on the paper's own
// printed precision, recall, F1, Ti/Tv, In/Del and het/hom values.
// Run: node scripts/blog-figures/variant-caller-comparison-truth-set-and-indel-counts.mjs
import fs from 'node:fs';
import { VcfStats, varType, isTransition } from '../../src/lib/sci/vcf.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/variant-caller-comparison-truth-set-and-indel-counts.md', import.meta.url);

// ---- everything below is printed in Pinto, Sousa and Silva (2026), PLoS One 21(2): e0339891 (CC BY 4.0).
const C20 = {
  DeepVariant: { snp: 85840, ind: 346, indel: 0.97, titv: 2.00, hh: 1.77, failed: 59970, P: 0.7869, R: 0.9864, F1: 0.8754 },
  Octopus: { snp: 89832, ind: 19605, ins: 10323, del: 9282, indel: 1.11, titv: 2.07, hh: 2.07, failed: 9080, P: 0.7412, R: 0.9862, F1: 0.8463 },
  VarScan2: { snp: 93615, ind: 13247, indel: 0.98, titv: 2.03, hh: 2.37, failed: 2896, P: 0.7220, R: 0.9322, F1: 0.8137 },
  GATK: { snp: 103825, ind: 275, indel: 0.96, titv: 1.92, hh: 2.50, passed: 123220, P: 0.6617, R: 0.9847, F1: 0.7915 },
  SAMtools: { snp: 101639, ind: 15146, indel: 1.06, titv: 1.93, hh: 2.13, passed: 116952, failed: 0, P: 0.6761, R: 0.9545, F1: 0.7915 },
  FreeBayes: { snp: 100911, ind: 16311, indel: 0.89, titv: 1.88, hh: 2.39, passed: 328360, failed: 0, P: 0.6286, R: 0.9758, F1: 0.7646 },
};
const WGS = {
  Strelka2: { P: 0.8326, R: 0.9813, F1: 0.9009 }, Octopus: { P: 0.8005, R: 0.9838, F1: 0.8827 },
  GATK: { P: 0.7766, R: 0.9837, F1: 0.868 }, SAMtools: { P: 0.7722, R: 0.9754, F1: 0.862 },
  FreeBayes: { P: 0.7394, R: 0.9748, F1: 0.8409 },
};
const ORDER = Object.keys(C20);

// ---- F1 against its own precision and recall, with a per-row rounding budget
const f1 = (p, r) => (2 * p * r) / (p + r);
const window4 = (p, r) => { let lo = Infinity, hi = -Infinity; for (const dp of [-5e-5, 5e-5]) for (const dr of [-5e-5, 5e-5]) { const v = f1(p + dp, r + dr); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
const f1rows = [];
for (const [set, tag] of [[C20, 'chr20'], [WGS, 'WGS']]) for (const [name, v] of Object.entries(set)) {
  const got = f1(v.P, v.R), [lo, hi] = window4(v.P, v.R), half = (hi - lo) / 2;
  f1rows.push({ tag, name, got, printed: v.F1, z: (v.F1 - got) / half, inside: v.F1 >= lo - 5e-5 && v.F1 <= hi + 5e-5 });
}

// ---- integer splits a printed ratio allows
function splits(total, ratio, dp = 2) {
  const ok = [];
  for (let a = 0; a <= total; a++) { const b = total - a; if (b > 0 && Math.abs(+(a / b).toFixed(dp) - ratio) < 1e-9) ok.push(a); }
  return ok;
}
const indelSplit = Object.fromEntries(ORDER.map((n) => { const s = splits(C20[n].ind, C20[n].indel); return [n, s.length ? [s[0], s[s.length - 1]] : null]; }));
function titvSplit(snv, ratio) { const ok = []; for (let tv = 1; tv < snv; tv++) if (Math.abs(+((snv - tv) / tv).toFixed(2) - ratio) < 1e-9) ok.push(tv); return [ok[0], ok[ok.length - 1]]; }
const tiSplit = Object.fromEntries(ORDER.map((n) => [n, titvSplit(C20[n].snp, C20[n].titv)]));

// ---- the truth set each caller's own numbers imply, from its SNV + indel count
const implied = Object.fromEntries(ORDER.map((n) => [n, ((C20[n].snp + C20[n].ind) * C20[n].P) / C20[n].R]));
const AGREE = ['Octopus', 'VarScan2', 'SAMtools'];
const T = AGREE.reduce((a, n) => a + implied[n], 0) / AGREE.length;
const spread = (Math.max(...AGREE.map((n) => implied[n])) - Math.min(...AGREE.map((n) => implied[n]))) / T;
const calls = Object.fromEntries(ORDER.map((n) => [n, (T * C20[n].R) / C20[n].P]));
const impliedIndels = Object.fromEntries(ORDER.map((n) => [n, calls[n] - C20[n].snp]));

// ---- a scaffold VCF that reproduces one caller's printed summary row, read back by the real parser
function scaffold({ snv, ti, ins, del, other, hetHom }) {
  const L = ['##fileformat=VCFv4.2', '##contig=<ID=chr20,length=64444167>', '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE'];
  const total = snv + ins + del + other, nHet = Math.round((total * hetHom) / (1 + hetHom));
  let pos = 1000, k = 0;
  const row = (ref, alt) => { k++; L.push(`chr20\t${(pos += 7)}\t.\t${ref}\t${alt}\t60\tPASS\t.\tGT\t${k <= nHet ? '0/1' : '1/1'}`); };
  for (let i = 0; i < ti; i++) row('A', 'G');
  for (let i = 0; i < snv - ti; i++) row('A', 'C');
  for (let i = 0; i < ins; i++) row('A', 'ATG');
  for (let i = 0; i < del; i++) row('ATG', 'A');
  for (let i = 0; i < other; i++) row('AT', 'GC');
  return L.join('\n');
}
function readBack(text) { const v = new VcfStats(); v.push(text); v.end(); return v.result(); }
const GATKmid = Math.round((tiSplit.GATK[0] + tiSplit.GATK[1]) / 2);
const gatkVcf = scaffold({ snv: C20.GATK.snp, ti: C20.GATK.snp - GATKmid, ins: indelSplit.GATK[0], del: C20.GATK.ind - indelSplit.GATK[0], other: C20.GATK.passed - C20.GATK.snp - C20.GATK.ind, hetHom: C20.GATK.hh });
const G = readBack(gatkVcf);

// ---- figures
const X = ORDER.map((_, i) => i + 1);
const fig1 = chart({
  title: 'The truth set each caller’s own numbers imply', width: 560, height: 300,
  xLabel: 'caller', yLabel: 'variants in the truth set',
  xTicks: X, xFmt: (v) => (ORDER[v - 1] ?? '').slice(0, 9),
  series: [{ name: 'n × precision ÷ recall', x: X, y: ORDER.map((n) => implied[n]), kind: 'dots', size: 4 }],
  yDomain: [60000, 90000],
  hlines: [{ y: T, text: `${Math.round(T).toLocaleString('en')} (three callers agree)` }],
  desc: 'The number of true variants implied by each caller precision, recall and SNV plus indel count. Octopus, VarScan2 and SAMtools land within 0.6 per cent of 82,579; DeepVariant, GATK and FreeBayes fall well below.',
});

const fig2 = chart({
  title: 'Indels printed, and indels the same table requires', width: 560, height: 300,
  xLabel: 'caller', yLabel: 'indels (log scale)',
  xTicks: X, xFmt: (v) => (ORDER[v - 1] ?? '').slice(0, 9),
  series: [
    { name: 'printed', x: X, y: ORDER.map((n) => Math.log10(C20[n].ind)), kind: 'dots', size: 4 },
    { name: 'implied by the shared truth set', x: X, y: ORDER.map((n) => Math.log10(Math.max(1, impliedIndels[n]))), kind: 'dots', size: 4, colour: 'var(--c-tools)' },
  ],
  yDomain: [2, 5], yTicks: [2, 3, 4, 5], yFmt: (v) => (10 ** v).toLocaleString('en'),
  desc: 'Printed indel counts against the counts the shared truth set requires. For four callers the two agree; GATK prints 275 where about 19,100 are needed and DeepVariant prints 346 where about 17,700 are needed.',
});

const fz = f1rows.map((r, i) => i + 1);
const fig3 = chart({
  title: 'Every printed F1 reproduces from its own precision and recall', width: 560, height: 280,
  xLabel: 'row of the two performance tables', yLabel: 'printed − computed, in rounding windows',
  series: [{ name: 'chr20', x: fz.filter((_, i) => f1rows[i].tag === 'chr20'), y: f1rows.filter((r) => r.tag === 'chr20').map((r) => r.z), kind: 'dots', size: 4 },
    { name: 'whole genome', x: fz.filter((_, i) => f1rows[i].tag === 'WGS'), y: f1rows.filter((r) => r.tag === 'WGS').map((r) => r.z), kind: 'dots', size: 4, colour: 'var(--c-tools)' }],
  yDomain: [-1.3, 1.3], hlines: [{ y: 1, text: 'edge of the window' }, { y: -1, text: '' }],
  desc: 'All eleven printed F1 scores sit inside the window that rounding precision and recall to four decimals allows, so the F1 column is a control that passes.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'truth', figure(fig1, "Figure 2. Each caller's own precision, recall and SNV-plus-indel count imply a size for the truth set they were all scored against. Three of the six agree to better than a per cent; the three that do not are the three whose indel counts are in question."));
md = inject(md, 'indels', figure(fig2, 'Figure 3. Printed indel counts (dark) against the counts each caller would need for its own precision and recall to be consistent with the shared truth set (blue). Log scale.'));
md = inject(md, 'f1', figure(fig3, 'Figure 1. The control check. For each of the eleven rows of the two performance tables, the printed F1 minus the F1 computed from the same row, divided by half the width of the window that four-decimal rounding allows. Every row is inside its window.'));
fs.writeFileSync(ART, md);

console.log('F1 rows'); for (const r of f1rows) console.log(` ${r.tag} ${r.name.padEnd(12)} computed ${r.got.toFixed(6)} printed ${r.printed} z ${r.z.toFixed(2)} ${r.inside ? 'inside' : 'OUTSIDE'}`);
console.log('indel splits', JSON.stringify(indelSplit));
console.log('Ti/Tv splits (transversions)', JSON.stringify(tiSplit));
console.log('record totals vs SNV+indel');
for (const n of ORDER) if (C20[n].passed) console.log(` ${n.padEnd(12)} passed ${C20[n].passed} SNV+indel ${C20[n].snp + C20[n].ind} residual ${C20[n].passed - C20[n].snp - C20[n].ind} (${(100 * (C20[n].passed - C20[n].snp - C20[n].ind) / C20[n].passed).toFixed(2)}%)`);
console.log('implied truth set', Object.fromEntries(ORDER.map((n) => [n, Math.round(implied[n])])), 'mean of three', T.toFixed(0), 'spread', (100 * spread).toFixed(2) + '%');
console.log('implied evaluated calls', Object.fromEntries(ORDER.map((n) => [n, Math.round(calls[n])])));
console.log('implied indels', Object.fromEntries(ORDER.map((n) => [n, Math.round(impliedIndels[n])])));
console.log('GATK: implied calls', calls.GATK.toFixed(0), 'vs printed passed', C20.GATK.passed, 'gap', (100 * (calls.GATK - C20.GATK.passed) / C20.GATK.passed).toFixed(2) + '%');
console.log('Octopus In/Del from its own insertion and deletion counts', (C20.Octopus.ins / C20.Octopus.del).toFixed(4), 'sum', C20.Octopus.ins + C20.Octopus.del, 'printed total', C20.Octopus.ind);
console.log('scaffold read back: records', G.records, 'byType', JSON.stringify(G.byType), 'Ti/Tv', (G.ti / G.tv).toFixed(4), 'In/Del', (G.byType.insertion / G.byType.deletion).toFixed(4), 'het/hom', (G.samples[0].het / G.samples[0].homAlt).toFixed(4));
console.log('varType spot checks:', varType('A', 'G'), varType('A', 'ATG'), varType('ATG', 'A'), varType('AT', 'GC'), isTransition('A', 'G'), isTransition('A', 'C'));
console.log('figure bytes', fig1.length, fig2.length, fig3.length);
