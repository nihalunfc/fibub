// Figure for src/blog/guides/csv-to-sql.md, made with the CSV to SQL tool's own code (src/lib/dev/csvsql.ts: csvToSql).
// Run: node --experimental-transform-types scripts/blog-figures/csv-to-sql-guide.mjs
import fs from 'node:fs';
import { csvToSql } from '../../src/lib/dev/csvsql.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/csv-to-sql.md', import.meta.url);
const HEAD = 'order_no,customer,amount,paid,due';
const ROWS = ['1001,Asha Rao,249.50,true,2026-12-01', '1002,"Lee, Min",,false,2026-12-15', "1003,O'Brien & Sons,1200,TRUE,"];
const base = { table: 'Invoices Q4', header: true, create: true, drop: false, batch: 100, emptyNull: true, snake: true, delim: ',' };
// Worked-example check.
for (const dialect of ['sqlite', 'postgres', 'mysql', 'sqlserver']) { const r = csvToSql([HEAD, ...ROWS].join('\n'), { ...base, dialect }); console.log(dialect, r.sql.length, r.statements, r.cols.map((c) => c.sql).join(' | ')); }
console.log(csvToSql([HEAD, ...ROWS].join('\n'), { ...base, dialect: 'postgres' }).sql);

// Figure: 999 rows (the three invoices repeated with new order numbers), SQL size per row as rows per INSERT grows.
const big = [HEAD, ...Array.from({ length: 999 }, (_, i) => ROWS[i % 3].replace(/^\d+/, String(1001 + i)))].join('\n');
const B = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
const per = (dialect, batch) => { const r = csvToSql(big, { ...base, dialect, batch, create: false }); return +(r.sql.length / r.rows).toFixed(1); };
const lx = B.map((b) => Math.log10(b));
const fig = chart({
  title: 'SQL written per row, 999 invoice rows', xLabel: 'Rows per INSERT (log scale)', yLabel: 'Characters per row',
  series: [
    { name: 'PostgreSQL', kind: 'line', x: lx, y: B.map((b) => per('postgres', b)) },
    { name: 'MySQL', kind: 'line', x: lx, y: B.map((b) => per('mysql', b)), dash: '6 4' },
  ],
  xTicks: lx, xFmt: (t) => String(Math.round(10 ** t)), xDomain: [0, 3], yDomain: [0, 140], height: 260,
  desc: `For 999 rows in PostgreSQL, one row per INSERT writes ${per('postgres', 1)} characters per row; 100 rows per INSERT writes ${per('postgres', 100)}.`,
});
console.log(B.map((b) => [b, per('postgres', b), per('mysql', b)]));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'batch', figure(fig, 'The invoice file repeated to 999 rows and run through the tool\'s csvToSql() with the table line left out, at batch sizes from 1 to 1,000. Each INSERT repeats the table and column names, so bigger batches mean a shorter file; past about 50 rows the saving is tiny.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
