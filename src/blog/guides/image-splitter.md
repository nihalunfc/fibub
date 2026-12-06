---
title: "How photo grids and tiled posters work: piece sizes, posting order and overlap"
seoTitle: "How photo grids and tiled posters work"
summary: "Why a 3 by 3 grid is posted backwards, how pieces are cut so no pixel is lost, and how many sheets a tiled poster needs with margins and glue strips."
tools: [image-splitter, image-resizer, photo-watermark, compress-file]
updated: 2026-12-06
sources:
  - "Fibub's own arithmetic. A4 is 210 by 297 mm and US Letter 8.5 by 11 in; pieces are cut on whole pixels with no pixel lost."
  - "Instagram grids: the app shows newest posts at the top left, so the piece numbered post 1 should be uploaded first. App layouts change; check the app."
---

Two everyday jobs hide a little geometry: a profile grid that only lines up if you post the pieces in the right order, and a poster printed across ordinary sheets that must overlap so you can glue them. This article explains both, so you know what the Image splitter does and why. If your picture is huge, shrink it first with the [[image-resizer]]; add your name to every piece with [[photo-watermark]]; and if the finished ZIP is too big to send, [[compress-file]] can help.

## What it is

**A grid split** divides the picture into equal columns and rows. A picture W pixels wide cut into c columns has piece edges at W × 1/c, W × 2/c and so on. Those are rarely whole numbers, and a pixel cannot be cut in half, so each edge is **rounded to the nearest pixel**. The pieces then differ by at most one pixel, and their areas add back to exactly the whole picture: nothing is lost and nothing is repeated.

**Posting order** matters because a profile grid shows the newest post at the top left. If you upload the top-left piece first, it ends up at the bottom right. So the last piece (bottom right) has to go first. The splitter can number the files that way: post 1 is the bottom-right piece, and the top-left piece is the last one you post.

**A tiled poster** works the other way round. You pick how many sheets go across; the splitter works out the poster width, scales the picture to it and counts how many rows of sheets the height needs. Two things eat into each sheet:

- **The blank edge** (margin): home printers cannot print to the very edge. A 10 mm edge on A4 (210 by 297 mm) leaves a printable area of 190 by 277 mm.
- **The overlap**: a strip printed on both neighbouring sheets so one can be laid over the other and glued without a gap.

With n sheets across, a printable width w and an overlap v, the poster is **n × w − (n − 1) × v** wide, because each join hides one overlap. Rows follow the same rule: rows = round up of (poster height − v) ÷ (printable height − v).

**Print sharpness** is pixels per inch (ppi): the picture's width in pixels divided by the poster's width in inches. Bigger posters from the same picture look softer up close.

## How to use it

1. Choose or drop a picture. It opens on the page, and a dashed red preview shows the cuts.
2. For a grid, keep **Equal pieces** and press a quick choice such as 3 × 3, or type **Columns** and **Rows** (up to 20 each).
3. Leave **Number the files in Instagram posting order** ticked if you are building a profile grid; untick it to get names by row and column instead.
4. For a poster, press **Poster on paper sheets** and set **Sheets across**, **Paper**, **Paper turned**, **Blank edge** and **Overlap to glue**. The line under the preview gives the sheet count and the finished size.
5. Press **Download ZIP of pictures** for separate files, or **Download PDF of pages** to print.
6. Print the PDF at 100% (actual size), trim the blank edges on one side of each join, and glue along the overlap.

## A worked example

**A profile grid.** A square photo of 2000 by 2000 pixels cut 3 by 3. The edges fall at 666.67 and 1333.33 pixels, which round to 667 and 1333. So the columns are 667, 666 and 667 pixels wide, and the rows the same: nine pieces of 667 × 667, 666 × 667 and so on, which add up to exactly 4,000,000 pixels. With posting order on, the files are named beach-post-1 (the bottom-right piece) up to beach-post-9 (the top-left piece). Post them 1 to 9.

**A poster.** A 3000 by 2000 pixel photo on A4, upright, with a 10 mm blank edge and 10 mm overlap:

- 2 sheets across: the poster is 2 × 190 − 10 = 370 mm wide and 246.7 mm tall, which fits in one row. 2 sheets, about 206 ppi.
- 3 sheets across: 3 × 190 − 2 × 10 = 550 mm wide and 366.7 mm tall. One row holds 277 mm, so it needs 2 rows: 6 sheets, about 139 ppi.
- Turning the paper sideways, 2 across gives 544 by 362.7 mm, almost the same size, from only 4 sheets.

## Checked with the tools

Every number above was run through the splitter's own code (`src/lib/web/split.ts`) in Node with `scripts/blog-figures/image-splitter-guide.mjs`: `gridTiles()` gave the 667/666/667 pieces and the 4,000,000-pixel total, `tileName()` gave the post-1 to post-9 names, and `posterPlan()` gave the sheet counts and sizes. The chart uses the same function for 1 to 6 sheets across on upright and sideways paper.

<!-- fig:sheets -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="A 3000 by 2000 pixel photo on A4 with a 10 mm edge and 10 mm overlap. Upright paper, 1 to 6 across: 1, 2, 6, 8, 15, 18 sheets. Sideways paper: 1, 4, 9, 16, 25, 36 sheets." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Sheets of A4 for a 3:2 photo printed as a poster</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Sheets of A4 for a 3:2 photo printed as a poster</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="181.4" y2="181.4" style="stroke:var(--line)"/><text x="52" y="185.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="130.9" y2="130.9" style="stroke:var(--line)"/><text x="52" y="134.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="201.5" x2="201.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="201.5" y="249" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="345.1" x2="345.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="345.1" y="249" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="488.6" x2="488.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="488.6" y="249" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Finished poster width (cm)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Sheets in all</text><path d="M112.5 226.9L164.2 221.9L215.9 201.7L267.6 191.6L319.2 156.2L370.9 141" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M137.5 226.9L214.2 211.8L290.8 186.5L367.4 151.1L444.1 105.6L520.7 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="112.5" cy="226.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="164.2" cy="221.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="215.9" cy="201.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="267.6" cy="191.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="319.2" cy="156.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="370.9" cy="141" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="137.5" cy="226.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="214.2" cy="211.8" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="290.8" cy="186.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="367.4" cy="151.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="444.1" cy="105.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="520.7" cy="50" r="3.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Paper upright (portrait)</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="272.8" y="40" style="fill:var(--muted)">Paper sideways (landscape)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Sheets needed for a 3000 by 2000 pixel photo on A4 with a 10 mm blank edge and a 10 mm glue overlap, worked out with posterPlan() from the Image splitter. Each dot is one more sheet across; the sheet count grows with the area of the poster, so doubling the width roughly quadruples the paper.</figcaption></figure>
<!-- /fig:sheets -->

## Where it is used

- **Social media.** Profile grids, three-slide panoramas and before-and-after carousels.
- **Classrooms and events.** A map, timeline or banner printed on a home printer instead of at a print shop.
- **Craft and DIY.** Life-size templates for stencils or sewing patterns, glued from A4 or Letter sheets.

## Common mistakes

- **Posting the grid top-left first.** The grid then appears upside down in order. Post the bottom-right piece (post 1) first.
- **Printing with "fit to page".** The printer shrinks each sheet slightly, so the joins no longer meet. Choose actual size or 100%.
- **No overlap.** Sheets butted edge to edge leave a white line wherever the cut is not perfectly straight. Keep 5 to 10 mm.
- **Going too big for the picture.** Below about 100 ppi a poster starts to look blurry up close. Use fewer sheets across, or start from a larger photo.

## Questions people ask

**Why are my pieces one pixel different?** The picture width does not divide evenly by the number of columns, so some edges round up and some down. No pixel is lost.

**Can I make a poster on Letter paper?** Yes. Choose US Letter under Paper; the sheet count changes because Letter is shorter and wider than A4.
