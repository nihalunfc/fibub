// Figures for src/blog/discoveries/mhorr-gazelle-ex-situ-herd-effective-population-size-inbreeding-vs-sex-ratio.md.
// Maths: src/lib/sci/nesize.ts (the Effective population size tool: neSexRatio = 4NmNf/(Nm+Nf), neFamily = (4N-2)/(Vk+2)),
// plus Delta F = 1/(2Ne) and F = 1 - (1 - Delta F)^t, the standard drift relations quoted in the tool's guide.
// Inputs: Dominguez, Gutierrez, Moreno and Cervantes (2026), BMC Zoology, doi:10.1186/s40850-026-00264-4 (CC BY 4.0):
// 87 living animals (25 males, 62 females) at Almeria on 31 Dec 2024; Ne from individual increase in inbreeding 13.2 and from
// individual increase in coancestry 12.1; average inbreeding 0.28; equivalent complete generations 8.72; generation interval 5.87 y;
// typical breeding herd 1 male with 4 to 8 females.
// Run: node scripts/blog-figures/mhorr-gazelle-ex-situ-herd-effective-population-size-inbreeding-vs-sex-ratio.mjs
import fs from 'node:fs';
import { neSexRatio, neFamily } from '../../src/lib/sci/nesize.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mhorr-gazelle-ex-situ-herd-effective-population-size-inbreeding-vs-sex-ratio.md', import.meta.url);
const NM = 25, NF = 62, N = NM + NF, NEI = 13.2, NEC = 12.1, F = 0.28, T = 8.72, GI = 5.87;
const dF = (ne) => 1 / (2 * ne);
const Fat = (ne, t) => 1 - (1 - dF(ne)) ** t;

const ms = Array.from({ length: 62 }, (_, i) => i + 1);
const fig1 = chart({
  title: 'Effective size from sex ratio, with 62 breeding females',
  xLabel: 'Breeding males', yLabel: 'Ne = 4NmNf / (Nm + Nf)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: ms, y: ms.map((m) => +neSexRatio(m, NF).toFixed(2)) },
    { name: '', noLegend: true, kind: 'dots', x: [NM], y: [+neSexRatio(NM, NF).toFixed(2)], size: 5, colour: 'var(--ink)', label: { text: '25 males: 71', dx: 8, dy: 14 } },
  ],
  xDomain: [0, 62], yDomain: [0, 130],
  hlines: [{ y: NEI, text: 'paper, from inbreeding: 13.2' }],
  desc: 'The sex-ratio effective size for 62 breeding females as the number of breeding males grows. With the 25 males in the living herd it is 71.3; the pedigree-based effective size of 13.2 corresponds to only about 3.5 breeding males.',
  height: 275,
});
const ts = Array.from({ length: 31 }, (_, i) => i * 0.5);
const fig2 = chart({
  title: 'Inbreeding after t equivalent generations, for three Ne values',
  xLabel: 'Equivalent complete generations', yLabel: 'Average inbreeding F',
  series: [
    { name: 'Ne 71.3 (sex ratio)', kind: 'line', x: ts, y: ts.map((t) => +Fat(neSexRatio(NM, NF), t).toFixed(4)) },
    { name: 'Ne 13.2', kind: 'line', x: ts, y: ts.map((t) => +Fat(NEI, t).toFixed(4)) },
    { name: 'Ne 12.1', kind: 'line', x: ts, y: ts.map((t) => +Fat(NEC, t).toFixed(4)), dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: [T], y: [F], size: 5, colour: 'var(--ink)', label: { text: 'herd: F 0.28 at 8.72', dx: -8, dy: -10, anchor: 'end' } },
  ],
  xDomain: [0, 15], yDomain: [0, 0.6],
  desc: 'Predicted average inbreeding against equivalent generations for effective sizes 71.3, 13.2 and 12.1. The herd, at 8.72 equivalent generations and F 0.28, lies on the 13.2 curve and far above the 71.3 curve.',
  height: 275,
});

const fromFt = 1 - (1 - F) ** (1 / T);
const out = {
  neSex: +neSexRatio(NM, NF).toFixed(2), ratioSexToN: +(neSexRatio(NM, NF) / N).toFixed(3), ratioNeiToN: +(NEI / N).toFixed(3),
  dFsex: +dF(neSexRatio(NM, NF)).toFixed(5), dFnei: +dF(NEI).toFixed(5), dFnec: +dF(NEC).toFixed(5),
  F_atT: { sex: +Fat(neSexRatio(NM, NF), T).toFixed(3), nei: +Fat(NEI, T).toFixed(3), nec: +Fat(NEC, T).toFixed(3) },
  dFfromFt: +fromFt.toFixed(5), NeFromFt: +(1 / (2 * fromFt)).toFixed(2),
  F_15: { nei: +Fat(NEI, 15).toFixed(3), nec: +Fat(NEC, 15).toFixed(3) }, years15: +(15 * GI).toFixed(1), yearsT: +(T * GI).toFixed(1),
  dFperYear: +(dF(NEI) / GI).toFixed(5),
  herd: [4, 6, 8].map((f) => +neSexRatio(1, f).toFixed(2)),
  malesFor132: +(NEI * NF / (4 * NF - NEI)).toFixed(2),
  VkImplied: +((4 * N - 2) / NEI - 2).toFixed(1), checkNe: +neFamily(N, (4 * N - 2) / NEI - 2).toFixed(2),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sex', figure(fig1, 'Figure 1. How the number of breeding males sets the effective size when 62 females breed. The 25 males counted in the herd would give 71; the pedigree figure of 13.2 is what about 3.5 males would give.'));
  md = inject(md, 'drift', figure(fig2, 'Figure 2. Inbreeding predicted by three effective sizes, with the herd\'s own average (dot). The herd has inbred as fast as an Ne of about 13 predicts, five times faster than the headcount suggests.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
