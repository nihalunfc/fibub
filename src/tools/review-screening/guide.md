---
name: Review screening
num: 3713
shelf: science
code: T1560
section: writing-and-publishing
title: "Systematic review screening: import records, remove duplicates, screen titles and abstracts with a second reviewer"
seoTitle: "Systematic review screening tool (free, private)"
seoDescription: "Screen titles and abstracts for a systematic review in your browser: import RIS, BibTeX, CSV or PubMed files, remove duplicates, check kappa."
summary: "Import records from your searches, mark duplicates, then include, exclude or maybe each title and abstract with keyboard shortcuts and highlighted keywords. Compare with a second reviewer, see Cohen's kappa and conflicts, and get the counts for a PRISMA diagram. Nothing is uploaded."
status: live
ads: false
order: 3713
icon: search
works: offline
updated: 2026-12-08
related: [prisma-flow-diagram, reference-library, meta-analysis]
sources:
  - "Cohen's kappa follows Cohen J, Educational and Psychological Measurement 1960;20:37-46. The words for its size follow Landis JR and Koch GG, Biometrics 1977;33:159-174."
  - "The PRISMA numbers follow the PRISMA 2020 flow diagram (Page MJ et al., BMJ 2021;372:n71). The duplicate rule (same DOI or PubMed ID, same title, or a very close title in the same year) is fibub's own and is checked in the tests."
  - "The example records are made up. Your records and decisions stay in this browser, and only if you tick the box."
flow:
  - { icon: file, label: "Import" }
  - { icon: copy, label: "Dedupe" }
  - { icon: check, label: "Screen" }
  - { icon: download, label: "Export" }
---

## What it does

A systematic review starts with thousands of titles and abstracts, and each one has to be read and sorted into include, exclude or maybe, ideally by two people. This page does that sorting in your browser. You add the files exported from your database searches, it marks the duplicates, and then it shows one record at a time with the words you care about highlighted, so a decision takes a few seconds and one key press.

It keeps everything a screening spreadsheet would: the exclusion reason for each excluded record, a second reviewer's decisions, a list of conflicts to settle, Cohen's kappa for how well you agree, and the counts a PRISMA flow diagram needs (records identified, duplicates removed, records screened, excluded). It does not look anything up online, and it does not replace full-text screening or risk-of-bias tools; it covers the title and abstract stage.

Once you have your included studies, draw the flow diagram with [[prisma-flow-diagram]], keep the papers in the [[reference-library]], and pool the results with [[meta-analysis]].

## How to use it

1. **Add records.** Choose the files from your searches: RIS (EndNote, Zotero, Scopus, Web of Science), BibTeX, a CSV with Title and Abstract columns, or PubMed text (.nbib, or "MEDLINE" format from the PubMed Save menu). You can add several files one after another. Each import marks duplicates straight away.
2. **Screen.** Press I to include, E to exclude, M for maybe. Before you exclude, pick a reason from the list. The arrow keys (or K and J) move back and forward, U removes your decision. On a phone, use the three big buttons. Set include words (for example `random*, trial`) and exclude words (`mice, animal`) in the highlight box: a star at the end of a word matches any ending.
3. **Add a second reviewer.** Both of you add the same files in the same order, screen separately, press *Download my decisions*, and open each other's file. The page shows how many records you both decided, the percentage that agree, Cohen's kappa, and a list of conflicts where you can settle each with one button.
4. **Export.** Download the decisions as a CSV (for your records or your supervisor), or the included records as an RIS file to open in your reference manager. *Open in the PRISMA diagram tool* carries your counts across.

## What each option does

- **Keep this review in this browser**: off until you tick it. Ticked, the records and decisions are saved in this browser's storage on this device only, so you can come back tomorrow. Untick it or press *Clear everything* to remove them. A JSON backup always works, and moves the review to another computer.
- **Fuzzy title match**: two records are duplicates when they share a DOI or PubMed ID, have the same title, or have a very close title in the same or neighbouring year. Strict is 92% similar; looser catches more but may flag different papers. Duplicates are marked and left out of screening, never deleted.
- **Show**: not decided yet, my maybes, all records, or conflicts.
- **Include the maybes in the RIS file**: off by default, so the file holds only agreed includes.

## Worked example

Press *Try 8 made-up records*. Eight records are read; the second is the first again with a different upper/lower case DOI and a full stop on its title, so it is marked as a duplicate and **7** are left to screen. Reviewer A includes the knee-exercise trial, the physiotherapy trial and the home-exercise trial, excludes the mouse study, the hip study and the editorial, and marks the tai chi pilot maybe: 3 included, 1 maybe, 3 excluded. Reviewer B agrees on 5 of the 7 (they exclude the tai chi pilot and mark the home-exercise trial maybe). The agreement is 5/7 = 71.4%. By chance alone they would agree on (3x2 + 3x4 + 1x1) / 49 = 38.8% of records, so kappa = (0.714 - 0.388) / (1 - 0.388) = **0.53**, "Moderate" in the Landis and Koch wording. The two conflicts are listed for you to settle.

## FAQs

**Is it a replacement for Rayyan or Covidence?** For the title and abstract stage with one or two reviewers, yes, and it works offline and uploads nothing. It has no live shared project, no full-text stage, and no AI ranking: reviewers share decision files instead.

**Do both reviewers need the same files?** Yes, in the same order. Records are matched by DOI, PubMed ID, or title and year, so the same file gives the same keys on both computers.

**What is a good kappa?** There is no official pass mark. Many reviews report kappa above 0.6 as acceptable agreement and discuss every conflict anyway.

**Why were my records not read?** The file must be RIS, BibTeX, CSV (with a header row containing Title) or PubMed text. The message under the import buttons names the problem.

**Is anything uploaded?** No. Files are read in the page. Your review is saved only if you tick the box, and the PRISMA link carries three numbers in the address, nothing else.
