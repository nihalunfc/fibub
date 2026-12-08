---
name: Markdown to Word
num: 3171
shelf: documents
code: T1152
section: convert-files
title: "Markdown to Word: convert Markdown to a .docx file, free"
summary: "Write or paste Markdown, check the preview, and download a real Word (.docx) file with headings, lists, tables, links and code. Made on your device."
status: live
ads: false
order: 3171
icon: convert
works: offline
updated: 2026-12-05
related: [markdown-to-pdf, file-converter, word-counter, text-cleaner, meeting-minutes-maker, latex-to-word]
sources:
  - "The .docx file follows the Office Open XML (ECMA-376) layout for paragraphs, styles, lists, tables and hyperlinks, written by fibub's own code and zipped in your browser. Markdown follows CommonMark for the parts listed on this page."
flow:
  - { icon: pencil, label: "Write" }
  - { icon: eye, label: "Preview" }
  - { icon: download, label: "Get .docx" }
---

## Turn Markdown into a Word document

Markdown is plain text with simple marks: `#` for a heading, `**bold**`, `- ` for a list. This tool turns it into a real Word file. Headings use Word's own Heading styles (so the navigation pane and a table of contents work), lists use real Word lists, and tables are real tables. Open the result in Word, Google Docs, LibreOffice or Pages and keep editing.

The file is built in your browser and never uploaded, and the page keeps working with no internet once it is open. If you want a PDF instead, use [[markdown-to-pdf]]; to change other kinds of files, try the [[file-converter]]; and to count the words first, use the [[word-counter]].

## How to use it

1. Paste your Markdown, or open a .md or .txt file. A sample is there to start with.
2. Check the preview on the right. It shows the same structure the Word file will have.
3. Type a file name and press **Download Word (.docx)**.

## What is supported

- **Headings** `#` to `######` become Heading 1 to 6.
- **Bold, italic, strike and code**: `**bold**`, `*italic*`, `~~strike~~`, backtick code (shown in a monospace font).
- **Lists**: bullets (`-`, `*`, `+`), numbered lists, and nested lists indented by two spaces. Numbered lists keep their starting number.
- **Links**: `[text](https://...)` become clickable links. Only web and email addresses are linked.
- **Tables**: pipe tables, with `:--`, `:-:` and `--:` setting left, centre and right alignment.
- **Quotes, code blocks and lines**: `>` quotes, fenced code blocks, and `---` rules.
- **Pictures** are not embedded; they appear as their description in brackets so nothing is lost silently.

## Worked example

A note with one heading, a 3-item list and a 2-row table gives 5 blocks: 1 heading, 3 list items and 1 table. The table of `| Item | Qty |` with 2 data rows becomes a Word table with 3 rows (1 header and 2 body rows) and 2 columns.

## FAQs

**Will it look like my preview?** Close. Word uses its own fonts (Calibri), so spacing can differ a little.

**Does it work offline?** Yes, once the page has loaded.

**Can I convert Word back to Markdown?** Not with this tool.

**Is my text stored?** No. It stays on this page until you close it.
