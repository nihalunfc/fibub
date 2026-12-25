// Chart for src/blog/guides/rental-condition-report.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/rental-condition-report-guide.mjs
import { STATES, condition } from '../../src/lib/everyday/rental-condition-report.ts';
import { range, writeChart } from './list-r.mjs';
const S = STATES.slice(1), n = (a, c) => S.filter((b) => condition([{ room: 'R', item: 'I', in: a, out: b, note: '' }]).lines[0].change === c).length;
const rows = ['Same or better', 'More wear', 'Damage'].map((c) => ({ name: c, x: range(1, 5), y: S.map((a) => n(a, c)) }));
console.log(S, rows.map((r) => [r.name, r.y]));
writeChart('rental-condition-report', 'outcomes', { title: 'What each move-in state can still become', xLabel: 'State at move-in (1 good, 2 fair, 3 worn, 4 damaged, 5 missing)', yLabel: 'Move-out states', xDomain: [1, 5], yDomain: [0, 5], series: rows, desc: `From a good start 1 of 5 move-out states counts as the same, 2 as wear and 2 as damage. From worn, 3, 0 and 2.` }, 'Each of the 25 pairs of states run through condition() in src/lib/everyday/rental-condition-report.ts.');
