// #T1312 latex-preview: checks of the LaTeX subset renderer. Run: node tests/research2/latex-preview.mjs
import { renderLatex } from '../../src/lib/sci/latex-preview.ts';
import temml from 'temml';
const math = (t, d) => temml.renderToString(t, { displayMode: d, throwOnError: true, annotate: false });
let pass = 0, fail = 0;
const check = (ok, name) => { if (ok) pass++; else { fail++; console.log('FAIL', name); } };
const strip = (h) => h.replace(/<math[\s\S]*?<\/math>/g, '[M]').replace(/<[^>]+>/g, '');
const bib = `@article{k1, author={Smith, A. and Jones, B.}, title={Title one}, journal={J. Tests}, year={2020}}
@book{k2, author={Doe, J.}, title={Book}, publisher={Pub}, year={1999}}
@misc{k3, author={Zed, Q.}, title={Third}, year={2001}}`;
const doc = String.raw`\documentclass{article}
\newcommand{\R}{\mathbb{R}}
\newcommand{\norm}[1]{\left\lVert #1\right\rVert}
\newtheorem{theorem}{Theorem}[section]
\title{T}\begin{document}\maketitle
\section{One}\label{s:one}
\subsection{Sub}\label{s:sub}
Text $x\in\R$ and \cite{k2,k1}. See \ref{s:sub}, Eq.~\eqref{e:a}.
\begin{equation}\label{e:a}\norm{x}=1\end{equation}
\begin{equation}y=2\end{equation}
\begin{theorem}\label{t:b}Claim.\end{theorem}
\section{Two}\label{s:two}
Again \cite{k3} and \cite{k2}.\footnote{Note.}
\begin{figure}\caption{Cap}\label{f:c}\end{figure}
\begin{table}\caption{Tab}\label{t:t}\begin{tabular}{ll}\hline a&b\\\end{tabular}\end{table}
\foo{x}
\bibliographystyle{plain}\bibliography{r}
\end{document}`;
const r = renderLatex(doc, { math, bib });
check(r.labels['s:one'].num === '1' && r.labels['s:sub'].num === '1.1' && r.labels['s:two'].num === '2', 'section numbers');
check(r.labels['e:a'].num === '1' && r.labels['t:b'].num === '1.1', 'equation 1 and theorem 1.1 numbering');
check(r.labels['f:c'].num === '1' && r.labels['t:t'].num === '1', 'figure and table numbers');
check(JSON.stringify(r.cited) === '["k2","k1","k3"]', 'citation order of first appearance');
check(strip(r.html).includes('[2, 1]') || strip(r.html).includes('[1, 2]'), 'numbered citation group');
check(r.warnings.length === 1 && r.warnings[0].line === 16 && /\\foo/.test(r.warnings[0].msg), 'one warning, on line 17, naming \\foo');
check(!/\\R\b|\\norm/.test(strip(r.html)) && (r.html.match(/<math/g) || []).length >= 3, 'macros expanded into maths');
check(r.stats.sections === 3 && r.stats.equations === 2 && r.stats.footnotes === 1, 'stats');
check(/References/.test(r.html) && /Smith/.test(r.html) && /Doe/.test(r.html), 'reference list from the .bib');
const ay = renderLatex(String.raw`\documentclass{article}\begin{document}A \cite{k1}. B \citet{k2}.\bibliography{r}\end{document}`, { math, bib, cite: 'authoryear' });
check(/Smith/.test(strip(ay.html).split('References')[0]) && /2020/.test(strip(ay.html).split('References')[0]), 'author-year citations');
const bad = renderLatex(String.raw`\begin{document}See \ref{nope} and \cite{zzz}.\end{document}`, { math, bib });
check(bad.warnings.length >= 2 && bad.warnings.every((w) => w.line === 1), 'missing ref and cite warn with line');
const env = renderLatex('\\begin{document}\n\n\\begin{foo}\nx\n\\end{foo}\n\\end{document}', { math });
check(env.warnings.some((w) => w.line === 3 && /foo/.test(w.msg)), 'unsupported environment warns at its line');
const al = renderLatex(String.raw`\begin{document}\begin{align}a&=b\label{q1}\\ c&=d\label{q2}\end{align} \ref{q2}\begin{verbatim}\x{$}\end{verbatim}\end{document}`, { math });
check(al.labels.q1.num === '1' && al.labels.q2.num === '2' && /\\x\{\$\}/.test(al.html), 'align rows numbered; verbatim kept');
const lst = renderLatex(String.raw`\begin{document}\begin{enumerate}\item a\item b\begin{itemize}\item c\end{itemize}\end{enumerate}\end{document}`, { math });
check((lst.html.match(/<ol/g) || []).length === 1 && (lst.html.match(/<ul/g) || []).length === 1, 'nested lists');
const qh = renderLatex(String.raw`\begin{document}\begin{proof}Done. \qedhere\end{proof}\begin{proof}Again.\end{proof}\begin{ruledtabular}\begin{tabular}{ll}a&b\end{tabular}\end{ruledtabular}\end{document}`, { math });
check((qh.html.match(/∎/g) || []).length === 2 && !qh.warnings.some((w) => /ruledtabular/.test(w.msg)), 'a proof with \\qedhere has one end mark, not two; ruledtabular is accepted');
console.log(`latex-preview: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
