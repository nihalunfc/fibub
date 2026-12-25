// Figures for src/blog/discoveries/quail-coi-bsabi-rflp-637-213-fragment-coordinate-audit.md, made with the maths
// of the Restriction digest simulator (src/lib/sci/digest.ts) and the Gel band sizer (src/lib/sci/gelsize.ts).
// Run: node scripts/blog-figures/quail-coi-bsabi-rflp-637-213-fragment-coordinate-audit.mjs
import fs from 'node:fs';
import { parseEnzyme, cuts, fragments, migration, rcSite } from '../../src/lib/sci/digest.ts';
import { fit, sizeAt } from '../../src/lib/sci/gelsize.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/quail-coi-bsabi-rflp-637-213-fragment-coordinate-audit.md', import.meta.url);

// ---- Numbers from the paper (Dey, Sastry and Singh 2025, Birds 6(2): 28, CC BY 4.0) ----
const P = {
  amplicon: 850, cutAt: 637, big: 637, small: 213,
  site: 'GATNN<>NNATC', mitoCQ: 16696, mitoJQ: 16698, sitePresent: 7200, sitePair: [7192, 7201], jqPos: 7201,
  gelDigest: 2.5, gelPcr: 1.5,
};

// ---- The enzyme as the tool reads it ----
const bsaBI = parseEnzyme('BsaBI GATNN^NNATC');
const blunt = bsaBI.cut === bsaBI.bottom;
const selfRc = rcSite(bsaBI.site) === bsaBI.site;
const specified = [...bsaBI.site].map((b, i) => ({ i: i + 1, b, fixed: b !== 'N' }));

// ---- Coordinate reconciliation ----
// A blunt cut after amplicon base 637 puts the 10-base site on amplicon bases 633 to 642.
const siteStart = P.cutAt - bsaBI.cut + 1, siteEnd = siteStart + bsaBI.site.length - 1;
const offset = P.sitePair[0] - siteStart;                   // mitogenome base of amplicon base 0
const coxStart = offset + 1;                                 // mitogenome base of COX1 base 1
const siteEndMito = siteEnd + offset;                        // should equal the paper's 7201
const cutMito = P.cutAt + offset;                            // mitogenome base just before the cut
const diagInAmplicon = P.sitePresent - offset;               // amplicon base of mitogenome 7200
const diagSitePos = diagInAmplicon - siteStart + 1;          // which of the 10 site bases that is
const jqShift = P.mitoJQ - P.mitoCQ;                         // the two mitogenomes differ by 2 bases

// ---- A made-up 850 bp amplicon carrying exactly one BsaBI site at 633-642 ----
const BASES = 'ACGT';
let s = 637213 >>> 0;
const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const build = () => {
  let seq = '';
  for (let i = 0; i < P.amplicon; i++) seq += BASES[Math.floor(rnd() * 4)];
  const core = 'GAT' + seq.slice(siteStart + 2, siteStart + 6) + 'ATC'; // GATNNNNATC with random middle
  return seq.slice(0, siteStart - 1) + core + seq.slice(siteEnd);
};
let cq = build(), tries = 1;
while (cuts(cq, bsaBI, false).length !== 1) { cq = build(); tries++; }
const cqCuts = cuts(cq, bsaBI, false);
const cqFrags = fragments(cq.length, cqCuts.map((pos) => ({ pos, enz: 'BsaBI' })), false);
// The Japanese Quail version: the single base at amplicon 641 (mitogenome 7200) is C, not T.
const jq = cq.slice(0, diagInAmplicon - 1) + 'C' + cq.slice(diagInAmplicon);
const jqCuts = cuts(jq, bsaBI, false);
const jqFrags = fragments(jq.length, jqCuts.map((pos) => ({ pos, enz: 'BsaBI' })), false);

// ---- Which single-base changes inside the site abolish the cut? ----
const scan = specified.map(({ i, b, fixed }) => {
  const at = siteStart + i - 1;
  let kills = 0;
  for (const nb of BASES) {
    if (nb === cq[at - 1]) continue;
    const v = cq.slice(0, at - 1) + nb + cq.slice(at);
    if (cuts(v, bsaBI, false).length === 0) kills++;
  }
  return { i, b, fixed, kills, base: cq[at - 1] };
});
const blindTo = scan.reduce((a, r) => a + (3 - r.kills), 0);

// ---- How often does GATNNNNATC turn up by chance? ----
const freq = (gc) => { const g = gc / 2, a = (1 - gc) / 2; return g * a * a * a * a * g; }; // G,A,T,A,T,C
const pUniform = freq(0.5), pAt = freq(0.324);
const expected = (L, p) => Math.max(0, L - bsaBI.site.length + 1) * p;
const pois = (n, lam) => { let lg = 0; for (let i = 2; i <= n; i++) lg += Math.log(i); return Math.exp(n * Math.log(lam) - lam - lg); };
const lamAmp = expected(P.amplicon, pUniform), lamMito = expected(P.mitoCQ, pUniform);
const twoPlus = 1 - pois(0, lamAmp) - pois(1, lamAmp);
const lamAmpAt = expected(P.amplicon, pAt), lamMitoAt = expected(P.mitoCQ, pAt);

// ---- The virtual gel, and reading the band sizes back with the Gel band sizer ----
const LADDER = [100, 200, 300, 400, 500, 650, 850, 1000, 1500, 2000, 3000];
const mig = (bp) => migration(bp, Math.min(...LADDER), Math.max(...LADDER));
const ladderRows = LADDER.map((bp) => ({ bp, d: mig(bp) }));
const gelFit = fit(ladderRows.map((r) => r.d), ladderRows.map((r) => r.bp), 'cubic');
const readBack = [P.small, P.big, P.amplicon].map((bp) => ({ bp, d: +mig(bp).toFixed(4), read: sizeAt(gelFit, mig(bp)) }));
const gapBigVsUncut = mig(P.big) - mig(P.amplicon);
// How much a 1 % of a lane measuring error costs, read through the same calibration.
const sens = [P.small, P.big, P.amplicon].map((bp) => {
  const d = mig(bp), a = sizeAt(gelFit, d - 0.01).size, b = sizeAt(gelFit, d + 0.01).size;
  return { bp, plus: +(a - bp).toFixed(1), minus: +(b - bp).toFixed(1), pc: +(100 * (a / bp - 1)).toFixed(1) };
});

// ---- Charts ----
const sizes = Array.from({ length: 121 }, (_, i) => 100 * Math.pow(30, i / 120));
const fig1 = chart({
  title: 'Where the three bands land in the lane', xLabel: 'Fragment size (bp, log scale)', yLabel: 'Distance down the lane (0 = well)',
  series: [{ name: '', noLegend: true, kind: 'line', x: sizes.map((b) => Math.log10(b)), y: sizes.map((b) => +mig(b).toFixed(4)) }],
  xDomain: [2, Math.log10(3000)], yDomain: [0, 1], yReverse: true,
  xTicks: [100, 200, 300, 500, 850, 1500, 3000].map((b) => Math.log10(b)), xFmt: (v) => String(Math.round(10 ** v)),
  vlines: [{ x: Math.log10(P.small), text: '213' }, { x: Math.log10(P.big), text: '637', left: true }, { x: Math.log10(P.amplicon), text: '850', dy: 14 }],
  desc: `Relative migration against fragment size on a gel read between a 100 and 3000 bp ladder. The uncut 850 bp band and the 637 bp band are only ${(100 * gapBigVsUncut).toFixed(1)} per cent of the lane apart.`,
  height: 280,
});

const fig2 = chart({
  title: 'Single-base changes that stop BsaBI cutting', xLabel: 'Position in the 10-base recognition site', yLabel: 'Changes that abolish the cut (of 3)',
  series: [{ name: '', noLegend: true, kind: 'dots', x: scan.map((r) => r.i), y: scan.map((r) => r.kills), size: 5 }],
  xDomain: [0.5, 10.5], yDomain: [-0.3, 3.4], xTicks: scan.map((r) => r.i),
  xFmt: (v) => `${bsaBI.site[v - 1]}${v}`,
  desc: `All three possible substitutions abolish the cut at the six specified bases of GATNNNNATC, and none of the twelve substitutions at the four N positions does.`,
  height: 275,
});

const lens = Array.from({ length: 80 }, (_, i) => 200 + i * 220);
const fig3 = chart({
  title: 'Expected BsaBI sites by sequence length', xLabel: 'Sequence length (bases)', yLabel: 'Expected number of sites',
  series: [
    { name: 'Equal base frequencies', kind: 'line', x: lens, y: lens.map((L) => +expected(L, pUniform).toFixed(4)) },
    { name: '32.4 % GC', kind: 'line', x: lens, y: lens.map((L) => +expected(L, pAt).toFixed(4)) },
  ],
  xDomain: [200, 17000], yDomain: [0, 7],
  vlines: [{ x: P.amplicon, text: '850 bp amplicon' }, { x: P.mitoCQ, text: 'whole mitogenome', left: true, dy: 14 }],
  desc: `GATNNNNATC has six specified bases, so it is expected about ${lamAmp.toFixed(2)} times in 850 bases and ${lamMito.toFixed(1)} times in a 16,696 base mitogenome at equal base frequencies.`,
  height: 275,
});

console.log(JSON.stringify({
  enzyme: { ...bsaBI, blunt, selfRc, fixed: specified.filter((x) => x.fixed).map((x) => `${x.b}${x.i}`) },
  coords: { siteStart, siteEnd, offset, coxStart, siteEndMito, cutMito, diagInAmplicon, diagSitePos, jqShift },
  seq: { tries, cqCuts, cqFrags: cqFrags.map((f) => f.size), jqCuts, jqFrags: jqFrags.map((f) => f.size), head: cq.slice(siteStart - 6, siteEnd + 5), diagBase: cq[diagInAmplicon - 1] },
  scan, blindTo,
  freq: { pUniform: +(1 / pUniform).toFixed(0), pAt: +(1 / pAt).toFixed(0), lamAmp: +lamAmp.toFixed(3), lamMito: +lamMito.toFixed(2), lamAmpAt: +lamAmpAt.toFixed(3), lamMitoAt: +lamMitoAt.toFixed(2), twoPlus: +(100 * twoPlus).toFixed(2), onlyOne: +(100 * pois(1, lamAmp)).toFixed(1) },
  gel: { mig213: +mig(213).toFixed(3), mig637: +mig(637).toFixed(3), mig850: +mig(850).toFixed(3), gap: +(100 * gapBigVsUncut).toFixed(1), r2: +gelFit.r2.toFixed(5), readBack: readBack.map((r) => ({ bp: r.bp, read: +r.read.size.toFixed(1) })), sens },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gel', figure(fig1, `Figure 1. Relative migration against fragment size for a gel read between a 100 bp and a 3,000 bp ladder band, from the Restriction digest simulator's gel model. The cut 637 bp band and the uncut 850 bp band sit only ${(100 * gapBigVsUncut).toFixed(1)} % of the lane apart, while the 213 bp band is far below both.`));
  md = inject(md, 'scan', figure(fig2, 'Figure 2. For each of the ten bases of GATNNNNATC, how many of the three possible substitutions stop the enzyme cutting, worked out by running the digest on all thirty variants of a made-up 850 bp amplicon.'));
  md = inject(md, 'freq', figure(fig3, 'Figure 3. How often a six-specified-base site like GATNNNNATC is expected by chance, against sequence length, at equal base frequencies and at the 32.4 % GC the paper reports for this animal.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
