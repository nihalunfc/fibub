---
name: LaTeX to Word
num: 4011
shelf: documents
code: T1711
section: convert-files
title: "LaTeX to Word: convert .tex to a .docx with real Word equations (free)"
summary: "Paste a .tex file or open a project .zip and download a Word (.docx) file with real, editable equations, numbered sections, tables, figures, footnotes and a reference list from your .bib. Made on your device."
status: live
ads: false
order: 4011
icon: convert
works: offline
updated: 2026-12-08
related: [markdown-to-word, latex-preview, equation-converter]
sources:
  - "The .docx follows the Office Open XML standard (ECMA-376): WordprocessingML for the text and Office Math Markup Language (OMML) for equations, written by fibub's own code and zipped in your browser. LaTeX is read by the same engine as the LaTeX preview tool (a practical subset, not a TeX engine)."
flow:
  - { icon: file, label: "Open .tex" }
  - { icon: eye, label: "Preview" }
  - { icon: check, label: "Warnings" }
  - { icon: download, label: "Get .docx" }
---

## Turn a LaTeX paper into a Word file

Journals, supervisors and co-authors often want a Word file even when you write in LaTeX. This tool reads your .tex and builds a real .docx: headings, paragraphs, bold and italic, lists, footnotes, tables, figures with captions, theorems, numbered equations, cross-references and a reference list from your .bib. It does the everyday job people use Pandoc for with a LaTeX file and a command line, but in a web page, with no install and no upload.

The equations are the important part. Every inline and display formula becomes a real Word equation (OMML), not a picture, so in Word you can click it, edit it and change its font size. Fractions, sub- and superscripts, roots, Greek letters, sums and integrals with limits, matrices, cases, `\left ... \right` brackets and `align` blocks are supported.

Privacy: your files stay in your browser and nothing is uploaded. The page keeps working offline once it has loaded. To check the LaTeX first, use [[latex-preview]]; for a Markdown file use [[markdown-to-word]]; to turn a single formula into MathML or back, use [[equation-converter]].

![The converter showing the example paper: Word-ready preview with numbered sections, an equation, a table and references](/guides/latex-to-word/figure.png)

## How to use it

1. Paste your LaTeX into the box, or press **Open .tex or project .zip**. A zip may hold the main file, the files it pulls in with `\input` or `\include`, your .bib file and your pictures: the tool finds the main file (the one with `\documentclass`), puts the other files in place and collects the .bib and the PNG, JPEG and GIF pictures.
2. If you pasted only the main file, open **References (.bib) and pictures** to paste your .bib and add figures.
3. Read the Preview tab, then the Warnings tab. Each warning gives a line number; tap it to jump there.
4. Choose a file name and press **Download Word (.docx)**.

## What each setting does

- **Open .tex or project .zip**: reads one file, or a whole project folder zipped. Nothing leaves your device.
- **Citations**: Automatic follows your `\bibliographystyle` (plain gives [1], apalike gives (Smith, 2020)); Numbered and Author-year force one style.
- **Pictures**: PNG, JPEG and GIF are embedded at the width you gave in `\includegraphics`. PDF and EPS figures cannot be embedded here: export them as PNG, or the figure shows as a placeholder and a warning says which file.
- **File name**: the name of the downloaded .docx.

## What is converted

- Sections, subsections and paragraphs (Word Heading styles, with the LaTeX numbers written in), the title block, abstract and keywords.
- Bold, italic, underline, small caps, monospace, links, footnotes (real Word footnotes) and line breaks.
- Lists (itemize, enumerate, description), block quotes, verbatim code, theorem-like environments and proofs.
- Tables from `tabular` with rules (booktabs and `\hline`), merged cells and column alignment, with captions.
- Figures with captions; `\label` and `\ref`, `\eqref`, `\autoref` become the right numbers, and they are clickable in Word.
- `\cite`, `\citet`, `\citep` with your .bib into a numbered or author-year reference list, or a `thebibliography` block, or a .bbl file.
- Your own `\newcommand` macros, expanded before conversion.
- A table of contents when you use `\tableofcontents` (Word asks to update fields when you open the file: choose Yes).

## Worked example

The built-in example is a short paper with an abstract, two sections, a theorem, a table, a footnote, two citations and this equation:

`\begin{equation} \bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i, \end{equation}`

In the Word file it becomes one display equation: x with a bar, equals a fraction 1 over n, then a summation sign with i = 1 below and n above, with its number (1) at the right margin. The sentence "Equation (1) gives the values in Table 1" reads both numbers from `\eqref` and `\ref`. The two `\cite` keys give [1] and [2] and two lines in the reference list, in the order they were first cited. The preview and the downloaded file agree on every number.

## Limits: what Pandoc does that this does not

- Pandoc reads far more LaTeX (many packages, custom environments, TikZ labels) and can use a Word reference.docx for styles; this tool uses one built-in clean style set.
- Pandoc can run a citeproc style (CSL) for exact journal reference formats; this tool writes numbered or author-year lists in one general style. Check the list against your journal's rules.
- Heading numbers are typed text, not Word's automatic numbering. Equation numbers sit in the right margin by tab.
- Equations the maths reader does not know (some packages, `\substack`, tikz-cd) stay as TeX text with a warning. Unknown text commands are skipped and their text is kept.
- Figures from PDF, EPS or TikZ cannot be embedded; there is no page layout (columns, floats) because Word reflows the text.
- It never runs TeX, so macros that compute things are not run.

## FAQs

**Are the equations pictures?** No. They are real Word equations, and Word, LibreOffice Math and Google Docs can edit them.

**Does it upload my paper?** No. Everything happens in your browser.

**My equation number is missing.** Only `equation`, `align` and similar numbered environments get numbers; `equation*` and `\[ \]` do not, as in LaTeX.

**Why do I see "Maths problem" in Warnings?** That formula uses a command the maths reader does not know. The TeX is kept as red text so you can fix it by hand.

**Can I convert a thesis with many chapters?** Yes, if the chapters are pulled in with `\input` or `\include` and you open the project as a zip. Very large figures make the .docx large.
