---
title: "How a family tree is organised: generations, couples and GEDCOM files"
seoTitle: "How a family tree is organised: generations and GEDCOM"
summary: "How family trees work: who sits on which row, how couples and children are drawn, what a GEDCOM file holds, and how to avoid loops and duplicate names."
tools: [family-tree-maker, org-chart-maker, timeline-maker, flowchart-maker]
updated: 2026-12-08
sources:
  - "GEDCOM 5.5.1 (the genealogy exchange format), tags as described in the published specification; not yet checked against every genealogy program, checked 2026-12-08. Layout rules are fibub's own."
---

A family tree is a picture of two kinds of link: who is partnered with whom, and who is the child of whom. Once those two facts are written down, everything else, the rows, the lines and the order, can be worked out. This article explains how that works and what a GEDCOM file is, for anyone starting to record their family or tidying a tree somebody else began. To try it, type your people into the [[family-tree-maker]]; when you need a chart of reporting lines at work rather than family, use the [[org-chart-maker]], and to put the same dates on a single line, the [[timeline-maker]].

## What it is

A tree has **people** and **families**. A family, in the sense genealogists use, is one or two parents and the children they share. A person can belong to two families: as a child in the one they were born into, and as a parent in the one they started. The drawing follows from those links.

**Generations are rows.** Someone with no parents in the list sits on the top row. A child is always at least one row below its parents. Partners share a row, so a person who married into the family is lifted or lowered to sit beside their spouse, even if their own parents are not recorded.

**Couples sit side by side**, joined by a short bracket under the two boxes. A line drops from the middle of that bracket to a bar above the children, with a short line to each child. With a single parent, the line starts from that parent's box instead.

**Width is the limit.** Every child needs a box, so the drawing grows sideways much faster than it grows downward. Three generations of a modest family are 722 px wide; ten children alone are 1,810 px wide.

**GEDCOM** is the plain-text file format that genealogy programs use to swap trees. Each person is a record (`INDI`) with a name written as `Given /Surname/`, a sex, and birth and death entries. Each family is a record (`FAM`) naming a husband, a wife and the children, and each person points back to their families with `FAMS` (as a spouse) and `FAMC` (as a child). The file starts with a header (`HEAD`) and ends with `TRLR`.

## How to use it

1. Write one person per line with years, such as `Meera Rao, 1955, f`.
2. Write one family per line: `Parent + Parent = Child, Child`.
3. Read the summary line for the count of people, families and generations.
4. Pick colours or plain boxes, add a title, and download PNG, PDF or SVG.
5. Export GEDCOM to open the tree in another program, or import a .ged file to see one here.
6. Tick the box to remember the tree on this device only if you want it there next visit.

## A worked example

Anna Lee (1930 to 2010) and Raj Rao (1928 to 2001) have two children, Meera and Dev. Meera and Tom Becker have Sara and Leo; Dev and Pia Shah have Ian. That is 9 people in 3 families over 3 generations. The drawing comes out 722 px wide and 324 px tall, and the GEDCOM export is 72 lines. Reading that file back gives the same 9 people and 3 families.

## Checked with the tools

The numbers above come from the tool's own code (`src/lib/everyday/family-tree-maker.ts`) run in Node: `parseTree()` read the 9 people and 3 families, `layout()` gave 3 generations at 722 by 324 px, `toGedcom()` wrote 72 lines and `fromGedcom()` read them back to 9 people and 3 families. The chart asks `layout()` how wide the drawing gets for one couple with 1 to 10 children, alone and with a partner for every child.

<!-- fig:width -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The drawing is 362 px wide with 1 child, 730 px with 4 and 1810 px with 10; when every child also has a partner it grows to 1418 px with 4 children and 3530 px with 10." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Drawing width by number of children</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Drawing width by number of children</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">1000</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">2000</text><line x1="58" x2="546" y1="78.9" y2="78.9" style="stroke:var(--line)"/><text x="52" y="82.9" text-anchor="end" style="fill:var(--muted)">3000</text><line x1="112.2" x2="112.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="112.2" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="329.1" x2="329.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="329.1" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="437.6" x2="437.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="437.6" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Children of one couple</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Width of the drawing (px)</text><path d="M58 231.1L112.2 230.6L166.4 220.3L220.7 209.9L274.9 199.5L329.1 189.1L383.3 178.7L437.6 168.3L491.8 157.9L546 147.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 231.1L112.2 210.8L166.4 190.5L220.7 170.2L274.9 149.8L329.1 129.5L383.3 109.2L437.6 88.9L491.8 68.6L546 48.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Children alone</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">Each child with a partner</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Width of the family tree drawing from layout() for one couple with 1 to 10 children. Each child is a 150 px box with a 30 px gap; adding a partner for every child makes each family twice as wide, so wide families need the PDF or a larger paper size.</figcaption></figure>
<!-- /fig:width -->

## Where it is used

- **Family history.** Parents and grandparents often remember names and years that are not written down anywhere; a tree makes gaps visible.
- **School projects.** A family tree is a common assignment, and a printed PDF handles it.
- **Medical and legal conversations.** A clear tree helps explain who is related to whom, though it is not a record the law accepts by itself.
- **Fiction and games.** Writers use trees to keep royal houses and characters straight.

## Common mistakes

- **Spelling a name two ways.** `Dev Rao` and `Dev  Rau` become two people. Copy and paste names.
- **Two people with one name.** They are merged into one box. Add a middle name or a suffix.
- **Listing a child under two sets of parents.** Only the first family is used, and a message says so. Record adoptive and birth parents in your notes.
- **Making someone their own ancestor.** A typing slip can create a loop; the tool cuts the link and warns you.
- **Leaving out partners with no children.** Write `A + B` on its own line to record a couple.

## Questions people ask

**How many generations can it draw?** As many as your links make; the limit is 300 people at once.

**Can I print a big tree?** Use the PDF for a single page, or the SVG, which scales to any paper size without getting blurry.

**Is a GEDCOM file private?** It is a plain text file, so anyone who gets it can read it. Share it only with people you trust, and remember it lists living relatives too.
