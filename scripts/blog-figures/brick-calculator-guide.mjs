// Figures for src/blog/guides/brick-calculator.md, made with the Brick calculator's own code
// (src/lib/everyday/brick-calculator.ts: BRICKS, brickWall).
// Run: node scripts/blog-figures/brick-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { BRICKS, brickWall } from '../../src/lib/everyday/brick-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/brick-calculator.md', import.meta.url);
const b = (id) => BRICKS.find((x) => x.id === id);
// Worked example (our own): an Indian boundary wall 8 m x 1.5 m with a 1.2 m x 1.5 m gate gap, double skin, 1:6, 5 % waste.
const IN = b('in');
const ex = brickWall({ area: 8 * 1.5 - 1.2 * 1.5, l: IN.l, w: IN.w, h: IN.h, joint: 10, waste: 5, skins: 2, cementParts: 1, sandParts: 6 });
console.log(JSON.stringify(ex));

// Figure 1: bricks per square metre (one skin, no waste) as the joint changes, for three brick sizes.
const joints = Array.from({ length: 10 }, (_, i) => 6 + i); // 6 to 15 mm
const per = (br) => joints.map((j) => +brickWall({ area: 1, l: br.l, w: br.w, h: br.h, joint: j, waste: 0, skins: 1, cementParts: 1, sandParts: 4 }).exact.toFixed(1));
const ids = [['us', 'US modular'], ['uk', 'UK standard'], ['in', 'Indian modular']];
const fig1 = chart({
  title: 'Bricks in one square metre of wall', xLabel: 'Mortar joint (mm)', yLabel: 'Bricks per m² (one skin)',
  series: ids.map(([id, name]) => ({ name, kind: 'line', x: joints, y: per(b(id)) })), xDomain: [6, 15], yDomain: [40, 90], vlines: [{ x: 10, text: '10 mm' }], height: 260,
  desc: 'With 10 millimetre joints a square metre takes about 73 US modular bricks, 59 UK bricks and 50 Indian modular bricks; thicker joints mean a few fewer bricks.',
});
// Figure 2: share of the wall that is mortar, for the same bricks and joints.
const share = (br) => joints.map((j) => { const r = brickWall({ area: 1, l: br.l, w: br.w, h: br.h, joint: j, waste: 0, skins: 1, cementParts: 1, sandParts: 4 }); return +((100 * r.mortar) / r.wallM3).toFixed(1); });
const fig2 = chart({
  title: 'How much of the wall is mortar', xLabel: 'Mortar joint (mm)', yLabel: 'Mortar (% of wall volume)',
  series: ids.map(([id, name]) => ({ name, kind: 'line', x: joints, y: share(b(id)) })), xDomain: [6, 15], yDomain: [0, 30], height: 250,
  desc: 'With 10 millimetre joints mortar is about 19 percent of a US modular wall, 17 percent of a UK brick wall and 14.5 percent of an Indian modular wall.',
});
console.log(JSON.stringify({ per10: ids.map(([id]) => per(b(id))[4]), share10: ids.map(([id]) => share(b(id))[4]) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'perm2', figure(fig1, 'One square metre of single-skin wall run through the calculator\'s brickWall() for each joint size, using its US, UK and Indian brick sizes. No waste added.'));
  md = inject(md, 'mortar', figure(fig2, 'Wet mortar as a share of the wall volume from the same calculation: wall volume minus the bricks\' own volume.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
