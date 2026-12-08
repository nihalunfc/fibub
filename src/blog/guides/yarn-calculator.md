---
title: "How much yarn do you need for a sweater, hat or blanket?"
seoTitle: "How much yarn for a sweater, hat or blanket"
summary: "Why yarn needs grow with the area of fabric and the fineness of the yarn, what a sweater, hat, socks or blanket usually takes, and why crochet uses more."
tools: [yarn-calculator, knitting-gauge, fabric-calculator, cross-stitch-calculator]
updated: 2026-12-08
sources:
  - "Yarn weight categories 0 Lace to 7 Jumbo and their knit gauges from the Craft Yarn Council Standard Yarn Weight System, craftyarncouncil.com/standards/yarn-weight-system, checked 2026-12-08."
  - "Yarn per square inch (0.05 yd for each stitch per 4 in of gauge), 30% extra for crochet, 10% spare, the garment sizes and the typical yards per 100 g are round estimates by fibub, not from one published table. Check your pattern and the yarn label."
---

Buying yarn is a small gamble: too little and you hunt for a matching dye lot halfway through a sleeve, too much and skeins pile up in a cupboard. This guide explains where a yarn estimate comes from so you can judge one for yourself. To get a number for your own project, use the [[yarn-calculator]]; measure your stitches first with the [[knitting-gauge]] tool, and for any sewn lining or backing the [[fabric-calculator]] gives the cloth.

## What it is

A knitted or crocheted piece is a sheet of loops, so the yarn it needs grows with two things: how big the sheet is, and how much yarn goes into each square inch of it.

The size part is simple geometry. A scarf is a long rectangle, a hat is a tube (around the head times the height), socks are two narrower tubes, and a sweater is a body tube plus two sleeves that taper from upper arm to wrist. A blanket is the biggest rectangle of all, which is why blankets swallow so many skeins.

The yarn per square inch depends on the yarn weight. The Craft Yarn Council sorts yarn into eight weights, from 0 Lace to 7 Jumbo, and gives each a typical knit gauge: worsted (4 Medium) knits at about 16 to 20 stitches in 4 inches, fingering (1 Super fine) at 27 to 32, super bulky at 7 to 11. A finer yarn makes more, smaller stitches in the same area, and although each stitch uses less yarn, there are so many more of them that the total length goes up. In a simple model the length per square inch grows in step with the stitch count. The yarn calculator uses 0.05 yards for each stitch per 4 inches, so worsted at 18 stitches gives 0.9 yards per square inch and fingering at 30 gives 1.5.

Crochet stitches are taller and knot-like, and use roughly a third more yarn than knitting for the same area, so the tool multiplies by 1.3 for crochet. A 10% spare covers the swatch, seams and ends.

## How to use it

1. Find the finished size in your pattern, or measure a piece you like.
2. Check the yarn weight number on the label (0 to 7) and the yards or metres per skein.
3. If you know your own gauge, see whether it matches the middle of the range; if you knit tightly, nudge the yarn per square inch up.
4. Round the skeins up, and add one more if you finish within a few yards of the end.

## A worked example

Take an adult medium sweater with a 40 inch chest and 25 inch body length, and sleeves 19 inches long tapering from 13 inches around at the top to 8 at the wrist.

- Body: 40 x 25 = 1,000 square inches.
- Sleeves: 2 x (13 + 8) / 2 x 19 = 399 square inches.
- Total: 1,399 square inches.
- In worsted at 0.9 yards per square inch: 1,259 yards. With 10% spare: 1,385 yards, or 1,266 metres.
- With 200 yard skeins: 6.93, so 7 skeins, about 693 g.

Crocheted in the same yarn it needs 1,399 x 0.9 x 1.3 x 1.1 = 1,801 yards, ten skeins. The same sweater in fingering weight needs about 2,308 yards, and in super bulky about 693.

## Checked with the tools

Every number above came from `calc()` in `src/lib/everyday/yarn-calculator.ts`, the code the tool runs. For the sweater it gave an area of 1,399 square inches, 1,385.0 yards, 6.93 skeins of 200 yards and 692.5 g. The browser test for the tool checks the same 1,385 yards and 7 skeins, 1,801 yards for crochet, and 436 yards for a pair of adult socks in fingering.

The chart asks the same function for the adult medium sweater in each Craft Yarn Council weight, using the middle of each gauge range.

<!-- fig:weights -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Yards rise in a straight line with gauge. Knit: jumbo (6) 462, super bulky (9) 693, worsted (18) 1385, fingering (30) 2308, lace (36) 2770 yards. Crochet is 1.3 times as much." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Yarn for an adult medium sweater, by yarn weight</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Yarn for an adult medium sweater, by yarn weight</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Knit gauge (stitches in 4 inches)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Yards with 10% spare</text><path d="M131.2 238.7L167.8 222.1L216.6 199.9L277.6 172L326.4 149.8L350.8 138.7L424 105.4L497.2 72.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M131.2 246.4L167.8 233.5L216.6 216.5L277.6 195.1L326.4 178L350.8 169.5L424 143.9L497.2 118.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Crochet</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Knit</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From calc() in src/lib/everyday/yarn-calculator.ts: a 40 inch chest sweater (1,399 square inches) at the middle of each Craft Yarn Council gauge range, 0.05 yards per square inch for each stitch in 4 inches, 10% spare. The 0.05 and the 1.3 for crochet are fibub estimates.</figcaption></figure>
<!-- /fig:weights -->

The line is straight because the model makes yarn per area proportional to gauge. Real yarns bend it a little: a lofty wool covers more than a dense cotton of the same weight, so treat the line as a starting point, not a promise.

## Where it is used

- Buying yarn for a pattern that lists a different yarn than the one you want.
- Pricing a gift or a commission: multiply the skeins by the price per skein.
- Using up stash: weigh what you have and compare it with the grams the tool gives.
- Planning a blanket, where a small change of size moves the total by hundreds of yards.

## Common mistakes

- **Mixing dye lots.** Skeins from different lots can differ in shade. Buy them all at once.
- **Forgetting the sleeves.** Sleeves are over a quarter of a sweater's yarn.
- **Trusting weight names alone.** "DK" in one brand can knit up like a light worsted in another. Your swatch is the final word.
- **Leaving out texture.** Cables, bobbles and brioche can use a third more yarn than plain stocking stitch; raise the yarn per square inch.

## Questions people ask

**How many skeins for a hat?** An adult hat in worsted is about 177 yards with spare, one 200 yard skein.

**How much for a throw blanket?** A 50 by 60 inch throw in worsted comes to about 2,970 yards in this model, fifteen 200 yard skeins. Blankets vary a lot with stitch, so check your pattern.

**Why does crochet use more?** Each crochet stitch wraps the yarn several times into a taller, denser loop.

**Is this exact?** No. It is an estimate; the pattern's figure and your own swatch are better when you have them.
