---
name: LaTeX preview
num: 3335
shelf: science
code: T1312
section: research
title: "LaTeX preview: live LaTeX viewer in your browser, no install"
summary: "Type or paste LaTeX and see the page next to it as you type: numbered sections, equations, tables, figures, theorems and citations from your .bib file. Nothing is uploaded."
status: live
ads: false
order: 3335
icon: pencil
works: offline
updated: 2026-12-07
related: [equation-converter, formula-writer, bibtex-cleaner, citation-generator, markdown-to-word, latex-to-word]
seoTitle: "LaTeX preview: live viewer in your browser"
sources:
  - "Maths is drawn by temml (MIT licence), which turns LaTeX maths into MathML. The document layer (sections, labels, citations, floats, macros) is fibub's own and covers the common article subset."
  - "Numbering follows the LaTeX defaults: sections within the document, equations and theorems counted as in the article class, figures and tables in order."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: eye, label: "Preview" }
  - { icon: check, label: "Fix" }
  - { icon: download, label: "Save" }
---

## What it does

This page shows your LaTeX as a finished-looking page while you type, the way an online editor does, but everything happens in your browser and nothing is uploaded. It understands the part of LaTeX that most papers, theses and lab reports use: `\section` and friends with automatic numbers, `\label` and `\ref`, equations and `align` blocks drawn with real maths, lists, tables with `booktabs` rules and `\multicolumn`, figures and tables with captions, footnotes, theorems and proofs, `\newcommand` macros, `verbatim`, and citations that read from a .bib file you paste.

It is a quick preview, not a TeX engine. Page breaks, fonts and spacing will not match pdfLaTeX, and packages that change the layout are ignored. What you get instead is speed and honesty: every command the page does not understand is listed under Warnings with its line number, so you know what to check in the full build. If you have the pieces in other formats, [[equation-converter]] turns a formula into LaTeX, and [[bibtex-cleaner]] tidies a .bib file before you paste it here.

## How to use it

1. Type or paste your LaTeX in the Source box. The page loads with a short example so you can see what it does.
2. Open **References (.bib) and pictures** to paste your .bib file. Add pictures there too if your document uses `\includegraphics`; they stay on your device.
3. Read the preview. On a phone, use the Preview tab; on a computer it sits beside the source.
4. Open Warnings. Tap a line number to jump to that line in the source.
5. Download the result as a web page, a Word file, or print it to PDF from your browser.

## What each setting does

- **Example**: loads a sample document (short paper, maths notes, lab report) so you can try the commands.
- **Citations**: Automatic follows your `\bibliographystyle` (plain gives [1], apalike gives (Smith, 2020)); the other two force one style.
- **Keep my draft on this device**: off by default. When ticked, your text is saved in this browser only so it is there next visit. **Clear saved draft** removes it.
- **Download HTML**: a single page with its styles inside; it opens anywhere.
- **Download Word**: a .docx with headings, lists, tables and the plain-text form of equations. Complex layouts will need a tidy in Word.
- **Print or save as PDF**: uses your browser's print dialog and prints only the page, not the editor.

## Worked example

With the built-in short paper, `\section{Introduction}` becomes section 1 and `\section{Results}` becomes section 2. The `equation` block labelled `eq:mean` is numbered (1), and `Equation~\eqref{eq:mean}` in the text turns into the link "Equation (1)". The two `\cite` commands are numbered in order of first use, [1] for Shannon and [2] for Knuth, and the list at the end is built from the .bib entries in that order. Add `\foo{x}` anywhere and the Warnings tab gains one line, "Unsupported command \foo was skipped", with the line number.

## FAQs

**Is my document uploaded?** No. The page works offline once loaded, and your text is stored only if you tick the box.

**Why does my page look different from the PDF?** This is a preview of structure and maths, not a layout engine. Fonts, margins, line breaking and float placement come from the real LaTeX run.

**Which packages work?** The commands from amsmath, amsthm and booktabs that are listed above work. Layout-only packages are ignored; TikZ, pgfplots and beamer are not drawn, and the page says so.

**Can I use my own macros?** Yes. `\newcommand`, `\renewcommand` and `\def` with arguments are expanded before drawing, so errors point to the right line.

**What if a formula will not draw?** The preview shows the formula text in red and adds a warning with the line. The usual causes are a missing brace or a command from a package that is not loaded.

**Can I cite without a .bib file?** Yes: a `thebibliography` block with `\bibitem` entries works too.

**Which equations get numbers?** `equation`, and each row of `align` and `gather`, unless you add `\nonumber`. Starred environments and `\[ ... \]` are not numbered.

**Can I save the result as PDF?** Choose Print or save as PDF and pick "Save as PDF" in the browser's print box.
