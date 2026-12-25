// Figure for src/blog/guides/gitignore-generator.md, made with the Gitignore maker's own code (src/lib/web/gitignore.ts:
// ITEMS and buildGitignore). Ticks a typical web project's boxes one at a time and counts the rules, with and without the
// tool's removal of repeated lines.
// Run: node scripts/blog-figures/gitignore-generator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { ITEMS, buildGitignore } from '../../src/lib/web/gitignore.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/gitignore-generator.md', import.meta.url);
const seq = ['node', 'react', 'vue', 'astro', 'docker', 'env', 'logs', 'vscode', 'vim', 'macos', 'windows', 'linux'];
const x = seq.map((_, i) => i + 1);
let raw = 0;
const rawY = seq.map((id) => (raw += ITEMS.find((i) => i.id === id).patterns.length));
const dedY = seq.map((_, i) => buildGitignore(seq.slice(0, i + 1)).count);
console.log(seq.map((id, i) => `${id} ${rawY[i]} ${dedY[i]}`).join('\n'));

const fig = chart({
  title: 'Rules in the file as boxes are ticked', xLabel: 'Boxes ticked (Node.js first, Linux last)', yLabel: 'Rules',
  series: [
    { name: 'Every list added in full', kind: 'line', x, y: rawY, dash: '5 4' },
    { name: 'After repeated lines are dropped', kind: 'line', x, y: dedY },
  ],
  xDomain: [1, 12], yDomain: [0, 64], xTicks: x,
  desc: `Ticking 12 boxes adds ${rawY.at(-1)} lines in full, but ${rawY.at(-1) - dedY.at(-1)} repeat, so the file has ${dedY.at(-1)} rules.`, height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rules', figure(fig, `Figure 1. Node.js, React, Vue, Astro, Docker, Secrets, Logs, VS Code, Vim, macOS, Windows and Linux ticked in turn. Worked out with the Gitignore maker's own code: ${rawY.at(-1)} lines in the lists, ${dedY.at(-1)} after repeats such as dist/, coverage/, .cache/, *.swp and *~ are kept once.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
