---
title: "Why 20 lb bond is not 20 lb cover: how paper weight is measured"
seoTitle: "Why 20 lb bond is not 20 lb cover: paper weight explained"
summary: "How paper weight is measured in gsm and in US pounds, why the same sheet has different pound numbers, and which weights suit which jobs."
tools: [paper-weight-converter, paper-sizes, printable-paper, printing-cost-calculator]
updated: 2026-12-08
sources:
  - "A US basis weight is the weight in pounds of 500 sheets of the type's basic sheet size: bond 17 x 22 in, text 25 x 38, cover 20 x 26, index 25.5 x 30.5, bristol 22.5 x 28.5, tag 24 x 36. Standard definitions; not re-opened on 2026-12-08, so check the official source or your paper maker's chart."
  - "Thickness (about 1.25 micrometres per gsm) and typical uses are fibub's own rough guide, not a standard."
---

Buy paper in Canada, India or the UK and the label says "80 gsm". Buy it from a US print shop and it says "20 lb bond" or "110 lb cover". They are the same kind of number, how heavy the paper is, but the two systems are built differently. This guide explains both. Once you know the system, the [[paper-weight-converter]] does the sums, [[paper-sizes]] shows the sheet sizes, and [[printable-paper]] makes pages for the stock you pick. If you print a lot, the [[printing-cost-calculator]] shows what it costs.

## What it is

**gsm** means grams per square metre: cut a piece of paper exactly one metre square and weigh it. A sheet of 80 gsm paper weighs 80 g per square metre, so an A4 sheet (0.0623 m²) weighs about 5 g. It is a direct measure and does not depend on the paper type.

**US basis weight** is the weight in pounds of 500 sheets (a ream) cut to the type's *basic size*. That size differs by type: bond is 17 x 22 in, text is 25 x 38, cover is 20 x 26, index is 25.5 x 30.5. A bigger basic sheet means a bigger pound number for the same paper. So a ream of 20 lb bond and a ream of 55 lb text are nearly the same paper in different clothes.

The conversion is: grams per square metre in one pound = 453.592 / (500 x basic area in m²). For bond that is 3.76, so gsm = lb x 3.76; for cover it is 2.70; for text 1.48.

Thickness (caliper) follows weight but not exactly: a bulky, uncoated stock is thicker than a smooth coated one of the same gsm. As a rough guide 80 gsm is about 0.1 mm thick.

## How to use it

1. Type the weight you have and pick its unit (gsm, or lb bond, text, cover, index, bristol, tag).
2. Read the same paper in the other units in the table.
3. Read the rough thickness and typical use.
4. To budget postage or a box, choose a sheet size and number of sheets for the weight of the pack.

## A worked example

You are printing wedding invitations and the print shop offers "110 lb cover". In gsm that is 110 x 2.70 = 297 gsm, a firm card used for postcards and invitations, about 0.37 mm thick. If your home printer takes up to 250 gsm, 110 lb cover is too heavy and "80 lb cover" (216 gsm) is the most it can take. Meanwhile your plain office paper, 20 lb bond, is 75 gsm; the 80 gsm ream you saw in Europe is 21.3 lb bond. A ream of 500 A4 sheets at 80 gsm weighs 2.5 kg, so a box of five reams is 12.5 kg before the box.

## Checked with the tools

The numbers above come from `gsmToLb()`, `lbToGsm()`, `caliperMm()` and `sheetGrams()` in `src/lib/everyday/paper-weight-converter.ts`: 80 gsm = 21.3 lb bond, 29.6 lb cover, 54 lb text; 20 lb bond = 75.2 gsm; A4 at 80 gsm = 4.99 g a sheet. The chart plots the same gsm in three pound scales.

<!-- fig:scales -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 150 gsm paper is 40 lb bond, 55 lb cover and 101 lb text." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same gsm, three pound scales</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same gsm, three pound scales</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="174.3" y2="174.3" style="stroke:var(--line)"/><text x="52" y="178.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="96.6" y2="96.6" style="stroke:var(--line)"/><text x="52" y="100.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="129.8" x2="129.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="129.8" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="273.3" x2="273.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="273.3" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="416.8" x2="416.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="416.8" y="269" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Paper weight (gsm)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pounds</text><path d="M58 225.8L72.4 220.5L86.7 215.3L101.1 210L115.4 204.8L129.8 199.5L144.1 194.3L158.5 189L172.8 183.8L187.2 178.5L201.5 173.3L215.9 168L230.2 162.8L244.6 157.5L258.9 152.3L273.3 147L287.6 141.8L302 136.5L316.4 131.3L330.7 126L345.1 120.8L359.4 115.5L373.8 110.3L388.1 105L402.5 99.8L416.8 94.5L431.2 89.3L445.5 84L459.9 78.8L474.2 73.5L488.6 68.3L502.9 63L517.3 57.8L531.6 52.5L546 47.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 241.7L72.4 239.6L86.7 237.5L101.1 235.5L115.4 233.4L129.8 231.3L144.1 229.3L158.5 227.2L172.8 225.1L187.2 223.1L201.5 221L215.9 218.9L230.2 216.9L244.6 214.8L258.9 212.7L273.3 210.7L287.6 208.6L302 206.5L316.4 204.5L330.7 202.4L345.1 200.3L359.4 198.3L373.8 196.2L388.1 194.1L402.5 192.1L416.8 190L431.2 187.9L445.5 185.9L459.9 183.8L474.2 181.7L488.6 179.7L502.9 177.6L517.3 175.5L531.6 173.5L546 171.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 237.6L72.4 234.8L86.7 231.9L101.1 229L115.4 226.1L129.8 223.3L144.1 220.4L158.5 217.5L172.8 214.7L187.2 211.8L201.5 208.9L215.9 206L230.2 203.2L244.6 200.3L258.9 197.4L273.3 194.5L287.6 191.7L302 188.8L316.4 185.9L330.7 183L345.1 180.2L359.4 177.3L373.8 174.4L388.1 171.5L402.5 168.7L416.8 165.8L431.2 162.9L445.5 160.1L459.9 157.2L474.2 154.3L488.6 151.4L502.9 148.6L517.3 145.7L531.6 142.8L546 140" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">lb text</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">lb bond</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="226.8" y="40" style="fill:var(--muted)">lb cover</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From gsmToLb() in the paper weight converter. Each line is one US paper type: the same sheet reads as a much bigger number in text pounds than in cover pounds, because the basic sheet is bigger.</figcaption></figure>
<!-- /fig:scales -->

## Where it is used

- **Office and school printing.** 75 to 90 gsm is everyday copy paper.
- **Print shops.** Letterheads on 100 to 120 gsm, flyers on 130 to 170 gsm, cards on 300 to 350.
- **Packaging and mail.** Pack weights decide postage bands.
- **Art and craft.** Watercolour and card stock are quoted in gsm so buyers can compare mills.

## Common mistakes

- **Comparing pounds across types.** 100 lb text is far lighter than 100 lb cover. Convert to gsm first.
- **Choosing by weight alone.** A rough, bulky sheet can be thick yet light; finish and coating matter too.
- **Pushing heavy paper through a printer.** Check the printer's maximum gsm in its manual.
- **Assuming "heavy" means "good".** For double-sided printing about 90 gsm or more shows less ink through, but heavier is not always better.

## Questions people ask

**What does 20 lb paper mean in gsm?** If it is bond, about 75 gsm.

**Is 80 gsm thick enough for a menu?** No. Menus are usually 170 to 250 gsm, folded or coated.

**What is caliper?** Thickness, in points (thousandths of an inch) or micrometres. Paper makers publish it on the spec sheet.
