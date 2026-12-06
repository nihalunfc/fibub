// Figures for src/blog/guides/xml-formatter.md, made with the XML formatter's own code (src/lib/dev/xml.ts:
// formatXml, minifyXml, stats, tokenize). Run: node scripts/blog-figures/xml-formatter-guide.mjs
import fs from 'node:fs';
import { formatXml, minifyXml, stats, tokenize, XmlError, lineCol } from '../../src/lib/dev/xml.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/xml-formatter.md', import.meta.url);
const bytes = (s) => Buffer.byteLength(s, 'utf8');

// Our worked example: a two-item feed, typed on one line.
const item = (i) => `<item><title>Note ${i}</title><link>https://example.com/n${i}</link></item>`;
const EX = '<rss version="2.0"><channel><title>Garden notes</title><item><title>Mulch</title><link>https://example.com/mulch</link></item><item><title>Seeds &amp; soil</title><link>https://example.com/seeds</link></item></channel></rss>';
const s = stats(EX), p2 = formatXml(EX, '  '), m = minifyXml(EX);
let err = null; try { tokenize(EX.replace('&amp;', '&')); } catch (e) { if (e instanceof XmlError) err = { msg: e.message, ...lineCol(EX.replace('&amp;', '&'), e.pos) }; }
let err2 = null; const bad2 = p2.replace('</link>\n  </item>', '</link>\n  </itme>'); try { tokenize(bad2); } catch (e) { err2 = { msg: e.message, ...lineCol(bad2, e.pos) }; }
console.log(JSON.stringify({ chars: EX.length, stats: s, lines2: p2.split('\n').length, bytes2: bytes(p2), bytes4: bytes(formatXml(EX, '    ')), bytesTab: bytes(formatXml(EX, '\t')), min: bytes(m), err, err2 }));
console.log(p2);

// Figure: file size against the number of <item> records, for each layout.
const ns = [1, 5, 10, 20, 30, 40, 50];
const doc = (n) => `<rss version="2.0"><channel><title>Feed</title>${Array.from({ length: n }, (_, i) => item(i + 1)).join('')}</channel></rss>`;
const ser = [['Minified', (x) => minifyXml(x)], ['Tab', (x) => formatXml(x, '\t')], ['2 spaces', (x) => formatXml(x, '  ')], ['4 spaces', (x) => formatXml(x, '    ')]]
  .map(([name, f]) => ({ name, kind: 'line', x: ns, y: ns.map((n) => +(bytes(f(doc(n))) / 1024).toFixed(2)) }));
console.log(ser.map((q) => q.name + ' ' + q.y.join(',')).join('\n'));
const fig = chart({
  title: 'Same feed, four layouts', xLabel: 'Number of <item> records', yLabel: 'File size (KB)', series: ser, xDomain: [1, 50],
  desc: `At 50 records the minified feed is ${ser[0].y.at(-1)} KB and the 4-space layout ${ser[3].y.at(-1)} KB.`, height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'size', figure(fig, 'File size of a feed with 1 to 50 records, laid out by the XML formatter\'s own minify and pretty-print code. The data is identical in every line; only the spaces and line breaks differ.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
