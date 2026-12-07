---
name: Markdown to HTML
num: 3565
shelf: everyday
code: T1465
section: dev-text
title: "Markdown to HTML: convert Markdown to clean HTML, and back"
summary: "Turn Markdown into clean HTML with a live preview, or turn HTML back into Markdown. Copy the result or download it. Pasted text is never run and never leaves your device."
status: live
ads: false
order: 3565
icon: convert
works: offline
updated: 2026-12-07
related: [markdown-to-pdf, markdown-table-maker, code-beautifier]
sources:
  - "Markdown rules follow the CommonMark specification (spec.commonmark.org) with GitHub-style tables, task lists and strikethrough (GitHub Flavored Markdown spec, github.github.com/gfm), checked 2026-12-07. This tool covers the common parts, not every edge case."
flow:
  - { icon: pencil, label: "Paste" }
  - { icon: convert, label: "Convert" }
  - { icon: eye, label: "Preview" }
  - { icon: copy, label: "Copy" }
---

## What it does

Markdown is a light way of writing headings, lists and links with plain characters, and many sites, notes apps and README files use it. HTML is what a web page is made of. This tool turns Markdown into clean HTML as you type, shows how it will look, and can also go the other way: paste HTML and get Markdown back.

The HTML is plain and tidy, with no styles or scripts added. Any raw HTML you type inside Markdown is shown as text rather than run, so the preview is safe even for text you did not write. When you need a printable file next, try [[markdown-to-pdf]]; for tables, [[markdown-table-maker]] is quicker; and [[code-beautifier]] will lay out the finished HTML with indents.

## How to use it

1. Choose **Markdown to HTML** or **HTML to Markdown**.
2. Paste or type in the top box. The result and the preview update at once.
3. Press **Copy** to put the result on your clipboard, or **Download** to save it as a file (.html or .md).

## What each setting does

- **Make a full web page**: wraps the result in html, head and body tags with a title taken from your first heading, so you can save it and open it in a browser.
- **Keep id on headings**: adds an id to each heading so links such as #my-heading can jump to it. Off by default for cleaner output.
- **HTML to Markdown**: reads your HTML the way a browser does, then writes headings, bold, italic, links, images, lists, code blocks, quotes and tables as Markdown. Scripts and styles are left out.

## Worked example

Type this Markdown:

`# Hello` then a blank line, then `This is **Markdown**.`

The result is `<h1>Hello</h1>` followed by `<p>This is <strong>Markdown</strong>.</p>`. Switch on the full web page option and the same text is wrapped in a complete page titled Hello. In the other direction, `<h2>Title</h2><p>Hi <strong>you</strong></p>` becomes `## Title`, a blank line, and `Hi **you**`.

## FAQs

**Is it safe to paste text from the internet?** Yes. Raw HTML in the Markdown is escaped, and the preview never runs scripts or event handlers. Links must start with http, https, mailto or #.

**Which Markdown is supported?** Headings, paragraphs, bold, italic, strikethrough, inline code, fenced code blocks, ordered, unordered and task lists, links, images, tables and blockquotes. Footnotes and some rare features are not.

**Why did my HTML lose its styling?** Markdown has no colours, fonts or layout, so the Markdown version keeps structure and text only.

**Does anything get uploaded?** No. The conversion runs in your browser, and it works offline once the page has loaded.
