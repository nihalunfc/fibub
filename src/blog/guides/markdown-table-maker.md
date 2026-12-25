---
title: "How Markdown tables work: pipes, alignment colons and escaping"
seoTitle: "How Markdown tables work: pipes, colons and escaping"
summary: "The rules behind a Markdown pipe table: the header line, the colons that set alignment, escaping a | inside a cell, and when HTML or LaTeX suits better."
tools: [markdown-table-maker, table-converter, csv-profiler, json-formatter]
updated: 2026-12-06
sources:
  - "Markdown pipe-table syntax follows GitHub Flavored Markdown (github.github.com/gfm, tables extension), checked 2026-12-05; a pipe inside a cell is written as \\| and a line break as <br>. HTML and LaTeX are written by fibub (LaTeX uses the plain tabular environment and escapes # $ % & _ { } ~ ^ | < > and backslash)."
---

Markdown tables are drawn with pipes and dashes, so the raw text already looks like a grid. The rules are short but strict, and one stray pipe breaks the whole table. This guide explains them for anyone writing a README, a wiki page or notes, and shows what the Markdown table maker does for you. To round or tidy numbers before they go in a table, use the [[table-converter]]; to look over a CSV file first, the [[csv-profiler]]; and for data that arrives as JSON, the [[json-formatter]].

## What it is

A Markdown table, in the GitHub Flavored Markdown (GFM) style that most sites use, has three parts:

1. **The header row**: cell texts separated by pipes, `| Item | Qty | Price |`.
2. **The delimiter row**: one group of dashes per column, `| --- | --- | --- |`. This line is what turns plain text into a table. Without it you just have a line with pipes in it.
3. **Body rows**: one line per row, in the same pipe style.

**Alignment** lives in the delimiter row. A colon on the left (`:---`) means left-aligned, colons on both sides (`:---:`) mean centred, and a colon on the right (`---:`) means right-aligned. No colon leaves it to the site, which is usually left.

**The outer pipes and the spaces are optional.** `a|b` and `| a | b |` mean the same thing; lining columns up only helps people reading the source.

**Some characters need care.** A `|` inside a cell would start a new column, so it is written `\|`. A table cell cannot hold a real line break; `<br>` is used instead. Every table must have a header row: GFM has no headerless table.

**HTML and LaTeX** are the same table in other languages: HTML works where Markdown tables are not supported, and LaTeX's `tabular` is for papers, where `&`, `%` and `_` must be escaped.

## How to use it

1. Open the tool. An example table is already in the grid; press **Clear table** to start empty, or type over it.
2. Use **Add row** and **Add column** to change the size, and the small remove buttons to delete a row or column.
3. Pick **Auto**, **Left**, **Centre** or **Right** above each column.
4. To bring in data, paste cells copied from a spreadsheet into any box, or open **Paste a table or Markdown to load it**, paste CSV, tab-separated text or a Markdown table, and press **Load into the grid**.
5. Choose **Markdown**, **HTML** or **LaTeX**, and set **First row is the header** and **Line up the columns (Markdown)**.
6. Press **Copy** or **Download**.

## A worked example

A school club lists its supplies with three columns: Item (left), Qty (centred) and Price in dollars (right). One item is called "Notebook, A4 | lined", with a pipe in the name, and another is "Paper & card".

| Item | Qty | Price |
| :--- | :-: | ---: |
| Notebook, A4 \| lined | 3 | 2.50 |
| Paper & card | 10 | 0.80 |
| Stapler | 1 | 7.25 |

With **Line up the columns** ticked, the tool writes the pipe in the first item as `\|`, which makes that cell 21 characters wide, so the whole first column is padded to 21. The delimiter row becomes `| :-------------------- | :-: | ----: |`. The five lines take **199 characters**. Untick the box and the same table is **131 characters**, with the short delimiter `| :-- | :-: | --: |`. Both render the same.

Switch to **LaTeX** and the table starts `\begin{tabular}{l c r}`; "Paper & card" becomes `Paper \& card`, and the pipe becomes `\textbar{}` so it prints as a bar. Pasted back into the loader, the Markdown fills the grid again with the same alignments.

## Checked with the tools

Every figure in the example came from the tool's own code (`toMarkdown()`, `toLatex()` and `parseTable()` in `src/lib/dev/mdtable.ts`) run in Node, including the round trip. While checking, we found that a backslash in a cell came out of the LaTeX output as `\textbackslash\{\}`, which prints the wrong symbols, and that `|`, `<` and `>` were left as they were, which LaTeX's default fonts print as other characters. Both are now fixed.

The chart repeats the example's three rows to build bigger tables and counts the characters in each format.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With 30 rows the table takes 5062 characters as HTML, 1279 as lined-up Markdown, 1097 as LaTeX and 932 as compact Markdown." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Characters needed for the same table</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Characters needed for the same table</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--line)"/><text x="52" y="195.3" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6e+3</text><line x1="125.3" x2="125.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="125.3" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="209.4" x2="209.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="209.4" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="293.6" x2="293.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="293.6" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="377.7" x2="377.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="377.7" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="461.9" x2="461.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="461.9" y="279" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Rows below the header</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters</text><path d="M58 248.6L74.8 242.8L91.7 237.4L108.5 231.5L125.3 225.7L142.1 220.2L159 214.3L175.8 208.5L192.6 203.1L209.4 197.2L226.3 191.4L243.1 186L259.9 180.1L276.8 174.3L293.6 168.8L310.4 162.9L327.2 157.1L344.1 151.7L360.9 145.8L377.7 140L394.6 134.6L411.4 128.7L428.2 122.9L445 117.4L461.9 111.5L478.7 105.7L495.5 100.3L512.3 94.4L529.2 88.6L546 83.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 257.8L74.8 256.4L91.7 255L108.5 253.6L125.3 252.1L142.1 250.7L159 249.3L175.8 247.9L192.6 246.5L209.4 245.1L226.3 243.7L243.1 242.2L259.9 240.8L276.8 239.4L293.6 238L310.4 236.6L327.2 235.2L344.1 233.8L360.9 232.4L377.7 230.9L394.6 229.5L411.4 228.1L428.2 226.7L445 225.3L461.9 223.9L478.7 222.5L495.5 221L512.3 219.6L529.2 218.2L546 216.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 257.3L74.8 256.2L91.7 255.4L108.5 253.7L125.3 252.6L142.1 251.8L159 250.2L175.8 249.1L192.6 248.2L209.4 246.6L226.3 245.5L243.1 244.7L259.9 243L276.8 241.9L293.6 241.1L310.4 239.5L327.2 238.4L344.1 237.5L360.9 235.9L377.7 234.8L394.6 233.9L411.4 232.3L428.2 231.2L445 230.4L461.9 228.8L478.7 227.7L495.5 226.8L512.3 225.2L529.2 224.1L546 223.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 259.2L74.8 258.2L91.7 257.4L108.5 256.1L125.3 255L142.1 254.2L159 252.9L175.8 251.9L192.6 251.1L209.4 249.8L226.3 248.8L243.1 247.9L259.9 246.6L276.8 245.6L293.6 244.8L310.4 243.5L327.2 242.5L344.1 241.6L360.9 240.3L377.7 239.3L394.6 238.5L411.4 237.2L428.2 236.2L445 235.4L461.9 234.1L478.7 233L495.5 232.2L512.3 230.9L529.2 229.9L546 229.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">HTML</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">Markdown, lined up</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="284.4" y="40" style="fill:var(--muted)">LaTeX</text><line x1="330.4" x2="342.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="346.4" y="40" style="fill:var(--muted)">Markdown, compact</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The worked example's three rows repeated to make tables of 1 to 30 rows, written by the tool's own toMarkdown, toHtml and toLatex. At 30 rows: HTML 5062, Markdown lined up 1279, LaTeX 1097, Markdown compact 932 characters.</figcaption></figure>
<!-- /fig:size -->

HTML is about four times longer because every cell carries its own tags and alignment style. Lined-up Markdown costs extra spaces, but it is the version people can read in a code review.

## Where it is used

- **Software documentation.** README files on GitHub and GitLab use pipe tables for options, commands and version support.
- **Notes and knowledge bases.** Many notes apps and wikis accept Markdown, so a table typed once moves between them.
- **Research writing.** The LaTeX output drops straight into a paper or thesis, with special characters already escaped.

## Common mistakes

- **Missing the delimiter row.** Without the dashes under the header the text shows as plain lines with pipes.
- **An unescaped pipe in a cell.** It adds an extra column. Write `\|`, or let the tool do it.
- **Uneven column counts.** A row with fewer cells is padded on most sites, but a row with more is cut. The tool always writes the same number of cells per row.
- **Pasting LaTeX without escaping.** A bare `%` comments out the rest of the line. Copy from the LaTeX output instead.

## Questions people ask

**Can I put bold text or links in a cell?** Yes. Ordinary Markdown such as `**bold**` and `[text](link)` works inside cells on most sites.

**Why does my table look fine on GitHub but not elsewhere?** Pipe tables are an extension, not part of the original Markdown. Some renderers do not support them; use HTML there.

**How many dashes do I need?** One per column is enough; three is the usual habit.
