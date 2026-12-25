---
name: Scan page fixer
num: 3558
shelf: documents
code: T1458
section: pdf-pages
title: "Scan page fixer: merge front and back scans, remove blank pages"
summary: "Fix PDFs from a one-sided scanner: interleave fronts and backs in the right order, remove blank pages and drop exact repeats. Original pages are kept sharp."
status: live
ads: false
order: 3558
icon: file
works: offline
updated: 2026-12-07
related: [organise-pdf, scan-to-pdf, merge-documents]
sources:
  - "pdf.js (Mozilla) draws the small previews and pdf-lib copies the pages. Drawings are fibub's own (checked 2026-12-07)."
flow:
  - { icon: file, label: "Add scans" }
  - { icon: sliders, label: "Choose" }
  - { icon: download, label: "Save" }
---

## What it does

A scanner that only scans one side of the paper gives you two piles of pages: the fronts, then the backs. Joined as they come out, the pages are in the wrong order, there are blank backs in between, and sometimes the same page was scanned twice. This tool puts them right.

It interleaves fronts and backs (front 1, back 1, front 2, back 2, and so on), removes blank pages using a simple ink check, and removes pages that look exactly the same as an earlier one. It then saves a new PDF by copying your original pages, so text stays selectable and nothing is made blurry. After this you can reorder or rotate pages in [[organise-pdf]], or join other files with [[merge-documents]]. For paper that is not scanned yet, try [[scan-to-pdf]].

## How to use it

1. Pick how your scans look: two PDFs, or one PDF with all fronts then all backs.
2. Add the file or files.
3. Leave "backs come out last page first" ticked if you flipped the whole pile over to scan the backs.
4. Press "Check the pages". Small previews appear. Blank and repeated pages are unticked.
5. Tick or untick Keep on any page, then press "Download fixed PDF".

## What each setting does

- **Two PDFs or one PDF**: where the fronts and backs are. With one PDF, the first half is treated as fronts and the second half as backs.
- **Backs come out last page first**: when you flip a stack over, the last back is scanned first. This option puts them back in order.
- **Remove blank pages**: a page is blank if less than the chosen percentage of it is dark ink. The page edges are ignored.
- **Remove repeated pages**: drops pages whose small picture is exactly the same as an earlier page.

## Worked example

You scan 3 sheets. The fronts PDF has pages A, B, C. After flipping the pile, the backs PDF comes out as back 3, back 2 (blank), back 1. With "backs come out last page first" ticked, the order becomes A, back 1, B, back 2, C, back 3. Because back 2 is blank, if you leave "Remove blank pages" on, it is unticked, so 5 of the 6 pages are saved.

## FAQs

**Is my file uploaded?** No. Everything is done in your browser and it works offline once the page has loaded.

**Will the quality get worse?** No. Small previews are used only to judge the pages. The saved file copies the original pages.

**Why was a page with a little writing marked blank?** Raise or lower the blank limit. A very low value keeps nearly everything, a higher one removes faint pages. You can also tick any page back in.

**What if the counts of fronts and backs differ?** The tool tells you, and puts the extra pages at the end so nothing is lost.

**Does it work on password-protected PDFs?** No. Remove the password first.
