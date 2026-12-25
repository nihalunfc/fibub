// Chart for src/blog/guides/family-documents-file.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/family-documents-file-guide.mjs
import { CORE, KINDS, familyFile } from '../../src/lib/everyday/family-documents-file.ts';
import { range, writeChart } from './list-r.mjs';
const order = [...CORE.slice(2, 6), 'Pets', ...CORE.slice(0, 2), 'Phone, internet and power', ...CORE.slice(6)], rows = order.map((kind) => ({ kind, what: 'x', where: 'y', contact: '' }));
const X = range(0, rows.length), y = X.map((n) => familyFile(rows.slice(0, n)).missing.length); console.log(order, y, KINDS.length, familyFile(rows.slice(0, 4)).missing);
writeChart('family-documents-file', 'missing', { title: 'Common kinds of paper still missing', xLabel: 'Rows added', yLabel: 'Kinds not covered', xDomain: [0, 11], yDomain: [0, 9], series: [{ x: X, y, kind: 'step' }], desc: `The count falls from 9 to 0 over 11 rows, staying level at the rows for a pet and for phone and power, which are not on the common list.` }, 'familyFile() in src/lib/everyday/family-documents-file.ts, adding one row at a time in the order used in this guide.');
