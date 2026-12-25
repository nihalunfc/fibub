// Figures for src/blog/guides/fence-calculator.md. The Fence calculator does its counting inside its page script
// (src/tools/fence-calculator/Tool.astro, calc()), so the counting lines are copied here line for line, in metres,
// with the DOM reads replaced by arguments.
// Run: node scripts/blog-figures/fence-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/fence-calculator.md', import.meta.url);
function calc({ runs, lay, pan, sp, gw, waste, rails, rl, pw, pg, hd, hdp, pst, bag }) {
  // --- copied from Tool.astro calc() ---
  const eps = 1e-9, up = (v) => Math.ceil(v - eps);
  let posts = 0, net = 0, bays = 0, gates = 0, pickets = 0, panels = 0;
  for (const r of runs) {
    const rn = r.len - r.g * gw;
    const sec = r.g + 1, per = rn / sec;
    const b = per > 0 ? up(per / sp) : 0;
    posts += sec * (b + 1); bays += sec * b; net += rn; gates += r.g;
    if (pan) panels += sec * (per > 0 ? up(per / sp) : 0); else pickets += sec * (per > 0 ? up(per / (pw + pg)) : 0);
  }
  const shared = lay === 'line' ? runs.length - 1 : lay === 'loop' ? runs.length : 0;
  posts = Math.max(0, posts - shared);
  const k = 1 + waste / 100;
  const railLin = rails * net * k, railPcs = pan ? 0 : up(railLin / rl);
  const pickW = pan ? 0 : up(pickets * k);
  const hole = (Math.PI / 4) * hd * hd - pst * pst, vol = Math.max(0, hole) * hdp * 1000;
  const totL = vol * posts, bagsN = up(totL / bag);
  // --- end of copy ---
  return { posts, bays, railPcs, pickets, pickW, panels, vol, totL, bagsN };
}
// Kim's fence from the guide.
const kim = { runs: [{ len: 15, g: 0 }, { len: 10, g: 1 }, { len: 15, g: 0 }], lay: 'line', pan: false, sp: 2.4, gw: 1, waste: 10, rails: 3, rl: 2.4, pw: 0.095, pg: 0.025, hd: 0.3, hdp: 0.6, pst: 0.1, bag: 12 };
console.log(JSON.stringify({ kim: calc(kim), panels: calc({ ...kim, pan: true, sp: 1.83 }) }));

// Figure: posts and bags of concrete for Kim's fence as the largest post spacing changes.
const sps = Array.from({ length: 19 }, (_, i) => +(1.2 + 0.1 * i).toFixed(1)); // 1.2 to 3.0 m
const res = sps.map((s) => calc({ ...kim, sp: s }));
const fig = chart({
  title: 'Kim’s 40 m fence: posts and concrete by spacing', xLabel: 'Largest gap between posts (m)', yLabel: 'Count',
  series: [{ name: 'Posts', kind: 'dots', size: 3.5, x: sps, y: res.map((r) => r.posts) }, { name: '25 kg bags of concrete', kind: 'dots', size: 3.5, x: sps, y: res.map((r) => r.bagsN) }],
  xDomain: [1.2, 3], yDomain: [0, 120], vlines: [{ x: 2.4, text: '2.4 m' }], height: 260,
  desc: `At 1.2 metre spacing Kim's fence needs ${res[0].posts} posts and ${res[0].bagsN} bags; at 2.4 metres ${res[12].posts} posts and ${res[12].bagsN} bags; at 3 metres ${res[18].posts} posts and ${res[18].bagsN} bags.`,
});
console.log(JSON.stringify(res.map((r, i) => [sps[i], r.posts, r.bagsN])));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'spacing', figure(fig, 'Kim\'s fence (15 m, 10 m with a 1 m gate, 15 m, one continuous line; 300 mm by 600 mm holes, 100 mm posts, 25 kg bags) run through the copied counting loop at each post spacing from 1.2 to 3 m.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
