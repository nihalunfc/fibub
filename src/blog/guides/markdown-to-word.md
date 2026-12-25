---
title: "What is inside a .docx file, and how Markdown maps onto Word styles"
seoTitle: "How Markdown maps to Word styles inside a .docx"
summary: "A .docx is a zip of XML files. See how Markdown headings, lists, tables and links become real Word styles, and why that matters for the navigation pane."
tools: [markdown-to-word, markdown-to-pdf, word-counter, text-cleaner]
updated: 2026-12-06
sources:
  - "The .docx file follows the Office Open XML (ECMA-376) layout for paragraphs, styles, lists, tables and hyperlinks, written by fibub's own code and zipped in your browser. Markdown follows CommonMark for the parts listed on the tool page."
---

Markdown is how many people write notes, README files and AI chat answers, but offices still trade Word files. This article explains what a Word file actually is, why a pasted note often comes out as one long run of plain paragraphs, and how a proper conversion keeps headings, lists and tables working. It is for writers, students and developers who draft in plain text. To tidy pasted text before converting, use the [[text-cleaner]]; to check the length against a word limit, the [[word-counter]]; and when the reader needs a fixed layout instead, make a PDF with [[markdown-to-pdf]].

## What it is

**A .docx is a zip folder.** Rename one to .zip and open it, and you find a few small XML text files. The ones that matter:

- `word/document.xml`: the text, as a list of paragraphs (`<w:p>`), each made of runs (`<w:r>`) of text with the same formatting. Tables are `<w:tbl>` with rows (`<w:tr>`) and cells (`<w:tc>`).
- `word/styles.xml`: named styles such as Normal, Heading 1 and Quote, with their font, size and spacing.
- `word/numbering.xml`: how bullets and numbers are drawn at each indent level.
- `word/_rels/document.xml.rels`: the addresses that links point to.
- `[Content_Types].xml` and `_rels/.rels`: a table of contents for the zip itself.

**Markdown marks structure, not looks.** A `#` line says "this is a level-1 heading", not "this is 28-point bold". A good converter therefore maps each Markdown mark to a Word **style**, not to direct formatting:

| Markdown | Word |
|---|---|
| `#` to `######` | Heading 1 to Heading 6 styles |
| `- item`, `1. item` | List paragraphs with real bullet or number definitions |
| `**bold**`, `*italic*`, `~~strike~~` | Bold, italic and strike on the run |
| `[text](https://...)` | A hyperlink plus a relationship holding the address |
| pipe table | A Word table, header row repeated on each page |
| `> quote`, code fence | Quote and Code Block paragraph styles |

Using styles is what makes the navigation pane, an automatic table of contents and "change all headings at once" work afterwards. Bold text that merely looks like a heading does none of that.

## How to use it

1. Paste your Markdown into the [[markdown-to-word|Markdown to Word converter]], or open a .md or .txt file.
2. Check the preview. If a list shows as a paragraph, add a blank line before it; if a table shows as text, check the `|---|` line under the header.
3. Look at the line under the box: it counts words and blocks, a quick sign that the structure was read.
4. Type a file name and press **Download Word (.docx)**.
5. Open the file in Word, Google Docs, LibreOffice or Pages and switch on the navigation pane to see the headings.

## A worked example

Take this short site-visit note (made up for this article):

```markdown
# Site visit, 3 December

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
```

The converter reads **8 blocks**: a Heading 1, a paragraph, a Heading 2, two numbered items, one bullet indented one level under item 2, a table and a quote. In `document.xml` that gives 3 paragraphs with list numbering, one hyperlink, and a table of **3 rows** (1 header and 2 body rows) by 3 columns, with Qty and Cost right-aligned because of the `--:` marks. The finished file is **4,026 bytes**, about 4 KB.

## Checked with the tools

The block list, row count, list count, link count and file size above came from running the tool's own code (`parse`, `docxParts` and `markdownToDocx` in `src/lib/docs/mddocx.ts`) on the note in Node. The chart feeds it longer and longer documents and weighs the result.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="The .docx is about 3.6 KB for 72 words and 21.2 KB for 8640 words; the Markdown grows from 0.4 to 44.2 KB." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A .docx starts at a few KB and then grows slowly</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A .docx starts at a few KB and then grows slowly</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="171" x2="171" y1="232" y2="236" style="stroke:var(--muted)"/><text x="171" y="249" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="283.9" x2="283.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="283.9" y="249" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="396.9" x2="396.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="396.9" y="249" text-anchor="middle" style="fill:var(--muted)">6e+3</text><line x1="509.9" x2="509.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="509.9" y="249" text-anchor="middle" style="fill:var(--muted)">8e+3</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Words of Markdown</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">File size (KB)</text><path d="M62.1 218.9L66.1 218.2L78.3 216.3L98.7 213.4L139.3 208L220.7 197.1L383.3 176.3L546 154.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M62.1 230.5L66.1 229.5L78.3 225.4L98.7 218.5L139.3 204.7L220.7 178.5L383.3 125.3L546 71.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">.docx from the tool</text><line x1="220.8" x2="232.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:4 4"/><text x="236.8" y="40" style="fill:var(--muted)">The Markdown text</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Size of the Word file the tool makes against the length of the Markdown, for documents built from repeated sections (a heading, a 60-word paragraph of ordinary prose and a 3-item list). The fixed parts (styles, numbering, zip headers) cost about 4 KB; after that, zip compression keeps the .docx well below the plain text.</figcaption></figure>
<!-- /fig:size -->

A one-page note makes a .docx bigger than its Markdown, because the styles and numbering parts are always there. Past about 1,500 words the zip compression wins and the Word file is smaller than the text it came from.

## Where it is used

- **Reports from notes:** engineers and researchers draft in Markdown and hand a Word file to managers or clients who edit with tracked changes.
- **AI answers:** chat tools reply in Markdown; converting keeps the headings and tables when the answer goes into a report.
- **Course work:** students write in a plain editor and submit the .docx a school portal asks for.
- **Documentation:** a README becomes a printable handout without retyping.

## Common mistakes

- **No blank line before a list or table.** Many Markdown readers then treat it as part of the paragraph. Leave an empty line above.
- **Indenting nested lists by one space.** The converter reads nesting in steps of two spaces. Use two or four.
- **Expecting pictures to come across.** Images are not embedded; they appear as `[image: description]`. Insert them in Word afterwards.
- **Fixing looks with direct formatting.** Changing one heading's font by hand breaks the "change all headings" benefit. Edit the Heading style instead.

## Questions people ask

**Why does my file use Calibri?** The converter sets Calibri 11 point as the Normal style because almost every Word install has it. Change the Normal style once and the whole document follows.

**Will a table of contents work?** Yes. Because headings use Word's own Heading styles, Insert > Table of Contents in Word builds one straight away.

**Is a .docx safe to open?** A file made this way holds only text, styles and link addresses. It has no macros, which Word keeps in a different file type (.docm).
