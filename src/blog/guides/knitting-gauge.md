---
title: "Why knitting gauge matters, and how a swatch becomes a cast-on number"
seoTitle: "Why knitting gauge matters: swatch, cast-on and yarn amounts"
summary: "What gauge is, how a swatch turns into cast-on stitches, why one stitch off changes a sweater by about 5 cm, and how yarn is estimated from a swatch."
tools: [knitting-gauge, fabric-calculator, percentage-calculator, quilt-calculator]
updated: 2026-12-06
sources:
  - "Gauge arithmetic is standard knitting practice: stitches per unit = stitches counted ÷ size counted over; stitches needed = stitches per unit × width; a pattern count scales by your gauge ÷ the pattern's gauge. Yarn scales with the area of the swatch. fibub's own calculation; the swatch and your own tension decide the result."
  - "Convention: gauge is written over 10 cm or 4 in. 1 in = 2.54 cm."
---

Two knitters can follow the same pattern with the same yarn and end up with sweaters in different sizes. The cause is almost always gauge: how many stitches and rows each person fits into a given width. This guide explains what gauge means, how a small swatch decides your cast-on, and how to estimate yarn from the same swatch. It is for knitters at any level. To check percentages of size change, use the [[percentage-calculator]]; for sewn projects see the [[fabric-calculator]], and the [[quilt-calculator]] covers patchwork.

## What it is

**Gauge** is stitches (and rows) per unit of length, measured on a knitted swatch. Patterns usually quote it over 10 cm or 4 inches. From a count you get a rate:

**stitches per cm = stitches counted ÷ cm counted over**

Then three things follow.

1. **Cast-on.** Stitches needed = stitches per cm × the width you want. Some patterns need a **multiple** (for a rib or lace repeat) plus edge stitches, so the answer is rounded to the nearest count that fits.
2. **Resizing a pattern.** If a pattern's gauge is G₁ and yours is G₂, a pattern count N becomes N × G₂ ÷ G₁ to give the same size.
3. **Yarn.** Yarn scales with the swatch's area: the piece's area ÷ the swatch's area × the swatch's weight, plus some spare for seams and mistakes.

Gauge belongs to the stitch pattern, needles, yarn and the knitter. It is not a fixed fact about the yarn, which is why a swatch beats a guess every time.

## How to use it

1. Knit a swatch in the stitch pattern you will use, wash and dry it as you will the finished piece, and lay it flat.
2. Count stitches and rows over a set size, and type those with the size.
3. In the first section, type the width you want and any stitch multiple and edge stitches.
4. In the second section, type the pattern's gauge and a stitch count from it to resize.
5. In the third, enter the swatch size and weight (or the metres it used), the finished piece's size and the skein label.

## A worked example

Your swatch has 22 stitches over 10 cm, which is 2.2 stitches per cm. For a 50 cm wide piece, 2.2 × 50 = **110 stitches**.

A pattern written for 20 stitches over 10 cm says cast on 100. At your gauge, that is 100 × 22 ÷ 20 = **110 stitches** to get the same size.

If a rib needs a multiple of 6 plus 2 edge stitches and you want 48 cm: exact = 105.6, so the tool rounds to 2 + 17 × 6 = **104 stitches**, which gives 47.3 cm.

For yarn, take a 15 × 15 cm swatch weighing 9 g, and a 50 × 150 cm piece with 10% spare: 7,500 ÷ 225 = 33.3 times the swatch, so 9 × 33.3 × 1.1 = **330 g**, or **7 skeins** of 50 g.

## Checked with the tools

Each number above was run through the tool's own code (`src/lib/everyday/knitting-gauge.ts`: `castOn()`, `resize()`, `sizeFollowing()` and `yarnNeeded()`) in Node. The charts below use made-up values.

<!-- fig:gauge -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Following the pattern at a gauge one stitch tighter or looser: 200 stitches give 95.2 cm at 21 and 105.3 cm at 19 stitches over 10 cm, instead of 100 cm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Size you get if you follow the pattern's stitch count</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Size you get if you follow the pattern's stitch count</text><line x1="58" x2="546" y1="249.8" y2="249.8" style="stroke:var(--line)"/><text x="52" y="253.8" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="205.4" y2="205.4" style="stroke:var(--line)"/><text x="52" y="209.4" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="116.6" y2="116.6" style="stroke:var(--line)"/><text x="52" y="120.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="72.2" y2="72.2" style="stroke:var(--line)"/><text x="52" y="76.2" text-anchor="end" style="fill:var(--muted)">120</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">22</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">26</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Your gauge (stitches over 10 cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Finished width (cm)</text><line x1="58" x2="546" y1="116.6" y2="116.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="253.2" x2="253.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="257.2" y="62" text-anchor="start" style="fill:var(--muted)">pattern gauge</text><path d="M58 199.9L82.4 204.1L106.8 208L131.2 211.7L155.6 215.3L180 218.6L204.4 221.8L228.8 224.8L253.2 227.6L277.6 230.3L302 232.9L326.4 235.3L350.8 237.7L375.2 239.9L399.6 242.1L424 244.1L448.4 246.1L472.8 248L497.2 249.8L521.6 251.5L546 253.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 61.1L82.4 69.5L106.8 77.4L131.2 84.9L155.6 91.9L180 98.6L204.4 104.9L228.8 110.9L253.2 116.6L277.6 122L302 127.2L326.4 132.1L350.8 136.8L375.2 141.3L399.6 145.6L424 149.7L448.4 153.6L472.8 157.4L497.2 161L521.6 164.5L546 167.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">100 stitches (a 50 cm pattern)</text><line x1="300" x2="312" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="316" y="40" style="fill:var(--muted)">200 stitches (a 100 cm pattern)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A pattern written for 20 stitches over 10 cm, knitted at other gauges with its stitch counts left alone, using sizeFollowing(). Being one stitch off over 10 cm changes a 100 cm piece by about 5 cm.</figcaption></figure>
<!-- /fig:gauge -->

Following a pattern written for 20 stitches over 10 cm without swatching, a 200-stitch body that should measure 100 cm comes out at 95.2 cm if you knit 21 stitches over 10 cm, and 105.3 cm if you knit 19. A single stitch of difference moves a 100 cm piece by about 5 cm, and a 50 cm piece by about 2.5 cm.

<!-- fig:yarn -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Yarn scales with area: a 50 x 150 cm piece needs 330 g, which is 7 skeins of 50 g." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Yarn for a 50 cm wide piece as it gets longer</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Yarn for a 50 cm wide piece as it gets longer</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">300</text><line x1="76.1" x2="76.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="76.1" y="269" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="166.4" x2="166.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="166.4" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="256.8" x2="256.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="256.8" y="269" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="347.2" x2="347.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="347.2" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="437.6" x2="437.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="437.6" y="269" text-anchor="middle" style="fill:var(--muted)">125</text><line x1="527.9" x2="527.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="527.9" y="269" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Length of the piece (cm)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Yarn (g, with 10% spare)</text><path d="M58 227.3L76.1 221.1L94.1 215L112.2 208.8L130.3 202.6L148.4 196.5L166.4 190.3L184.5 184.1L202.6 177.9L220.7 171.8L238.7 165.6L256.8 159.4L274.9 153.2L293 147.1L311 140.9L329.1 134.7L347.2 128.6L365.3 122.4L383.3 116.2L401.4 110L419.5 103.9L437.6 97.7L455.6 91.5L473.7 85.4L491.8 79.2L509.9 73L527.9 66.8L546 60.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 223.9L76.1 195.9L94.1 195.9L112.2 195.9L130.3 195.9L148.4 195.9L166.4 167.8L184.5 167.8L202.6 167.8L220.7 167.8L238.7 139.8L256.8 139.8L274.9 139.8L293 139.8L311 139.8L329.1 111.7L347.2 111.7L365.3 111.7L383.3 111.7L401.4 83.7L419.5 83.7L437.6 83.7L455.6 83.7L473.7 83.7L491.8 55.6L509.9 55.6L527.9 55.6L546 55.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Grams</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="136" y="40" style="fill:var(--muted)">Whole 50 g skeins</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yarn from yarnNeeded() for a made-up 15 x 15 cm swatch that weighs 9 g, scaled by area with 10% spare. The dashed line is what you buy: whole 50 g skeins.</figcaption></figure>
<!-- /fig:yarn -->

The yarn chart is a straight line, since yarn follows area, plus a staircase of whole skeins above it. Notice that you buy whole skeins, so the last one is usually partly spare.

## Where it is used

- **Garments.** Sweaters, hats and socks where fit matters.
- **Changing yarn.** Swapping to a different yarn than the pattern names means re-working the counts.
- **Blankets and scarves.** Size matters less, but yarn amount still does.
- **Teaching.** A clear example of ratios, scaling and area.

## Common mistakes

- **Skipping the swatch.** Your gauge is yours alone.
- **Measuring before washing.** Many yarns change size after washing.
- **Counting too few stitches.** Count over at least 10 cm, not 2 cm.
- **Forgetting rows.** Stitches set width; row gauge sets length.
- **Buying the exact yarn estimate.** Cables, colourwork and lace change use, so keep the spare.

## Questions people ask

**Which counts more, stitch or row gauge?** Both. Stitch gauge sets width and row gauge sets length.

**Can I change needle size to match the gauge?** Yes. That is the usual fix: tighter with smaller needles, looser with bigger.

**Do inches and centimetres give the same answer?** Yes, if you keep each count and size in one unit.
