---
title: "What the lines on handwriting paper are for: 3-line, 4-line and wide ruled"
seoTitle: "Handwriting paper lines explained: 3-line, 4-line and wide"
summary: "What the top, middle, base and descender lines on handwriting paper do, how row height changes with age, and how many rows fit on an A4 or US Letter page."
tools: [handwriting-worksheet-maker, printable-paper, label-maker, group-maker]
updated: 2026-12-06
sources:
  - "Guide-line spacing follows common primary-school handwriting paper; wide ruled rows are 8.7 mm. Letters are drawn from fonts on your device, so check the sheet before printing. Layout is fibub own."
---

Handwriting paper looks simple, but each line has a job: it tells a child how tall a capital is, where the round part of a small letter stops, and how far a tail like the one on "g" should drop. This article explains the lines, how row size changes as children grow, and how the Handwriting worksheet maker fits rows onto a printed page. For graph, dot or music paper, go to [[printable-paper]]; to print name stickers for books and trays, use the [[label-maker]]; and to split a class into tables or teams for practice, try the [[group-maker]].

## What it is

Every handwriting row is built on a few horizontal lines. Using the usual names:

- **Base line**: the line letters sit on. It is drawn darker on the worksheet because everything starts from it.
- **Midline** (or waist line): a dashed line halfway up. Small letters such as a, c, e, o and s fill the space from the base line to here; this height is the **x-height**.
- **Top line** (or ascender line): capitals and tall letters such as b, d, h, k and l reach up to it.
- **Descender line**: a line below the base line, where the tails of g, j, p, q and y end.

**3-line paper** has the top line, a dashed midline and the base line. It suits print letters for young writers, who are learning heights first.

**4-line paper** adds the descender line, so every part of every letter has a place. It is popular for cursive and for older children whose tails start to wander. On the worksheet the four lines are evenly spaced, so the x-height is one third of the row.

**Wide ruled paper** has only a base line every 8.7 mm (the usual US school spacing). It is the step after guide lines, when a writer can judge heights alone.

**Row height** shrinks as control improves. Large rows suit beginners making big arm movements; small rows are close to ordinary notebook writing.

**Tracing** gives the hand the right path before it has to find the shape alone. A traced row followed by blank rows of the same size is the classic pattern: copy, then try.

## How to use it

1. Type what to practise in the big box, one line each: single letters such as "A a", a name, or short words.
2. Choose **Guide lines**: Primary 3-line, 4-line (cursive guide) or Wide ruled.
3. Pick a **Size** (Small, Medium, Large) and a **Tracing style**: dotted outline or light grey letters.
4. Set **Blank practice rows after each line**, and tick **Repeat the word across the line** to fill each traced row.
5. Leave **Fill the rest of the page with blank lines** and **Name and date line** ticked if you want them.
6. Choose A4 or US Letter, check the preview, then press **Download PDF** or **Print**. Print at 100% size.

## A worked example

A parent in Canada prints on US Letter. Their child is practising "Sam", "sun" and "sock" on 4-line paper, Large, with 2 blank rows after each word.

- A Large 4-line row is 24 × 1.55 = **37.2 mm** tall, with an 8.4 mm gap. The writing area on Letter is 279.4 − 28 − 26 = **225.4 mm**, so (225.4 + 8.4) ÷ (37.2 + 8.4) = 5.1, rounded down to **5 rows a page**.
- Three words with 2 blank rows each make 9 rows, so the sheet runs to **2 pages**. Page 1 holds Sam, two blank rows, sun and one blank row; page 2 starts with sun's second blank row, then sock, its two blank rows and one extra blank line to fill the page.
- To fit it on one page, switch to **Medium** and **1 blank row**: Medium 4-line rows are 26.35 mm, **7 fit on Letter**, and the 6 rows needed fit on **1 page**.

## Checked with the tools

The numbers above come from the worksheet maker's own layout code (`src/lib/everyday/handwriting.ts`): `rowHeight()`, `rowsPerPage()` and `layout()` were run in Node for every guide style, size and paper. The chart shows rows per page for all nine combinations. A4 is 17.6 mm taller than Letter, so on the denser layouts it fits one to three more rows; for 4-line rows the difference is not enough to add a row.

<!-- fig:rows -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="From 5 rows (4-line large) to 34 (wide ruled small on A4)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rows that fit on one page</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rows that fit on one page</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="181.4" y2="181.4" style="stroke:var(--line)"/><text x="52" y="185.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="130.9" y2="130.9" style="stroke:var(--line)"/><text x="52" y="134.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="84.5" x2="84.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="84.5" y="249" text-anchor="middle" style="fill:var(--muted)">3S</text><line x1="137.6" x2="137.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="137.6" y="249" text-anchor="middle" style="fill:var(--muted)">3M</text><line x1="190.6" x2="190.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="190.6" y="249" text-anchor="middle" style="fill:var(--muted)">3L</text><line x1="243.7" x2="243.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="243.7" y="249" text-anchor="middle" style="fill:var(--muted)">4S</text><line x1="296.7" x2="296.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="296.7" y="249" text-anchor="middle" style="fill:var(--muted)">4M</text><line x1="349.7" x2="349.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="349.7" y="249" text-anchor="middle" style="fill:var(--muted)">4L</text><line x1="402.8" x2="402.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="402.8" y="249" text-anchor="middle" style="fill:var(--muted)">WS</text><line x1="455.8" x2="455.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="455.8" y="249" text-anchor="middle" style="fill:var(--muted)">WM</text><line x1="508.9" x2="508.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="508.9" y="249" text-anchor="middle" style="fill:var(--muted)">WL</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Guide lines and size</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rows a page</text><circle cx="84.5" cy="161.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="137.6" cy="181.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="190.6" cy="196.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="243.7" cy="181.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="296.7" cy="196.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="349.7" cy="206.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="402.8" cy="60.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="455.8" cy="95.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="508.9" cy="120.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="94.1" cy="166.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="147.1" cy="186.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="200.2" cy="201.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="181.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="306.2" cy="196.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="359.3" cy="206.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="412.3" cy="75.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="465.4" cy="105.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="518.4" cy="130.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">A4</text><circle cx="103.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="114.4" y="40" style="fill:var(--muted)">US Letter</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Rows per page for every guide-line style (3 = 3-line, 4 = 4-line, W = wide ruled) and size (S, M, L), from the worksheet maker's own rowsPerPage(). Letter is 17.6 mm shorter than A4, so it loses a row or two on the denser layouts.</figcaption></figure>
<!-- /fig:rows -->

## Where it is used

- **At home.** A sheet with a child's own name is often the first thing they want to write.
- **In class.** Teachers print a letter of the week, or spelling words, for the whole group.
- **Speech and occupational therapy.** Large rows and dotted letters help with grip and control practice.
- **Learning a new alphabet.** Adults learning English letters, or cursive, use the same copy-then-try rows.

## Common mistakes

- **Printing "fit to page".** The printer shrinks the sheet and the rows lose their real height. Print at 100%.
- **Too small, too soon.** If letters keep crashing through the lines, go up a size rather than adding more practice.
- **Ignoring the midline.** Most height errors are small letters drawn as tall as capitals. Point to the dashed line while tracing.
- **Expecting a school scheme.** The letters come from fonts on your device. If your school teaches a particular style, compare before you print.
- **Long words with Repeat on.** A long word may appear only once per row. Turn Repeat off, or use shorter words.

## Questions people ask

**Should a beginner start with capitals or small letters?** Schools differ. Many start with small letters because most reading text uses them, and with the child's name because it matters to them.

**Why does the 4-line paper make letters look smaller?** The same row now holds a descender zone, so the x-height is one third of the row instead of one half. Go up a size to keep letters big.

**How many rows should a child write at once?** A few careful rows beat a page of rushed ones. Stop while the letters still look good.
