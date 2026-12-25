// Figure for src/blog/guides/text-encoder.md, made with the Text encoder's own maths (src/lib/dev/encode.ts: bytes, cps).
// Run: node scripts/blog-figures/text-encoder-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { bytes, cps } from '../../src/lib/dev/encode.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/text-encoder.md', import.meta.url);
// One short greeting in six scripts (our own phrases).
const S = [['English', 'Hello friend'], ['Greek', 'Γεια σου φίλε'], ['Russian', 'Привет друг'], ['Hindi', 'नमस्ते दोस्त'], ['Chinese', '你好朋友'], ['Emoji', '👋🙂😀🎉']];
const rows = S.map(([n, t]) => ({ n, c: cps(t).length, b: bytes(t).length, avg: +(bytes(t).length / cps(t).length).toFixed(2) }));
console.log(JSON.stringify(rows));
const svg = chart({
  title: 'UTF-8 bytes per character, one greeting in six scripts', xLabel: 'Script', yLabel: 'Bytes per character',
  series: [{ name: 'Average bytes', kind: 'dots', x: rows.map((_, i) => i + 1), y: rows.map((r) => r.avg), size: 5 }],
  xTicks: rows.map((_, i) => i + 1), xFmt: (t) => rows[t - 1]?.n ?? '', xDomain: [0.5, 6.5], yDomain: [0, 4.5], yTicks: [0, 1, 2, 3, 4],
  desc: rows.map((r) => `${r.n} ${r.avg}`).join(', ') + ' bytes per character.', height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bytes', figure(svg, 'UTF-8 bytes divided by code points for one greeting in six scripts, worked out with the Text encoder\'s bytes() and cps(). Spaces (1 byte) pull the Greek, Russian and Hindi averages below their 2 or 3 bytes per letter.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
