// Figures and every number for src/blog/discoveries/souss-consanguinity-mean-inbreeding-coefficient-leaves-out-distant-cousins.md
// Figure 1 is drawn by the Kinship diagram maker itself (src/lib/sci/kinship.ts + kinship-draw.ts, through the
// shared SVG painter); the kin codes come from the same tool, and the coancestries from the Crossing planner's
// maths (src/lib/sci/pedigree.ts). The X-chromosome recursion at the end is ours, not a tool's.
// Run: node scripts/blog-figures/souss-consanguinity-mean-inbreeding-coefficient-leaves-out-distant-cousins.mjs
import fs from 'node:fs';
import { relations, layout as kinLayout, validate } from '../../src/lib/sci/kinship.ts';
import { drawKinship, diagramSize } from '../../src/lib/sci/kinship-draw.ts';
import { build, coancestry, inbreeding } from '../../src/lib/sci/pedigree.ts';
import { svgPainter } from '../../src/lib/sci/plot.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/souss-consanguinity-mean-inbreeding-coefficient-leaves-out-distant-cousins.md', import.meta.url);

// ---- The paper's Table 1: Dahbi et al. (2024), Egyptian Journal of Medical Human Genetics 25: 27,
// doi:10.1186/s43042-024-00490-w (CC BY 4.0). 520 marriages, with the Fi values the paper assigns.
const CATS = [
  { name: 'Non-consanguineous', n: 372, F: 0, Fshown: '0' },
  { name: 'Double first cousins', n: 1, F: 0.125, Fshown: '0.125' },
  { name: 'First cousins', n: 84, F: 0.0625, Fshown: '0.0625' },
  { name: 'First cousins once removed', n: 15, F: 0.0313, Fshown: '0.0313' },
  { name: 'Second cousins', n: 16, F: 0.0156, Fshown: '0.0156' },
  { name: 'Distant cousins', n: 32, F: 0, Fshown: '< 0.0156' },
];
const SUBTYPES = [
  { code: 'FBD', words: "father's brother's daughter", label: 'Type I', n: 32 },
  { code: 'MZD', words: "mother's sister's daughter", label: 'Type II', n: 17 },
  { code: 'FZD', words: "father's sister's daughter", label: 'Type III', n: 12 },
  { code: 'MBD', words: "mother's brother's daughter", label: 'Type IV', n: 23 },
];
const ALPHA_PAPER = 0.011719423, CONSANG_PAPER = 0.2846, FC_PAPER = 0.1615;

const N = CATS.reduce((a, c) => a + c.n, 0);
const consang = CATS.filter((c) => c.F > 0 || c.name === 'Distant cousins').reduce((a, c) => a + c.n, 0);
const base = CATS.reduce((a, c) => a + c.n * c.F, 0);             // distant cousins at F = 0, as the paper has it
const alphaWith = (Fd) => (base + 32 * Fd) / N;
const alpha0 = alphaWith(0);

// ---- The kin codes, from the Kinship diagram maker itself.
const P = (id, name, sex, parents = []) => ({ id, name, sex, parents });
function cousinKin(kind) {
  const up = kind[0] === 'F' ? 'm' : 'f';                  // the linking parent of Ego
  const sibSex = kind[1] === 'B' ? 'm' : 'f';              // that parent's brother or sister
  const people = [
    P('gf', 'Grandfather', 'm'), P('gm', 'Grandmother', 'f'),
    P('par', up === 'm' ? 'Father' : 'Mother', up, ['gf', 'gm']),
    P('sib', sibSex === 'm' ? 'Uncle' : 'Aunt', sibSex, ['gf', 'gm']),
    P('other', up === 'm' ? 'Mother' : 'Father', up === 'm' ? 'f' : 'm'),
    P('sibsp', sibSex === 'm' ? 'Their wife' : 'Their husband', sibSex === 'm' ? 'f' : 'm'),
    P('ego', 'Ego', 'm', up === 'm' ? ['par', 'other'] : ['other', 'par']),
    P('wife', 'Cousin', 'f', sibSex === 'm' ? ['sibsp', 'sib'] : ['sib', 'sibsp']),
  ];
  // The two parental marriages only: with Ego married to the cousin, the shortest chain to her is the
  // spouse link, so the tool would print W instead of the blood code.
  return { ego: 'ego', people, marriages: [{ a: 'par', b: 'other' }, { a: 'sib', b: 'sibsp' }] };
}
const CODES = SUBTYPES.map((s) => {
  const k = cousinKin(s.code), r = relations(k).get('wife');
  return { ...s, got: r.code, words: r.words, generation: r.generation, affinal: r.affinal, steps: r.steps, problems: validate(k) };
});
// What happens when the cousin marriage itself is entered.
const married = (() => { const k = cousinKin('FBD'); k.marriages.push({ a: 'ego', b: 'wife' }); return relations(k).get('wife'); })();

// ---- Figure 1: the tool's own drawing of the FBD case.
const K1 = cousinKin('FBD');
const L1 = kinLayout(K1);
const R1 = relations(K1);
const dim = diagramSize(L1), W1 = dim.w, H1 = dim.h;
const sp = svgPainter(W1, H1, 'system-ui, sans-serif');
drawKinship(sp, K1, L1, R1, { ink: 'var(--ink)', bg: 'var(--bg)', muted: 'var(--muted)', names: true, codes: true });
const body = String(sp).replace(/^[\s\S]*?<svg[^>]*>\n?/, '').replace(/<\/svg>\s*$/, '');
const fig1 = [
  `<svg class="blog-fig" viewBox="0 0 ${W1} ${H1}" role="img" aria-label="A kinship diagram of a patrilateral parallel cousin marriage: Ego, his father and mother, his father's brother and that brother's wife, and their daughter, labelled FBD by the tool." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  '<title>A patrilateral parallel cousin (FBD), as the tool labels her</title>', body, watermark(W1, H1, 8), '</svg>',
].join('');

// ---- Coancestry of the spouses for each category, from the Crossing planner (= F of their child).
const row = (id, f, m, f0 = 0) => ({ id, female: f, male: m, f0 });
const firstCousins = build([row('GF', null, null), row('GM', null, null), row('A', 'GM', 'GF'), row('B', 'GM', 'GF'),
  row('Aspouse', null, null), row('Bspouse', null, null), row('H', 'Aspouse', 'A'), row('W', 'Bspouse', 'B'),
  row('x1', null, null), row('Y', 'x1', 'W'), row('h1', null, null), row('Z', 'h1', 'H')]);
const doubleFirst = build([row('GF1', null, null), row('GM1', null, null), row('GF2', null, null), row('GM2', null, null),
  row('A', 'GM1', 'GF1'), row('B', 'GM1', 'GF1'), row('C', 'GM2', 'GF2'), row('D', 'GM2', 'GF2'),
  row('H', 'C', 'A'), row('W', 'D', 'B')]);
const halfFirst = build([row('GF', null, null), row('GM1', null, null), row('GM2', null, null),
  row('A', 'GM1', 'GF'), row('B', 'GM2', 'GF'), row('a', null, null), row('b', null, null),
  row('H', 'a', 'A'), row('W', 'b', 'B')]);
const TOOL_F = {
  'First cousins': coancestry(firstCousins, 'H', 'W'),
  'First cousins once removed': coancestry(firstCousins, 'H', 'Y'),
  'Second cousins': coancestry(firstCousins, 'Z', 'Y'),
  'Double first cousins': coancestry(doubleFirst, 'H', 'W'),
  'Uncle and niece': coancestry(firstCousins, 'A', 'W'),
  'Half first cousins': coancestry(halfFirst, 'H', 'W'),
};
// Ancestors who are themselves first cousins: the same marriage, one generation of background added.
const nested = build([row('g1', null, null), row('g2', null, null), row('p1', 'g2', 'g1'), row('p2', 'g2', 'g1'),
  row('s1', null, null), row('s2', null, null), row('GF', 's1', 'p1'), row('GM', 's2', 'p2'),
  row('A', 'GM', 'GF'), row('B', 'GM', 'GF'), row('a', null, null), row('b', null, null),
  row('H', 'a', 'A'), row('W', 'b', 'B')]);
const nestedF = coancestry(nested, 'H', 'W');

// ---- X-chromosome coancestry. OUR recursion, not a fibub tool: a male carries one X, from his mother.
function xKin(people) {
  const by = new Map(people.map((p) => [p.id, p]));
  const depth = (id) => { const p = by.get(id); if (!p || !p.parents.length) return 0; return 1 + Math.max(...p.parents.map((q) => depth(q))); };
  const memo = new Map();
  const f = (a, b) => {
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (memo.has(key)) return memo.get(key);
    let v;
    const pa = by.get(a);
    if (a === b) v = pa.sex === 'm' ? 1 : 0.5 * (1 + (pa.parents.length === 2 ? f(pa.parents[0], pa.parents[1]) : 0));
    else {
      const [x, y] = depth(a) >= depth(b) ? [a, b] : [b, a], p = by.get(x);
      if (!p.parents.length) v = 0;
      else if (p.sex === 'm') { const mum = p.parents.find((q) => by.get(q).sex === 'f'); v = mum ? f(mum, y) : 0; }
      else v = p.parents.reduce((s, q) => s + 0.5 * f(q, y), 0);
    }
    memo.set(key, v);
    return v;
  };
  return f;
}
const XCHECK = {
  'two sisters': xKin([P('gf', '', 'm'), P('gm', '', 'f'), P('s1', '', 'f', ['gf', 'gm']), P('s2', '', 'f', ['gf', 'gm'])])('s1', 's2'),
  'sister and brother': xKin([P('gf', '', 'm'), P('gm', '', 'f'), P('s1', '', 'f', ['gf', 'gm']), P('b', '', 'm', ['gf', 'gm'])])('s1', 'b'),
  'two brothers': xKin([P('gf', '', 'm'), P('gm', '', 'f'), P('b1', '', 'm', ['gf', 'gm']), P('b2', '', 'm', ['gf', 'gm'])])('b1', 'b2'),
  'father and daughter': xKin([P('f', '', 'm'), P('m', '', 'f'), P('d', '', 'f', ['f', 'm'])])('f', 'd'),
};
const XF = CODES.map((c) => ({ code: c.code, n: c.n, x: xKin(cousinKin(c.code).people)('ego', 'wife') }));
const alphaX = XF.reduce((a, c) => a + c.n * c.x, 0) / N;
const alphaAutoFC = 84 * 0.0625 / N;

// ---- Figure 2: alpha against the inbreeding assigned to the "distant cousins" row.
const FDS = Array.from({ length: 61 }, (_, i) => (i / 60) * (1 / 64));
const fig2 = chart({
  title: 'The mean inbreeding coefficient and the 32 distant cousins', xLabel: 'Inbreeding coefficient given to the distant-cousin row', yLabel: 'Mean inbreeding coefficient α',
  series: [
    { name: 'α for the whole sample', kind: 'line', x: FDS, y: FDS.map((d) => +alphaWith(d).toFixed(8)) },
    { name: 'third cousins (1/256) and 2nd once removed (1/128)', kind: 'dots', x: [1 / 256, 1 / 128], y: [alphaWith(1 / 256), alphaWith(1 / 128)], size: 4.5 },
  ],
  xDomain: [0, 1 / 64], yDomain: [0.0116, 0.0124],
  xTicks: [0, 1 / 512, 1 / 256, 1 / 128, 1 / 64], xFmt: (v) => (v === 0 ? '0' : `1/${Math.round(1 / v)}`),
  yFmt: (v) => v.toFixed(4),
  hlines: [{ y: ALPHA_PAPER, text: 'the paper: 0.011719423' }],
  desc: `The mean inbreeding coefficient of the 520 marriages as a function of the value given to the 32 distant-cousin unions. The paper's printed value sits exactly on zero, and rises to ${alphaWith(1 / 256).toFixed(6)} at third cousins.`,
  height: 290,
});

// ---- Figure 3: the four first-cousin types, on the autosomes and on the X.
const xs = [1, 2, 3, 4];
const fig3 = chart({
  title: 'The four kinds of first cousin', xLabel: 'Kin type of the wife, as the tool reads it', yLabel: "Inbreeding coefficient of a daughter",
  series: [
    { name: 'Autosomes (the Crossing planner)', kind: 'dots', x: xs, y: CODES.map(() => TOOL_F['First cousins']), size: 5 },
    { name: 'X chromosome (our recursion)', kind: 'dots', x: xs, y: XF.map((d) => d.x), size: 5 },
  ],
  xDomain: [0.6, 4.4], yDomain: [-0.01, 0.21], xTicks: xs, xFmt: (v) => CODES[v - 1].code,
  yFmt: (v) => v.toFixed(3),
  desc: 'All four kinds of first-cousin marriage give a daughter the same autosomal inbreeding coefficient of 0.0625, but the X-chromosome value is 0 for FBD and FZD, 0.125 for MBD and 0.1875 for MZD.',
  height: 290,
});

const out = {
  N, consang, consangPct: +(consang / N * 100).toFixed(4), paperConsang: CONSANG_PAPER,
  fcPct: +(84 / N * 100).toFixed(4), paperFc: FC_PAPER,
  catPct: CATS.map((c) => ({ name: c.name, n: c.n, pct: +(c.n / N * 100).toFixed(4), shareOfAlpha: +(c.n * c.F / N / alpha0 * 100).toFixed(2) })),
  subSum: SUBTYPES.reduce((a, s) => a + s.n, 0), subPct: SUBTYPES.map((s) => +(s.n / N * 100).toFixed(4)),
  alpha0: +alpha0.toFixed(9), paperAlpha: ALPHA_PAPER, diff: +(alpha0 - ALPHA_PAPER).toExponential(2),
  alphaExactFractions: +((1 / 8 + 84 / 16 + 15 / 32 + 16 / 64) / N).toFixed(9),
  alphaDistant: [128, 256, 512].map((d) => ({ d, alpha: +alphaWith(1 / d).toFixed(6), rise: +((alphaWith(1 / d) / alpha0 - 1) * 100).toFixed(2) })),
  codes: CODES.map((c) => ({ label: c.label, want: c.code, got: c.got, words: c.words, generation: c.generation, affinal: c.affinal, steps: c.steps, problems: c.problems.length })),
  marriedCode: married.code, toolF: TOOL_F, nestedF, nestedRise: +((nestedF / 0.0625 - 1) * 100).toFixed(2),
  xcheck: XCHECK, xf: XF, alphaX: +alphaX.toFixed(6), alphaAutoFC: +alphaAutoFC.toFixed(6), xRatio: +(alphaX / alphaAutoFC).toFixed(4),
  size: { W1, H1 },
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'fbd', figure(fig1, 'Figure 1. A patrilateral parallel cousin marriage, drawn by the Kinship diagram maker. Triangles are men, circles women, "=" a marriage, and the code under each person is worked out by the tool from the family links alone: the wife comes out as FBD, the father’s brother’s daughter.'));
  md = inject(md, 'alpha', figure(fig2, 'Figure 2. The sample’s mean inbreeding coefficient against the value given to the 32 distant-cousin marriages. The paper’s printed figure matches the line exactly at zero.'));
  md = inject(md, 'xlinked', figure(fig3, 'Figure 3. The four kinds of first-cousin marriage the paper counts separately. On the autosomes they are identical; on the X chromosome they are not.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
