---
title: "How much wrapping paper does a present need? Sizes, rolls and ribbon"
seoTitle: "How much wrapping paper does a present need?"
seoDescription: "Why a gift needs more paper than its size suggests: overlap, end flaps, roll width and ribbon, with a worked example and a chart of gifts per roll."
summary: "Why a gift needs more paper than its size suggests, how roll width decides how many gifts a roll wraps, and how to cut ribbon to length."
tools: [wrapping-paper-calculator, fabric-calculator, gift-budget-planner, unit-converter]
updated: 2026-12-08
sources:
  - "Standard geometry (fibub's own working): paper once round the box plus an overlap; end flaps of half the larger end side; ribbon round the box once or twice plus a bow allowance. No outside rates. Roll sizes vary by brand, so measure yours."
---

Nearly everyone cuts wrapping paper too short at least once, or burns through a roll in three presents. The reason is simple geometry: the paper has to go round the box, overlap, and fold in at both ends. This guide explains the idea so you can judge a sheet by eye. If you are pricing the whole season, see the [[gift-budget-planner]]; for gift covers sewn from cloth try the [[fabric-calculator]]; and for inches and centimetres, the [[unit-converter]] does the swapping.

## What it is

Think of a box as a tube with a rectangle cross-section. The paper wraps that cross-section once, so one side of the sheet must equal the distance round it: 2 x (width + height), plus an **overlap** of a few centimetres where the two edges meet. The other side runs along the box. It has to cover the length plus the ends. When you fold the ends in, each flap must reach the middle of the end face, so each flap needs about half of the larger end side. That adds up to length + the larger end side.

A tube, tin or bottle works the same way, only the distance round is pi x diameter and the flaps are half a diameter each.

The sheet is only half the story. A roll has a fixed width, so you can turn the sheet either way round. The best choice uses the least length of roll. A long box on a narrow roll may fit neither way.

## How to use it

1. Measure the gift as a box: length, width and height (or a tube's height and diameter).
2. Open the wrapping paper tool, pick the shape and unit, and type the sizes.
3. Note the sheet to cut and its area.
4. Type your roll's width and length to see gifts per roll.
5. Check the ribbon length; switch the cross off for a single loop.

## A worked example

A box 40 cm long, 30 cm wide and 15 cm high. Round the box: 2 x (30 + 15) + 3 = 93 cm. Along the box: 40 + 30 = 70 cm. Sheet 93 x 70 cm. On a 70 cm wide roll the 70 cm side fits across, so each gift takes 93 cm of roll, and a 300 cm roll wraps 3 gifts. Ribbon round both ways: 2 x (40 + 15) + 2 x (30 + 15) + 30 = 230 cm.

## Checked with the tools

The numbers above were run through the tool's own code in `src/lib/everyday/wrapping-paper-calculator.ts` using Node: the 93 x 70 cm sheet, 3 gifts per roll and 230 cm of ribbon all match. The chart below varies the length of a 20 cm wide, 10 cm high box.

<!-- fig:roll -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="On a 70 cm wide roll a 30 cm long box gets 6 gifts a roll; on a 50 cm roll it gets 4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Gifts per 3 m roll as the box gets longer</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Gifts per 3 m roll as the box gets longer</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209.9" y2="209.9" style="stroke:var(--line)"/><text x="52" y="213.9" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Box length (cm), 20 cm wide, 10 cm high</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gifts per roll</text><path d="M58 83.7L106.8 117.3L155.6 134.2L204.4 151L253.2 151L302 167.8L350.8 167.8L399.6 184.7L448.4 184.7L497.2 184.7L546 201.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 184.7L106.8 184.7L155.6 184.7L204.4 184.7L253.2 184.7L302 252L350.8 252L399.6 252L448.4 252L497.2 252L546 252" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">70 cm wide roll</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">50 cm wide roll</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From wrap() in the wrapping paper calculator: a box 20 cm wide and 10 cm high on a 300 cm roll, 3 cm overlap. The count falls as the box lengthens; on the 50 cm roll it reaches 0 once neither way round of the sheet fits across the roll.</figcaption></figure>
<!-- /fig:roll -->

## Where it is used

- **Gift shops and craft stalls** price a wrap service by the area of paper per gift.
- **Schools and charities** that wrap hundreds of presents use the gifts per roll to order rolls.
- **Sewists** use the same sums for fabric gift wraps (furoshiki style squares) and drawstring covers.
- **Sellers posting parcels** use it for brown paper.

## Common mistakes

- **Forgetting the overlap.** A sheet with no overlap leaves a gap you tape across. Always add 2 to 3 cm.
- **Measuring only the top.** Height matters: a deep box needs far more paper round it than a flat one.
- **Using the roll's printed width as the sheet.** Some rolls are 50 cm; a wide box then needs two pieces or a gift bag.
- **Cutting exactly to size.** Cut a centimetre long. Paper creeps when you fold it.

## Questions people ask

**Do I need paper for the bottom?** Yes, the sheet wraps all six sides: the round covers four and the end flaps meet over the other two.

**Is a bag cheaper?** For anything longer than the roll's width, usually.

**How do I wrap something round, like a ball?** Put it in a box or cut a large square, gather the corners and tie. That is outside what this tool estimates.
