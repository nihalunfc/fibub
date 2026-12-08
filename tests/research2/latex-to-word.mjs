// LaTeX to Word checks: the maths becomes real OMML with the expected structure, and a project zip (\input, .bib, figure) becomes a
// well-formed .docx with numbered equations, resolved \ref and \cite, footnotes, a table and an embedded picture.
// References are structural identities (what Word's own equation editor writes for the same maths) and counts worked out by hand.
import { zipSync, unzipSync, strFromU8, strToU8 } from 'fflate';
import { deflateSync } from 'node:zlib';
import { latexToDocx, texToOmml, buildProject, imageSize, parseHtml } from '../../src/lib/docs/latex-to-word.ts';
import { parseXml } from '../../src/lib/sci/texmath.ts';

let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const count = (s, re) => (s.match(re) || []).length;
const wrap = (x) => `<m:oMath xmlns:m="m" xmlns:w="w">${x}</m:oMath>`;
const wellFormed = (x) => { try { parseXml(x.replace(/^<\?xml[^>]*\?>/, '')); return true; } catch { return false; } };

// 1. fractions, scripts, roots
{ const o = texToOmml('\\frac{a}{b}+x^2_i'); check(count(o, /<m:f>/g) === 1 && count(o, /<m:sSubSup>/g) === 1 && wellFormed(wrap(o)), 'fraction and sub/superscript become m:f and m:sSubSup'); }
{ const o = texToOmml('\\sqrt{x}+\\sqrt[3]{y}'); check(count(o, /<m:rad>/g) === 2 && count(o, /<m:degHide m:val="1"\/>/g) === 1, 'square root hides its degree, cube root keeps it'); }
// 2. big operators carry their limits and body
{ const o = texToOmml('\\sum_{i=0}^{n} i^2'); check(/<m:nary>/.test(o) && /<m:chr m:val="∑"\/>/.test(o) && /<m:limLoc m:val="undOvr"\/>/.test(o) && /<m:e>.*<m:sSup>/.test(o), 'sum has its chr, limits above/below and the body inside'); }
{ const o = texToOmml('\\int_0^\\infty e^{-x}dx = 1'); check(/<m:limLoc m:val="subSup"\/>/.test(o) && /<m:chr m:val="∫"\/>/.test(o) && o.indexOf('</m:nary>') < o.indexOf('1</m:t>'), 'integral stops its body at the equals sign'); }
// 3. delimiters and matrices
{ const o = texToOmml('\\left( \\frac{1}{2} \\right)'); check(/<m:begChr m:val="\("\/>/.test(o) && /<m:endChr m:val="\)"\/>/.test(o) && count(o, /<m:d>/g) === 1, '\\left( \\right) becomes one delimiter object'); }
{ const o = texToOmml('\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}'); check(count(o, /<m:mr>/g) === 2 && count(o, /<m:e>/g) >= 5 && /<m:begChr m:val="\("\/>/.test(o), '2 x 2 matrix has 2 rows and 4 cells inside round brackets'); }
{ const o = texToOmml('\\begin{cases} 1 & x>0 \\\\ 0 & \\text{else} \\end{cases}'); check(/<m:begChr m:val="\{"\/>/.test(o) && count(o, /<m:eqArr>/g) === 1 && /<m:endChr m:val=""\/>/.test(o), 'cases is a brace around an equation array'); }
// 4. Greek, text and accents
{ const o = texToOmml('\\alpha+\\text{if }\\hat{x}'); check(o.includes('α') && /<m:nor\/>/.test(o) && /<m:acc>/.test(o), 'Greek letter, normal text and accent'); }
// 5. errors
{ let msg = ''; try { texToOmml('\\foo{x}'); } catch (e) { msg = e.message; } check(/Unknown command/.test(msg), 'an unknown maths command throws a plain message'); }

// 6. a whole project: main + \input + .bib + a PNG figure
const crc = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return (b) => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
const chunk = (type, data) => { const t = strToU8(type), len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, data.length); const body = new Uint8Array(t.length + data.length); body.set(t); body.set(data, 4); const c = new Uint8Array(4); new DataView(c.buffer).setUint32(0, crc(body)); return Uint8Array.from([...len, ...body, ...c]); };
const png = (w, h) => { const ih = new Uint8Array(13); const dv = new DataView(ih.buffer); dv.setUint32(0, w); dv.setUint32(4, h); ih[8] = 8; ih[9] = 0; const raw = new Uint8Array((w + 1) * h); return Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunk('IHDR', ih), ...chunk('IDAT', deflateSync(raw)), ...chunk('IEND', new Uint8Array(0))]); };
check(JSON.stringify(imageSize(png(40, 20))) === '{"w":40,"h":20,"ext":"png"}', 'PNG size is read from the header');
const files = {
  'proj/main.tex': strToU8(String.raw`\documentclass{article}\usepackage{amsmath,graphicx}
\newtheorem{theorem}{Theorem}
\title{Test}\author{A. Author}\date{}
\begin{document}\maketitle
\section{Intro}\label{s:i}
Energy is $E=mc^2$ \cite{knuth1984,shannon1948} and see Section~\ref{s:i}.\footnote{A note.}
\input{sec2}
\begin{figure}\includegraphics[width=0.5\textwidth]{fig1}\caption{A picture.}\label{f:1}\end{figure}
\bibliographystyle{plain}\bibliography{refs}
\end{document}`),
  'proj/sec2.tex': strToU8(String.raw`\section{Maths}
\begin{equation}\label{eq:a} \int_0^1 x\,dx=\frac12 \end{equation}
Equation~\eqref{eq:a} holds.
\begin{theorem}[Pythagoras] $a^2+b^2=c^2$. \end{theorem}
\begin{itemize}\item one \item two \end{itemize}
\begin{tabular}{lr}\hline A & 1 \\ B & 2 \\\hline\end{tabular}`),
  'proj/refs.bib': strToU8(`@book{knuth1984, author={Knuth, Donald E.}, title={The Book}, publisher={AW}, year={1984}}
@article{shannon1948, author={Shannon, Claude E.}, title={A Theory}, journal={BSTJ}, year={1948}, volume={27}, pages={379--423}}`),
  'proj/fig1.png': png(40, 20), 'proj/ignored.pdf': strToU8('%PDF'),
};
const zipped = unzipSync(zipSync(files));
const p = buildProject(zipped, (b) => new TextDecoder().decode(b));
check(p.main === 'proj/main.tex' && p.tex.includes('\\int_0^1') && !p.tex.includes('\\input{sec2}') && /Knuth/.test(p.bib) && Object.keys(p.images).length === 1, 'project: main file found, \\input put in place, .bib and the picture collected');
const r = await latexToDocx({ tex: p.tex, bib: p.bib, images: p.images, otherFiles: p.others });
const z = unzipSync(r.docx); const doc = strFromU8(z['word/document.xml']);
check(Object.keys(z).every((k) => !/\.(xml|rels)$/.test(k) || wellFormed(strFromU8(z[k]))), 'every XML part of the .docx is well formed');
check(['word/styles.xml', 'word/numbering.xml', 'word/footnotes.xml', 'word/settings.xml', '[Content_Types].xml', 'word/media/image1.png'].every((k) => z[k]), 'package has styles, numbering, footnotes, settings, content types and the picture');
check(count(doc, /<m:oMath>/g) >= 3 && r.stats.mathFailed === 0, `maths became real Word equations (${count(doc, /<m:oMath>/g)} found, none failed)`);
const plain = doc.replace(/<[^>]+>/g, '');
check(plain.includes('(1)') && /Equation\s\(1\) holds/.test(plain), 'numbered display equation carries its number (1) and \\eqref reads it');
check(/\[1, 2\]|\[2\]|\[1\]/.test(doc) && /Knuth/.test(doc) && /Shannon/.test(doc), 'citations are numbered and the reference list is written from the .bib');
check(strFromU8(z['word/footnotes.xml']).includes('A note.') && doc.includes('w:footnoteReference'), 'the footnote is a real Word footnote');
check(count(doc, /<w:drawing>/g) === 1 && /cx="2865755"/.test(doc), 'figure embedded once, at half the text width (2865755 EMU)');
check(count(doc, /<w:tbl>/g) === 1 && count(doc, /<w:tr>/g) === 2, 'tabular became a Word table with 2 rows');
check(count(doc, /w:numId w:val="1"/g) === 2 && doc.includes('Theorem 1'), 'bullet list has 2 items and the theorem is numbered');
check(doc.includes('Section 1') || /Section\s+1/.test(doc.replace(/<[^>]+>/g, '')), '\\ref to a section reads its number');
// 7. warnings
{ const w = await latexToDocx({ tex: String.raw`\begin{document}Hi $\foo$ \includegraphics{plot}\end{document}`, otherFiles: ['figs/plot.pdf'] }); check(w.warnings.some((x) => /PDF figure/.test(x.msg)) && w.warnings.some((x) => /Maths problem/.test(x.msg)), 'bad maths and a PDF figure are both listed as warnings'); }
// 8. html reader
{ const t = parseHtml('<p class="a b">x &amp; <b>y</b><br>z</p>'); check(t.kids[0].tag === 'p' && t.kids[0].kids[0].text === 'x & ' && t.kids[0].kids.length === 4, 'HTML reader handles entities, nesting and <br>'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
