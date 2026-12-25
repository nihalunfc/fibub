// Chart for src/blog/guides/tax-document-checklist.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/tax-document-checklist-guide.mjs
import { COUNTRIES, SITUATIONS, checklist } from '../../src/lib/everyday/tax-document-checklist.ts';
import { range, writeChart } from './list-r.mjs';
const X = range(0, SITUATIONS.length), keys = SITUATIONS.map(([k]) => k);
const series = Object.entries(COUNTRIES).map(([id, c]) => ({ name: c.name, x: X, y: X.map((n) => checklist(id, keys.slice(0, n)).length) }));
console.log(series.map((s) => [s.name, s.y])); for (const id of Object.keys(COUNTRIES)) console.log(id, checklist(id, ['job', 'invest', 'study', 'give']).map((d) => d[1]));
writeChart('tax-document-checklist', 'length', { title: 'A fuller year means a longer list', xLabel: 'Situations ticked, in the order on the page', yLabel: 'Lines on the list', xDomain: [0, 13], yDomain: [0, 25], series, desc: series.map((s) => `${s.name}: ${s.y[0]} lines with nothing ticked, ${s.y[13]} with everything ticked`).join('. ') + '.' }, 'checklist() in src/lib/everyday/tax-document-checklist.ts, ticking the 13 situations one after another.');
