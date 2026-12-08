---
title: "Fabric count explained: why 28 count evenweave stitches like 14 count Aida"
seoTitle: "Fabric count explained: Aida, evenweave and stitch size"
summary: "How fabric count sets the size of a cross stitch design, why evenweave over 2 threads halves the count, and how much fabric to cut around a pattern."
tools: [cross-stitch-calculator, fabric-calculator, knitting-gauge, pixel-art-maker]
updated: 2026-12-08
sources:
  - "Standard counted-thread arithmetic: size = stitches / stitches per inch. Aida count is stitches per inch; evenweave or linen stitched over 2 threads gives half the thread count per inch. 1 in = 2.54 cm. No outside rates or tables."
  - "The 3 in (7.5 cm) margin is a common choice, not a rule: frames and hoops differ, so set your own."
---

A cross stitch pattern tells you how many stitches wide and high a design is, but not how large it will be. That depends on the fabric. Buy 11 count Aida and the same chart comes out nearly twice as big as on 22 count. This guide explains fabric count, the mystery of evenweave "over 2", and how to work out the piece of fabric to cut, so you can plan before you shop. Related sums: the [[fabric-calculator]] for yardage, the [[knitting-gauge]] for the same stitches-per-inch idea in knitting, and the [[pixel-art-maker]] for charting a picture.

## What it is

**Fabric count** is the number of holes (Aida) or threads (evenweave, linen) in one inch. A higher count means finer cloth and smaller stitches.

**Aida** is woven in blocks. Each stitch covers one block, and the count is the number of blocks per inch, so 14 count Aida has 14 stitches per inch.

**Evenweave and linen** have single threads, and a stitch is normally worked over **two** threads in each direction. A 28 count evenweave has 28 threads per inch, which gives **14 stitches per inch**, the same as 14 count Aida. Stitching over one thread doubles the stitches per inch.

**The size rule** is simple: **finished size = stitches / stitches per inch**. Add a margin to every side to get the fabric to cut: **cut size = finished size + 2 x margin**. A margin of about 3 inches (7.5 cm) leaves space for a frame, a hoop or finishing.

## How to use it

1. Read the stitch width and height from the pattern.
2. Choose Aida or the evenweave method on the cross stitch tool.
3. Choose the count printed on the fabric.
4. Set the margin and its unit.
5. Read the finished size and the fabric to cut, and compare the other counts in the table before you buy.

## A worked example

A pattern is 140 stitches wide and 180 high. On 14 count Aida the stitches per inch are 14, so the design is 140 / 14 = 10 in wide and 180 / 14 = 12.86 in high, which is 25.4 x 32.7 cm. With a 3 in margin on every side, cut 10 + 6 = 16 in by 12.86 + 6 = 18.86 in (40.6 x 47.9 cm). On 28 count evenweave over 2 threads it is exactly the same. On 18 count Aida the stitches per inch rise to 18 and the design shrinks to 7.78 x 10 in.

## Checked with the tools

The chart is made by a script that calls `size()` from `src/lib/everyday/cross-stitch-calculator.ts`, which the tool also uses. It shows the finished width of the 140-stitch design on each common Aida count from 11 to 22. The curve falls steeply and flattens, because width is 140 divided by the count. The tool's tests check the 14 count example above, that 28 count over 2 equals 14 per inch, and that a margin of 5 cm is 1.97 in.

<!-- fig:count -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="On 11 count Aida the design is 12.73 x 16.36 in; on 14 count 10 x 12.86 in; on 22 count 6.36 x 8.18 in." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Finished size of a 140 x 180 stitch design by Aida count</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Finished size of a 140 x 180 stitch design by Aida count</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">15</text><line x1="102.4" x2="102.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="102.4" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="191.1" x2="191.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="191.1" y="269" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="279.8" x2="279.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="279.8" y="269" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="368.5" x2="368.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="368.5" y="269" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="457.3" x2="457.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="457.3" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">22</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Aida count (stitches per inch)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Finished size (inches)</text><path d="M58 68.4L102.4 83.7L191.1 107.7L279.8 125.8L368.5 139.8L457.3 151L546 160.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 109.1L102.4 121L191.1 139.8L279.8 153.8L368.5 164.7L457.3 173.4L546 180.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Height (180 stitches)</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="251.2" y="40" style="fill:var(--muted)">Width (140 stitches)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Width and height in inches of a 140 x 180 stitch design on Aida from 11 to 22 count, from size() in the cross stitch tool. Size is the stitch count divided by the count, so doubling the count halves the size.</figcaption></figure>
<!-- /fig:count -->

## Where it is used

- **Choosing a fabric:** picking a count so the finished piece fits a frame you already own.
- **Resizing a pattern:** moving to a finer count to make the same chart smaller.
- **Finishing:** working out the piece to cut for cushions, cards and samplers.
- **Teaching:** a simple example of dividing by a rate.

## Common mistakes

- **Forgetting that evenweave is stitched over 2.** Divide the thread count by 2 unless the pattern says over 1.
- **No margin.** Without extra fabric you cannot mount or frame the work.
- **Trusting the label too much.** Hand-dyed cloth varies, so measure an inch of threads if the fit is tight.
- **Comparing counts across types.** 14 count Aida and 14 count evenweave are not the same size if stitched over 2.
- **Counting the picture size, not the stitch count.** Use the chart's stitch numbers.

## Questions people ask

**Which count is easiest for beginners?** Aida at 14 count is a common choice because the holes are easy to see.

**Does the fabric colour matter for size?** No, only the count does.

**How much thread do I need?** That depends on the pattern's colours and strands, so use the pattern's own key.
