// Figure for src/blog/guides/dog-crate-size.md, from src/lib/everyday/dog-crate-size.ts.
// Run: node --experimental-transform-types scripts/blog-figures/dog-crate-size-guide.mjs
import fs from 'node:fs';
import { crate } from '../../src/lib/everyday/dog-crate-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/dog-crate-size.md', import.meta.url);
const L = []; for (let l = 12; l <= 44; l++) L.push(l);
// Height is taken as 0.75 x length, a typical build; the crate must be long enough and tall enough.
const pick = (add) => L.map((l) => { const r = crate({ length: l, height: l * 0.75, add }); return r.ok && !r.tooBig ? r.pick : 54; });
const s2 = pick(2), s3 = pick(3), s4 = pick(4);
console.log(s2.join(','), '|', s3.join(','), '|', s4.join(','), JSON.stringify(crate({ length: 30, height: 23, add: 3, weightLb: 65 })));
const i30 = L.indexOf(30);
const fig = chart({
  title: 'Crate length picked as the dog gets longer', xLabel: 'Dog length, nose to base of tail (in)', yLabel: 'Crate length (in)',
  series: [
    { name: '2 in extra room', kind: 'step', x: L, y: s2 }, { name: '3 in', kind: 'step', x: L, y: s3 }, { name: '4 in', kind: 'step', x: L, y: s4 },
  ],
  xDomain: [12, 44], yDomain: [16, 56], height: 280,
  desc: `A dog 30 inches long (22.5 inches tall) needs a ${s2[i30]} inch crate with 2 inches of extra room, ${s3[i30]} with 3 and ${s4[i30]} with 4.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'crate', figure(fig, 'From crate() in the dog crate size tool. The dog\'s height is taken as three quarters of its length, so the crate must be long enough and tall enough. The steps are the retail sizes; a little more extra room can push a dog into the next crate.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
