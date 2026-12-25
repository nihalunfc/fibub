// Figure for src/blog/guides/sql-formatter.md, made with the formatter's own code (src/lib/dev/sql.ts: formatSql, minifySql).
// Run: node scripts/blog-figures/sql-formatter-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { formatSql, minifySql } from '../../src/lib/dev/sql.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/sql-formatter.md', import.meta.url);
const Q = "select c.region, count(*) as orders, sum(o.total) as revenue from orders o join customers c on c.id = o.customer_id where o.placed_at between '2026-01-01' and '2026-03-31' and o.status <> 'cancelled' -- skip refunds\ngroup by c.region having sum(o.total) > 1000 order by revenue desc;";
const B = (s) => Buffer.byteLength(s, 'utf8');
const f2 = formatSql(Q, { keywords: 'upper', comma: 'after', indent: 2 });
console.log(B(Q), f2.split('\n').length, B(minifySql(Q)), '\n' + f2);
console.log(formatSql(Q, { keywords: 'upper', comma: 'before', indent: 4 }).split('\n').slice(0, 4).join('\n'));
console.log(minifySql("select 'select * from x' from t"), '|', minifySql('a - -1'));

// The worked query in each layout: size in bytes and number of lines.
const forms = [
  ['Original', Q], ['Minified', minifySql(Q)],
  ['Tab indent', formatSql(Q, { keywords: 'upper', comma: 'after', indent: 'tab' })],
  ['2 spaces', f2], ['4 spaces', formatSql(Q, { keywords: 'upper', comma: 'after', indent: 4 })],
  ['4 sp., commas first', formatSql(Q, { keywords: 'upper', comma: 'before', indent: 4 })],
].map(([n, s]) => ({ n, b: B(s), l: s.split('\n').length }));
console.log(JSON.stringify(forms));
const fig = chart({
  title: 'One query, six layouts: size in bytes', xLabel: 'Layout', yLabel: 'Bytes',
  series: [{ name: 'Bytes', kind: 'dots', x: forms.map((_, i) => i + 1), y: forms.map((f) => f.b), size: 5 }],
  xTicks: forms.map((_, i) => i + 1), xFmt: (t) => (forms[t - 1]?.n ?? '').replace('4 sp., commas first', 'commas 1st'), xDomain: [0.5, 6.5], yDomain: [240, 340], height: 260,
  desc: forms.map((f) => `${f.n}: ${f.b} bytes, ${f.l} line${f.l > 1 ? 's' : ''}`).join('; ') + '.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'layouts', figure(fig, `The worked query's size in bytes as pasted, minified by minifySql() and formatted by formatSql() with a tab, 2 spaces, 4 spaces, and 4 spaces with leading commas (the last is "commas 1st"). Formatting adds only line breaks and indents (${forms[3].b - forms[0].b} bytes at 2 spaces), and minifying saves ${forms[0].b - forms[1].b}. The meaning is the same in every layout.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
