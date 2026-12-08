---
name: Family tree maker
num: 4020
shelf: documents
code: T1720
section: templates
title: "Family tree maker: draw a family tree online and export GEDCOM"
summary: "Type people and who their parents are, and get a family tree drawn by generation. Save it as PNG, PDF or SVG, or export and import a GEDCOM file. Free, private."
status: live
ads: false
order: 4020
icon: curve
works: offline
updated: 2026-12-08
related: [org-chart-maker, flowchart-maker, mind-map-maker, timeline-maker]
sources:
  - "GEDCOM 5.5.1 (the genealogy exchange format; tags HEAD, SUBM, INDI, NAME, SEX, BIRT, DEAT, DATE, FAM, HUSB, WIFE, CHIL, FAMS, FAMC, TRLR), written from the published specification; not yet checked against every genealogy program, checked 2026-12-08. Drawing and layout are fibub's own."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: eye, label: "See tree" }
  - { icon: download, label: "Save" }
---

## What it does

A family tree maker for anyone who wants a clear picture of their family without signing up or handing their relatives' names to a website. You type the people you know and say who the parents of each child are. The page works out the generations, puts partners side by side, places children under their parents and draws the lines. Boxes show a name and, if you give them, years of birth and death. Colours are optional: blue, pink or grey by sex.

You can download the tree as a PNG, a PDF or an SVG, and export a GEDCOM file, the format genealogy programs use to swap data. You can also import a GEDCOM file to see and edit it here. Everything stays in your browser; nothing is saved unless you tick the box. When the family is a company rather than a household, the [[org-chart-maker]] draws a chart of who reports to whom, and the [[timeline-maker]] places the births and moves on one line.

## How to use it

1. Type one person per line: `Anna Lee, 1930-2010, f`. Years and m or f are optional, and `Anna Lee (1930-2010)` works too.
2. Add one family per line: `Anna Lee + Raj Rao = Meera Rao, Dev Rao`. Parents go before the equals sign, children after it. A single parent is fine (`Anna Lee = Dev Rao`), and `A + B` alone records a couple without children.
3. A name only needs to be spelled the same way each time it appears. People are created the first time you use a name.
4. Read the one-line summary above the tree: people, families and generations.
5. Download the picture, or export GEDCOM to open the tree in a genealogy program. To work on someone else's tree, press Import GEDCOM.

## What each option does

- **Colour by sex**: blue for m, pink for f, grey when blank. Off gives plain white boxes that print well in black and white.
- **Title on the picture**: a heading across the top of the PNG, PDF and SVG.
- **Remember my tree on this device**: off by default. When ticked, the text is kept in this browser only so it is there next time. Clear saved tree removes it.
- **Download GEDCOM**: a .ged file in version 5.5.1 with a name, sex, birth and death year for each person and the family links.

## Worked example

The example in the box has 9 people in 3 families over 3 generations. Anna Lee and Raj Rao have two children, Meera and Dev. Meera and Tom Becker have Sara and Leo; Dev and Pia Shah have Ian. The drawing is 722 px wide and 324 px tall, and the exported GEDCOM file is 72 lines long. Importing that file again gives the same 9 people and 3 families.

## FAQs

**Can a person have two partners?** Yes. Write a family line for each: `A + B = C` and `A + D = E`. The person with two partners is drawn between them.

**Why is someone drawn at the top?** A person with no parents listed is at the top of their branch. Partners always sit on the same row as each other, so a partner with no parents joins their spouse's generation.

**What if the names repeat?** Two people with the same name would be merged. Add a middle name or a year in the name, such as `John Smith Jr`.

**Does GEDCOM keep places and notes?** Not here. Only names, sex, birth and death years and family links are read or written; other tags are ignored.
