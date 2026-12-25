// Figures for src/blog/discoveries/brick-bond-types-510-mm-wall-mortar-share-recomputed-from-joints.md, made with the
// Brick calculator's own maths (brickWall in src/lib/everyday/brick-calculator.ts, imported unchanged).
// Run: node scripts/blog-figures/brick-bond-types-510-mm-wall-mortar-share-recomputed-from-joints.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { brickWall } from '../../src/lib/everyday/brick-calculator.ts';
const ART = new URL('../../src/blog/discoveries/brick-bond-types-510-mm-wall-mortar-share-recomputed-from-joints.md', import.meta.url);

// Paper: Pugach E, Iumasheva A (2020), E3S Web Conf. 164: 08004, doi:10.1051/e3sconf/202016408004 (CC BY 4.0).
// 510 mm (two-brick) walls; horizontal joints 12 mm, vertical joints 10 mm. Table 1: m3 of brick and of mortar per m3 of wall.
const ROWS = [['English', 0.7768, 0.223], ['Flemish', 0.7768, 0.223], ['Dutch', 0.7768, 0.223], ['Gothic', 0.7768, 0.223], ['Monk', 0.7768, 0.223], ['Stretcher', 0.7630, 0.237], ['Silesian', 0.7768, 0.223], ['American', 0.7946, 0.206],
  ['Type 1', 0.810, 0.190], ['Type 2', 0.834, 0.166], ['Type 3', 0.801, 0.199], ['Type 4', 0.799, 0.201], ['Type 5', 0.810, 0.190], ['Type 6', 0.809, 0.191], ['Type 7', 0.832, 0.168], ['Type 8', 0.808, 0.192]];
for (const [n, b, m] of ROWS) console.log(n, 'brick + mortar =', (b + m).toFixed(4));
// Our assumption: the Russian single brick, 250 x 120 x 65 mm (GOST 530). Laid as headers, two bricks thick: 250 + joint + 250.
const L = 250, W = 120, H = 65;
const tool = (j, h = H) => { const r = brickWall({ area: 1, l: W, w: L, h, joint: j, waste: 0, skins: 2, cementParts: 1, sandParts: 4 }); return { ...r, share: (r.wallM3 - r.mortar) / r.wallM3 }; };
for (const j of [8, 9, 10, 11, 12]) { const r = tool(j); console.log(`tool, all joints ${j} mm: wall ${r.wallM3.toFixed(3)} m3 per m2, bricks ${(r.wallM3 - r.mortar).toFixed(3)}, mortar ${r.mortar.toFixed(3)}, brick share ${r.share.toFixed(4)}, ${r.exact.toFixed(1)} bricks per m2 (${(r.exact / r.wallM3).toFixed(1)} per m3)`); }
// The tool has one joint for every face. The paper's joints, 12 mm beds and 10 mm vertical and collar joints, change only
// the course height, from 65 + 10 to 65 + 12, so the tool's share scales by 75/77 (the same brickWall, one factor outside).
const mixed = (h = H) => tool(10, h).share * (h + 10) / (h + 12);
console.log('paper joints (12 bed, 10 vertical), flat bricks, any whole-brick bond:', mixed().toFixed(4), '; mortar', (1 - mixed()).toFixed(4), '; bricks per m3', (tool(10).exact / tool(10).wallM3 * 75 / 77).toFixed(1));
// Every flat whole-brick bond gives the same share: 250 + 10 = 2 x (120 + 10), so a header course and a stretcher course
// put the same brick plan area in a 510 mm wall. Check with the tool laid as four wythes of stretchers (4 x 120 + 3 x 10 = 510).
const r4 = brickWall({ area: 1, l: L, w: W, h: H, joint: 10, waste: 0, skins: 1, cementParts: 1, sandParts: 4 });
const plan4 = (4 * (r4.wallM3 - r4.mortar)) / 0.51; console.log('four stretcher wythes, all joints 10:', plan4.toFixed(4), 'two header skins:', tool(10).share.toFixed(4));
// Upper bound for flat bricks whatever the pattern or cutting: share <= 65/77 x 250/260 x 500/510.
const cap = (65 / 77) * (250 / 260) * (500 / 510); console.log('flat-brick cap, cuts allowed:', cap.toFixed(4));
// Uniform joint that would give each printed share in the tool (bisection on brickWall).
const solve = (t) => { let lo = 0, hi = 20; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; tool(m).share > t ? (lo = m) : (hi = m); } return lo; };
for (const [n, b] of ROWS) console.log(n, b, 'gap to paper-joint geometry', ((b / mixed() - 1) * 100).toFixed(2), '%; uniform joint for this share', solve(b).toFixed(2), 'mm; bed joint (vertical 10)', (H / (b / (mixed() * 77 / 65)) - H).toFixed(2), 'mm');
console.log('thickened brick 88 mm with paper joints:', mixed(88).toFixed(4));
console.log('mortar per m3: paper English', 0.223, 'Type 2', 0.166, '->', ((1 - 0.166 / 0.223) * 100).toFixed(1), '% less; geometry gives', (1 - mixed()).toFixed(4), 'for both');
const u = tool(10), u12 = tool(12);
console.log('check: 1 m2, 120x250x65, joint 10, two skins:', u.count, 'bricks', u.mortar.toFixed(3), 'mortar', (u.wallM3 - u.mortar).toFixed(3), 'bricks m3', u.wallM3.toFixed(3), 'wall; joint 12:', u12.count, u12.mortar.toFixed(3), (u12.wallM3 - u12.mortar).toFixed(3), u12.wallM3.toFixed(3));

const js = Array.from({ length: 61 }, (_, i) => 6 + i * 0.1);
const idx = ROWS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Brick share of a 510 mm wall: printed against the joints',
  xLabel: 'Table 1 row (1-8 traditional, 9-16 new types)', yLabel: 'm³ of brick per m³ of wall',
  series: [
    { name: 'Paper, Table 1', kind: 'dots', x: idx, y: ROWS.map((r) => r[1]), size: 4 },
  ],
  xDomain: [0.5, 16.5], yDomain: [0.74, 0.84], xTicks: [1, 4, 8, 12, 16], yTicks: [0.74, 0.76, 0.78, 0.8, 0.82, 0.84],
  hlines: [{ y: +mixed().toFixed(4), text: '12 mm beds, 10 mm verticals: 0.764' }, { y: +tool(10).share.toFixed(4), text: 'all joints 10 mm: 0.784' }, { y: +cap.toFixed(4), text: 'flat-brick cap: 0.796' }],
  vlines: [{ x: 8.5 }],
  desc: 'The sixteen brick shares in the paper\'s Table 1 against three lines worked out with the Brick calculator for a 250 x 120 x 65 mm brick: 0.764 with the paper\'s joints, 0.784 with all joints 10 mm, and 0.796 as the most any flat-laid bond could reach. Only the stretcher row sits on the first line; all eight new types lie above the cap.',
});
const fig2 = chart({
  title: 'What joint the printed shares would need (Brick calculator)',
  xLabel: 'Mortar joint, all faces (mm)', yLabel: 'm³ of brick per m³ of wall',
  series: [
    { name: 'Brick calculator, 250 x 120 x 65 mm, two bricks thick', kind: 'line', x: js, y: js.map((j) => +tool(j).share.toFixed(4)), noLegend: true },
    { name: 'Paper rows', kind: 'dots', x: ROWS.map((r) => +solve(r[1]).toFixed(2)), y: ROWS.map((r) => r[1]), size: 3.5, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [6, 12], yDomain: [0.74, 0.88], xTicks: [6, 7, 8, 9, 10, 11, 12], yTicks: [0.74, 0.78, 0.82, 0.86],
  vlines: [{ x: 10, text: 'paper: 10 mm vertical' }, { x: 12, text: '12 mm beds', left: true }],
  desc: 'The Brick calculator\'s brick share for a two-brick wall as the joint shrinks from 12 to 6 mm, with each Table 1 row placed at the joint that would produce it. The new bond types need joints of about 7.4 to 9.1 mm; the paper states 10 and 12 mm.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rows', figure(fig1, 'Figure 1. Table 1 of the paper (dots) against the Brick calculator for a 250 × 120 × 65 mm brick (our assumption). The stretcher row matches the paper\'s own joints to 0.1 %; the other traditional rows sit 1.7 % higher, and every new bond type lies above what any flat-laid bond could reach.'));
md = inject(md, 'joints', figure(fig2, 'Figure 2. The Brick calculator\'s brick share for a two-brick wall with one joint on every face, and the joint each printed row would need. Our recomputation; the paper states 10 mm vertical and 12 mm bed joints for every bond.'));
fs.writeFileSync(ART, md);
