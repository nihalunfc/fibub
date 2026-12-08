---
name: PRISMA diagram
num: 3313
shelf: science
code: T1290
section: writing-and-publishing
title: "PRISMA flow diagram generator: PRISMA 2020 flow chart for a systematic review"
summary: "Type the counts from your searches and screening and get a PRISMA 2020 flow diagram with the sums done for you and warnings when numbers do not add up. Download SVG, PNG (300 dpi) or PDF. Nothing is uploaded."
status: live
ads: false
order: 3313
icon: check
works: offline
updated: 2026-12-06
related: [citation-generator, reference-list-checker, meta-analysis, bibtex-cleaner, review-screening, reporting-checklist]
sources:
  - "Page MJ, McKenzie JE, Bossuyt PM, et al. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. BMJ 2021;372:n71. doi:10.1136/bmj.n71 (checked 2026-12-06)."
  - "PRISMA 2020 flow diagram (new systematic reviews: databases and registers only, and the version with other sources), prisma-statement.org, CC BY 4.0 (checked 2026-12-06). The drawing here is fibub's own layout; no template file is copied. Check the official site for the current template and your journal's instructions."
  - "Sums: records screened = identified - removed before screening; reports sought = screened - excluded; reports assessed = sought - not retrieved; reports included = assessed - excluded with reasons."
flow:
  - { icon: table, label: "Counts" }
  - { icon: check, label: "Check" }
  - { icon: chart, label: "Diagram" }
  - { icon: download, label: "Download" }
---

## What it does

A systematic review has to show how many records were found, screened, excluded and kept. The PRISMA 2020 flow diagram is the standard way to show it, and redoing the boxes by hand every time a number changes is slow and error prone. Type your counts into the form and the diagram redraws, with the subtraction done for you: records screened, reports sought, reports assessed and reports included are worked out from what you enter. If a number cannot be right (more records removed than found, more exclusions than reports assessed, more studies than reports) a warning says exactly which.

There are two versions: **databases and registers** only, and **plus other sources** (websites, organisations, citation searching), which adds the second column of the official 2020 template. Keep your sources tidy with [[citation-generator]] and [[reference-list-checker]], and pool the included studies with [[meta-analysis]].

## How to use it

1. Choose the version at the top.
2. List each database and register with its record count, then the records removed before screening (duplicates, automation, other reasons).
3. Type the records excluded at screening, the reports not retrieved, and each reason for excluding a report with its count.
4. For the other-sources version, list those sources and their reports sought, not retrieved and excluded.
5. Type the number of studies included. Check the warnings, then download the diagram.

## What each setting does

- **Lists**: add one row per database, register, source or reason; each row has a name and a count.
- **Studies included**: typed by you, because one study can have several reports.
- **Fill with an example / Clear everything**: start from sample numbers or from blank.
- **Downloads**: SVG for editing in Inkscape or Illustrator, PNG at 300 dpi for a manuscript, and a vector PDF.

## Worked example

The example has 412 + 530 + 388 = 1330 records from databases and 64 from a register: 1394 identified. Removing 421 duplicates, 35 flagged by automation and 10 for other reasons leaves 928 screened. Excluding 870 leaves 58 reports sought; 4 not retrieved leaves 54 assessed; 18 + 11 + 7 = 36 excluded with reasons leaves 18 reports included, from 16 studies. With the other-sources version, 25 more records give 23 reports assessed and 20 included, so 38 reports in all.

## FAQs

**Can I fill it from my screening?** Yes: the [[review-screening]] tool counts your records, duplicates and exclusions and opens this page with those numbers filled in (they travel in the page address only, nothing is uploaded). Check the numbers and add your databases, reasons and included studies.

**Is this the official template?** No. It is drawn by fibub to follow the PRISMA 2020 flow diagram; for the official files see prisma-statement.org. How to cite: Page MJ et al. BMJ 2021;372:n71.

**Does it cover updated reviews?** Not yet: only new reviews, with or without other sources.

**Why do I get a warning for studies?** A study has at least one report, so studies included cannot exceed reports included.

**Is my data stored?** No. Everything stays in the page.
