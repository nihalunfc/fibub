---
name: Reference list checker
num: 3271
shelf: documents
code: T1252
section: text-tools
title: "Reference list checker: find APA 7 and MLA 9 formatting mistakes"
summary: "Paste your reference list and pick APA 7 or MLA 9. The checker flags common faults in author names, year placement, DOI links, missing parts and alphabetical order, with a plain-English note for each."
status: live
ads: false
order: 3271
icon: check
works: offline
updated: 2026-12-06
related: [citation-generator, word-counter, essay-outline-maker, journal-abbreviations]
sources:
  - "The rules are fibub's own plain-language reading of the usual APA 7 and MLA 9 conventions. They were written for this tool, not copied from either manual, and were not re-checked against the official pages in this build. Always check the official source: apastyle.apa.org and style.mla.org, and your teacher's or journal's own instructions."
flow:
  - { icon: copy, label: "Paste list" }
  - { icon: sliders, label: "Pick style" }
  - { icon: check, label: "See faults" }
  - { icon: pencil, label: "Fix them" }
---

## What it does

When you finish an essay, the reference list is easy to get slightly wrong: a full first name where APA wants initials, a year in the wrong place, a DOI written as "doi:10.1234" instead of a link, or entries that are not in alphabetical order. This checker reads each reference you paste and lists the faults it can see, one plain sentence each, so you can fix them before you hand the work in.

It checks formatting only. It does not look anything up, it never contacts a library or website, and your text never leaves your device. It cannot know whether a source exists or whether the details are true. To make a correct reference from scratch, use the [[citation-generator]]; to check the length of the rest of your work, the [[word-counter]]; and to plan the essay itself, the [[essay-outline-maker]].

## How to use it

1. Paste your list. Separate references with a blank line, or put one on each line.
2. Choose APA 7 or MLA 9.
3. Read the result under each reference. "Fix" means a clear fault. "Check" means it may be fine, so look at it.
4. Press Copy result to paste the report, or Download CSV.

## What each check does

- **Authors**: APA wants Surname, A. B. with a comma, initials with full stops and "&" before the last author. MLA wants Surname, First name, and "and", with "et al." for three or more authors.
- **Year**: APA puts (2020). straight after the authors. In MLA a year in brackets after the author is flagged.
- **DOI and links**: a DOI should be written as https://doi.org/10.xxxx. "Retrieved from" is flagged.
- **Missing parts**: no year, no title or no source after the title.
- **Order**: references should run A to Z by the first author's surname.
- **Italics**: pasted text often loses italics. Type *asterisks* around a title to let the checker see it; otherwise it only reminds you once.

## Worked example

Paste: "Smith, John, & Jones, Mary. (2020). Learning to code well. *Journal of Things*, 12(3), 45-67. doi:10.1234/abc." In APA mode the checker flags two faults: the first names should be initials (Smith, J., & Jones, M.), and the DOI should be a link (https://doi.org/10.1234/abc). It also suggests an en dash in 45–67.

## FAQs

**Does it replace the style manual?** No. It catches common faults only, and styles allow cases it does not know. Check the official source.

**Why does it not see my italics?** Plain text has no italics. Wrap the title in asterisks.

**Is anything uploaded?** No. It all runs in your browser.
