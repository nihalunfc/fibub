---
name: Markdown table maker
num: 3151
shelf: everyday
code: T1132
section: dev-text
title: "Markdown table generator: build a table and copy it as Markdown, HTML or LaTeX"
seoTitle: "Markdown table generator: free online tool"
summary: "Fill an editable grid, set each column's alignment, paste cells from Excel or a CSV, and copy the table as Markdown, HTML or LaTeX. Paste an existing Markdown table to edit it again. Everything stays in your browser."
status: live
ads: false
order: 3151
icon: sliders
works: offline
updated: 2026-12-06
related: [table-converter, csv-profiler, json-formatter]
sources:
  - "Markdown pipe-table syntax follows GitHub Flavored Markdown (github.github.com/gfm, tables extension), checked 2026-12-05; a pipe inside a cell is written as \\| and a line break as <br>. HTML and LaTeX are written by fibub (LaTeX uses the plain tabular environment and escapes # $ % & _ { } ~ ^ | < > and backslash)."
flow:
  - { icon: table, label: "Fill grid" }
  - { icon: sliders, label: "Align" }
  - { icon: check, label: "Choose" }
  - { icon: copy, label: "Copy" }
---

## What it does

Markdown tables are awkward to type by hand because every column has to line up with pipes and dashes. This tool gives you a grid like a small spreadsheet. You fill it in, choose how each column is aligned, and it writes the table as **Markdown** (the kind used on GitHub, in README files and in many notes apps), as an **HTML** table, or as a **LaTeX** table for documents and papers.

It also works the other way: paste an existing Markdown table and it fills the grid so you can change a cell, add a row or fix the alignment. Nothing leaves your browser. To tidy a data table with rounding and significant figures, use [[table-converter]]; to look at a CSV first, [[csv-profiler]]; and for JSON data, [[json-formatter]].

## How to use it

1. Type in the grid. An example table is already there.
2. Use **Add row**, **Add column** and the Remove buttons to change its size. Pick Left, Centre or Right for each column.
3. Choose Markdown, HTML or LaTeX, and whether the first row is the header.
4. Press **Copy** or **Download**.

To bring in data, copy cells in Excel or Google Sheets and paste them into any box of the grid. They spread out from that box. You can also open "Paste a table or Markdown to load it" and paste CSV, tab-separated text or a Markdown table.

## What each option does

- **Alignment**: Left, Centre and Right write `:---`, `:---:` and `---:` in the line under the header. Auto leaves it plain.
- **First row is the header**: Markdown always needs a header row. Untick the box and the header line is left blank.
- **Line up the columns**: pads the cells with spaces so the raw Markdown looks tidy. Untick it for the shortest text.
- **LaTeX**: writes a `tabular` with horizontal lines. Special characters such as & and % are escaped for you.

## Worked example

The example table has three columns and four rows (a header and three tools). With the alignments Left, Centre, Right and padding on, the Markdown is five lines and 184 characters, starting `| Tool           | Runs in | Price |` followed by `| :------------- | :-----: | ----: |`. Choose HTML to get a table with `text-align` styles, or LaTeX to get `\begin{tabular}{l c r}`.

## FAQs

**What if a cell contains a pipe?** It is written as `\|` so the table does not break. Line breaks inside a cell become `<br>`.

**Does every site render Markdown tables?** GitHub, GitLab, most notes apps and many blog systems do. Some older Markdown renderers do not, and then the HTML output is the safe choice.

**Is there a size limit?** The grid keeps up to 500 rows and 40 columns, which is plenty for a pasted table.

**Is my data uploaded?** No. It is processed in your browser, and nothing is saved when you leave.
