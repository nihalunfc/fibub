// Shared bits for the list R guide charts (<id>-guide.mjs, #T2370-#T2385): one line chart written into the tool's guide.
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
export function writeChart(id, name, opts, caption) {
  const file = new URL(`../../src/blog/guides/${id}.md`, import.meta.url), svg = chart({ height: 300, ...opts });
  fs.writeFileSync(file, inject(fs.readFileSync(file, 'utf8'), name, figure(svg, caption)));
  console.log(id, (svg.length / 1024).toFixed(1) + ' KB');
}
/** Whole numbers from a to b. */
export const range = (a, b, step = 1) => Array.from({ length: Math.floor((b - a) / step + 1e-9) + 1 }, (_, i) => a + i * step);
