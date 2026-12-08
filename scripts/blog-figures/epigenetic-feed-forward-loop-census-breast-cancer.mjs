// Figures for src/blog/discoveries/epigenetic-feed-forward-loop-census-breast-cancer.md, made with the maths of the
// Gene network viewer (src/lib/sci/sbnet.ts: parseSIF, ffls, mutual, degrees, components, summary, rng).
// Run: node scripts/blog-figures/epigenetic-feed-forward-loop-census-breast-cancer.mjs
import fs from 'node:fs';
import { parseSIF, ffls, mutual, degrees, components, summary, rng } from '../../src/lib/sci/sbnet.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/epigenetic-feed-forward-loop-census-breast-cancer.md', import.meta.url);

// Counts printed in Okano et al. (2025), Cells 14(16): 1235, doi:10.3390/cells14161235 (CC BY 4.0).
// Hypomethylated network: 99 genes, 637 TF-GENE, 127 TF-MIR, 199 MIR-GENE, 93 MIR-TF pairs.
// Hypermethylated network: 53 genes, 195 TF-GENE, 67 TF-MIR, 108 MIR-GENE, 76 MIR-TF pairs.
// 25 master-regulator transcription factors (11 down + 14 up). The number of miRNAs in each network is not printed:
// it is OUR free parameter M below.
const NET = {
  hypo: { G: 99, TF: 25, TG: 637, TM: 127, MG: 199, MT: 93 },
  hyper: { G: 53, TF: 25, TG: 195, TM: 67, MG: 108, MT: 76 },
};
const OBS = { tf: 110, mir: 43, comp: 5 };

// Expected number of feed-forward loops when the same numbers of pairs are wired at random between the same nodes.
// For a top node class with E_top pairs into the middle class:  E = E_top * E_TG * E_MG / (N_TF * M * N_G).
const Efl = (n, M, kind) => ((kind === 'tf' ? n.TM : n.MT) * n.TG * n.MG) / (n.TF * M * n.G);
const Ecomp = (n, M) => (n.TM * n.MT * n.TG * n.MG) / (n.TF * n.TF * M * M * n.G);
const totTf = (M) => Efl(NET.hypo, M, 'tf') + Efl(NET.hyper, M, 'tf');
const totMir = (M) => Efl(NET.hypo, M, 'mir') + Efl(NET.hyper, M, 'mir');
const totComp = (M) => Ecomp(NET.hypo, M) + Ecomp(NET.hyper, M);

// The miRNA count that reproduces the published 110 TF-mediated loops by chance alone.
let lo = 1, hi = 2000;
for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; totTf(m) > OBS.tf ? (lo = m) : (hi = m); }
const MFIT = (lo + hi) / 2;

// ---- random wiring, counted with the tool's own ffls() and mutual()
function wire(n, M, seed) {
  const r = rng(seed), T = [], Mi = [], G = [];
  for (let i = 1; i <= n.TF; i++) T.push('TF' + i);
  for (let i = 1; i <= M; i++) Mi.push('miR' + i);
  for (let i = 1; i <= n.G; i++) G.push('G' + i);
  const lines = [], used = new Set();
  const pick = (A, B, k, word) => { let c = 0; while (c < k) { const a = A[Math.floor(r() * A.length)], b = B[Math.floor(r() * B.length)], key = a + '>' + b; if (used.has(key)) continue; used.add(key); lines.push(`${a}\t${word}\t${b}`); c++; } };
  pick(T, G, n.TG, 'activates'); pick(T, Mi, n.TM, 'activates'); pick(Mi, G, n.MG, 'represses'); pick(Mi, T, n.MT, 'represses');
  return parseSIF(lines.join('\n'));
}
const cls = (f) => (f.x.startsWith('TF') && f.y.startsWith('miR') ? 'tf' : f.x.startsWith('miR') && f.y.startsWith('TF') ? 'mir' : 'other');
function census(M, seed) {
  let tf = 0, mir = 0, comp = 0;
  for (const key of ['hypo', 'hyper']) {
    const net = wire(NET[key], M, seed * 1000 + (key === 'hypo' ? 1 : 2));
    const mut = new Set(mutual(net).map((x) => [x.a, x.b].sort().join('|')));
    for (const f of ffls(net)) {
      const c = cls(f);
      if (c === 'tf') { tf++; if (mut.has([f.x, f.y].sort().join('|'))) comp++; } else if (c === 'mir') mir++;
    }
  }
  return { tf, mir, comp };
}
const RUNS = 40, cloud = [];
for (let s = 1; s <= RUNS; s++) cloud.push(census(Math.round(MFIT), s));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const CL = { tf: [mean(cloud.map((c) => c.tf)), sd(cloud.map((c) => c.tf))], mir: [mean(cloud.map((c) => c.mir)), sd(cloud.map((c) => c.mir))], comp: [mean(cloud.map((c) => c.comp)), sd(cloud.map((c) => c.comp))] };

// Checks across a range of miRNA counts, to show the analytic curve is what the tool counts.
const MS = [40, 55, 69, 90, 120];
const grid = MS.map((M) => { const r = [1, 2, 3, 4, 5, 6].map((s) => census(M, 100 + s)); return { M, tf: mean(r.map((x) => x.tf)), mir: mean(r.map((x) => x.mir)) }; });

// ---- the seven feed-forward loops the paper names, written as SIF with only the links it states a sign for
const NAMED = `# Signs as stated in the Discussion of Okano et al. (2025). Links the paper leaves unsigned are left out.
AR\trepresses\tmiR-137
AR\tactivates\tSKI
miR-137\trepresses\tSKI
TEAD4\tactivates\tmiR-3662
miR-3662\trepresses\tPRDM5
miR-4434\trepresses\tASF1A
EBF1\tregulates\tASF1A
miR-429\trepresses\tERG`;
const named = parseSIF(NAMED);
const F = ffls(named), SUM = summary(named), COMP = components(named);

// ---- figures
const MM = Array.from({ length: 160 }, (_, i) => 20 + i * 1.25);
const fig1 = chart({
  title: 'Loops expected from the pair counts alone',
  xLabel: 'miRNAs in the network (not printed in the paper)', yLabel: 'feed-forward loops',
  series: [
    { name: 'TF-mediated, random wiring', x: MM, y: MM.map(totTf) },
    { name: 'miRNA-mediated, random wiring', x: MM, y: MM.map(totMir) },
    { name: 'tool count, TF-mediated', x: grid.map((g) => g.M), y: grid.map((g) => g.tf), kind: 'dots', size: 3, colour: 'var(--c-blog)' },
    { name: 'tool count, miRNA-mediated', x: grid.map((g) => g.M), y: grid.map((g) => g.mir), kind: 'dots', size: 3, colour: 'var(--c-tools)' },
  ],
  xDomain: [20, 220], yDomain: [0, 320],
  hlines: [{ y: OBS.tf, text: 'published 110' }, { y: OBS.mir, text: 'published 43' }],
  vlines: [{ x: MFIT, text: `${MFIT.toFixed(0)} miRNAs` }],
  desc: 'Expected feed-forward loop counts under random wiring fall as one over the number of miRNAs. The published 110 TF-mediated loops are matched at about 69 miRNAs, where the expected number of miRNA-mediated loops is about 87 against the published 43.',
});

const shares = Array.from({ length: 101 }, (_, i) => i / 100);
const ratioLine = shares.map((w) => (w * Efl(NET.hypo, 1, 'tf') + (1 - w) * Efl(NET.hyper, 1, 'tf')) / (w * Efl(NET.hypo, 1, 'mir') + (1 - w) * Efl(NET.hyper, 1, 'mir')));
const fig2 = chart({
  title: 'The ratio of the two loop classes', width: 560, height: 280,
  xLabel: 'share of the loops coming from the hypomethylated network', yLabel: 'TF-mediated ÷ miRNA-mediated',
  series: [{ name: 'random wiring', x: shares, y: ratioLine }],
  yDomain: [0.6, 2.8],
  hlines: [{ y: OBS.tf / OBS.mir, text: 'published 110 ÷ 43 = 2.56' }, { y: NET.hypo.TM / NET.hypo.MT, text: '127 ÷ 93 = 1.37' }, { y: NET.hyper.TM / NET.hyper.MT, text: '67 ÷ 76 = 0.88' }],
  desc: 'Under random wiring the ratio of TF-mediated to miRNA-mediated feed-forward loops equals the ratio of the two kinds of TF-miRNA pair, so it can only lie between 0.88 and 1.37 whatever the node counts. The published ratio is 2.56.',
});

const fig3 = chart({
  title: `${RUNS} random networks at the paper's own pair counts`, width: 560, height: 300,
  xLabel: 'TF-mediated loops', yLabel: 'miRNA-mediated loops',
  series: [
    { name: 'random wiring (tool count)', x: cloud.map((c) => c.tf), y: cloud.map((c) => c.mir), kind: 'dots', size: 3 },
    { name: 'published census', x: [OBS.tf], y: [OBS.mir], kind: 'dots', size: 5, colour: 'var(--ink)' },
    { name: "Figure 5's count", x: [OBS.tf], y: [11], kind: 'dots', size: 5, colour: 'var(--muted)' },
  ],
  desc: 'Forty random networks wired with the paper own pair counts give between about 100 and 120 TF-mediated and 70 to 100 miRNA-mediated loops. The published pair, 110 and 43, sits well below the cloud in the miRNA-mediated direction.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'expected', figure(fig1, `Figure 1. Feed-forward loops expected when the paper's own numbers of regulatory pairs are wired at random between the same classes of node, against the number of miRNAs in the network (which the paper does not print). Curves are the closed form; dots are counts made by the Gene network viewer's own ffls() on random networks. Horizontal lines are the published counts.`));
md = inject(md, 'ratio', figure(fig2, `Figure 2. Under random wiring the ratio of the two loop classes is fixed by the two kinds of TF-miRNA pair alone, so it must lie between 0.88 and 1.37 however many TFs, miRNAs or genes there are. The published ratio, 2.56, is outside that interval.`));
md = inject(md, 'cloud', figure(fig3, `Figure 3. Each dot is one random network built from the paper's own pair counts with 69 miRNAs and counted by the tool. The published pair (110, 43) and the count in the caption of the paper's Figure 5 (110, 11) are both well below the cloud.`));
fs.writeFileSync(ART, md);

console.log('M fit', MFIT.toFixed(2));
console.log('analytic tf', totTf(MFIT).toFixed(1), 'mir', totMir(MFIT).toFixed(1), 'comp', totComp(MFIT).toFixed(2));
console.log('tool cloud tf', CL.tf.map((x) => x.toFixed(1)).join(' +- '), 'mir', CL.mir.map((x) => x.toFixed(1)).join(' +- '), 'comp', CL.comp.map((x) => x.toFixed(2)).join(' +- '));
console.log('grid', JSON.stringify(grid));
console.log('named network:', JSON.stringify(SUM), 'components', COMP.length, JSON.stringify(COMP));
console.log('FFLs found in the named network:', JSON.stringify(F));
console.log('mutual pairs:', JSON.stringify(mutual(named)));
console.log('degrees:', degrees(named).filter((d) => d.total > 2).map((d) => `${d.node} in${d.inD} out${d.outD}`).join(', '));
console.log('coefficients: hypo tf', Efl(NET.hypo, 1, 'tf').toFixed(1), 'hyper tf', Efl(NET.hyper, 1, 'tf').toFixed(1), 'hypo mir', Efl(NET.hypo, 1, 'mir').toFixed(1), 'hyper mir', Efl(NET.hyper, 1, 'mir').toFixed(1));
console.log('comp coefficients', Ecomp(NET.hypo, 1).toFixed(0), Ecomp(NET.hyper, 1).toFixed(0));
console.log('figure bytes', fig1.length, fig2.length, fig3.length);
