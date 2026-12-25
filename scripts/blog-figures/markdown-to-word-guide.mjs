// Figure for src/blog/guides/markdown-to-word.md, made with the Markdown to Word tool's own code
// (src/lib/docs/mddocx.ts: parse, docxParts, markdownToDocx).
// Run: node scripts/blog-figures/markdown-to-word-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { parse, docxParts, markdownToDocx } from '../../src/lib/docs/mddocx.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/markdown-to-word.md', import.meta.url);
// Worked example: our own short report.
export const EXAMPLE = `# Site visit, 3 December

Visited the **north depot** with two engineers. Notes are in the [shared folder](https://example.com/notes).

## Actions

1. Replace the gate sensor
2. Order spare fuses
   - 10 A, pack of 20

| Item | Qty | Cost |
|------|----:|-----:|
| Sensor | 1 | 85.00 |
| Fuses | 20 | 14.00 |

> Next visit after the sensor is fitted.
`;
const blocks = parse(EXAMPLE);
console.log(blocks.map((b) => b.k + (b.k === 'li' ? `(${b.ordered ? 'num' : 'bullet'} d${b.depth})` : b.k === 'h' ? b.level : '')).join(' '));
const doc = docxParts(EXAMPLE, 'Site visit')['word/document.xml'];
console.log('rows', (doc.match(/<w:tr[ >]/g) || []).length, 'numPr', (doc.match(/<w:numPr>/g) || []).length, 'links', (doc.match(/<w:hyperlink/g) || []).length, 'docx bytes', (await markdownToDocx(EXAMPLE, 'Site visit')).length);

// Figure: file size against length. Each section = a heading, a 60-word paragraph and a 3-item list. The paragraphs are
// consecutive 60-word slices of fibub's own blog guides (plain prose, never repeated), so compression is realistic.
const GUIDES = new URL('../../src/blog/guides/', import.meta.url);
const words = fs.readdirSync(GUIDES).sort().filter((f) => f.endsWith('.md') && !f.startsWith('markdown-to-word'))
  .flatMap((f) => fs.readFileSync(new URL(f, GUIDES), 'utf8').split(/^---$/m).slice(2).join(' ').split('\n').filter((l) => /^[A-Z]/.test(l)).join(' ').split(/\s+/))
  .filter((w) => /^[A-Za-z,.']+$/.test(w));
const para = (k) => words.slice(k * 60, k * 60 + 60).join(' ');
const sizes = [];
for (const n of [1, 2, 5, 10, 20, 40, 80, 120]) {
  const md = Array.from({ length: n }, (_, k) => `## Section ${k + 1}\n\n${para(k)}.\n\n- first point\n- second point\n- third point\n`).join('\n');
  const w = (md.match(/\S+/g) || []).length;
  sizes.push({ n, w, md: Buffer.byteLength(md), docx: (await markdownToDocx(md, '')).length });
}
console.log(sizes);
const fig = chart({
  title: 'A .docx starts at a few KB and then grows slowly', xLabel: 'Words of Markdown', yLabel: 'File size (KB)',
  series: [
    { name: '.docx from the tool', kind: 'line', x: sizes.map((s) => s.w), y: sizes.map((s) => +(s.docx / 1024).toFixed(1)) },
    { name: 'The Markdown text', kind: 'line', dash: '4 4', x: sizes.map((s) => s.w), y: sizes.map((s) => +(s.md / 1024).toFixed(1)) },
  ],
  xDomain: [0, sizes.at(-1).w], yDomain: [0, Math.ceil(Math.max(...sizes.map((s) => s.md)) / 1024 / 10) * 10], height: 260,
  desc: `The .docx is about ${(sizes[0].docx / 1024).toFixed(1)} KB for ${sizes[0].w} words and ${(sizes.at(-1).docx / 1024).toFixed(1)} KB for ${sizes.at(-1).w} words; the Markdown grows from ${(sizes[0].md / 1024).toFixed(1)} to ${(sizes.at(-1).md / 1024).toFixed(1)} KB.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(fig, `Figure 1. Size of the Word file the tool makes against the length of the Markdown, for documents built from repeated sections (a heading, a 60-word paragraph of ordinary prose and a 3-item list). The fixed parts (styles, numbering, zip headers) cost about ${(sizes[0].docx / 1024).toFixed(0)} KB; after that, zip compression keeps the .docx well below the plain text.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
