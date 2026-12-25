---
title: "What a board foot is, and why a 2x4 is not 2 by 4 inches"
summary: "The board foot explained: the 144 cubic inch unit lumber is sold in, why nominal sizes are bigger than the wood you get, and how much volume planing removes."
tools: [board-foot-calculator, cut-list, deck-calculator, shelf-load]
updated: 2026-12-06
sources:
 - "Board foot: 1 board foot = 144 cubic inches (a 1 inch by 12 inch by 1 foot board), so board feet = thickness in inches x width in inches x length in feet / 12. 1 board foot = 0.00235974 cubic metres. Standard unit of lumber measure, described by the USDA Forest Service, Forest Products Laboratory (fpl.fs.usda.gov, checked 2026-12-05)."
 - "Nominal and actual sizes: American Softwood Lumber Standard, NIST Voluntary Product Standard PS 20 (nist.gov and the American Lumber Standard Committee, checked 2026-12-05). Dressed, dry softwood: 1 in boards are 3/4 in thick; 2 in boards are 1-1/2 in; 4 in is 3-1/2 in; widths 4, 6, 8, 10 and 12 in are 3-1/2, 5-1/2, 7-1/4, 9-1/4 and 11-1/4 in. Canadian dimension lumber follows the same sizes (NLGA)."
 - "Softwood is normally priced by nominal size; hardwood is sold in quarters of an inch (4/4 = 1 in rough) and priced by board foot of rough thickness, so check what the seller measures. Waste allowance is fibub's own default. Check the official source."
---

Walk into a lumber yard in North America and you meet two puzzles at once. Wood is priced in "board feet", a unit nobody uses anywhere else, and a "2 by 4" measures 1½ by 3½ inches when you put a tape on it. This article explains both, and how much difference they make to a bill. Plan the cuts with the [[cut-list]] tool, size a deck with the [[deck-calculator]], and check a shelf will not sag with the [[shelf-load]] calculator.

## What it is

**A board foot is a volume:** a piece of wood 1 inch thick, 12 inches wide and 1 foot long. That is 1 × 12 × 12 = **144 cubic inches**, or about 2.36 litres (0.00235974 cubic metres). Twelve board feet make one cubic foot.

For any board,

**board feet = thickness (in) × width (in) × length (ft) ÷ 12**

A 2 by 6 that is 12 feet long is 2 × 6 × 12 ÷ 12 = 12 board feet.

**Nominal and actual sizes.** Softwood lumber is named for its size when it was first sawn and still green (wet). Drying shrinks it and planing (dressing) takes off a little more. The American Softwood Lumber Standard (PS 20) fixes the finished sizes:

- 1 inch nominal thickness becomes **¾ inch**; 2 inch becomes **1½**; 4 inch becomes **3½**.
- Widths of 2, 3, 4 and 6 inches lose ½ inch (1½, 2½, 3½, 5½); widths of 8 inches and more lose ¾ inch (7¼, 9¼, 11¼).

Canada's dimension lumber uses the same sizes. Length is not reduced: an 8 foot board is 8 feet.

**Which size sets the price?** Softwood from a yard is usually priced on the nominal size, so you pay for board feet the wood no longer has. Hardwood is different: it is sold rough in quarters of an inch (4/4 is 1 inch, 8/4 is 2 inches) and priced on that rough thickness. Always ask your seller how they measure.

## How to use it

1. Open the Board foot calculator and choose **Units** (inches and feet, or millimetres and metres) and **Count by** (nominal size, how it is sold, or actual size, what you get).
2. For each piece, pick a standard size from the list or choose **Custom size** and type the thickness and width; then type the length and quantity.
3. Press **Add a piece** for each different board.
4. Optionally type a price and choose whether it is per board foot, per linear foot (or metre) or per piece.
5. Set **Waste (%)** for offcuts, knots and mistakes.
6. Read the total board feet, cubic metres, the amount to buy with waste and the cost. **Copy result** or **Download CSV** keeps it.

## A worked example

A bench and planter project needs six 2 by 6 boards 12 feet long and three 1 by 12 boards 6 feet long.

- **2 by 6:** 2 × 6 × 12 ÷ 12 = **12 board feet** each, so 6 × 12 = **72 board feet**.
- **1 by 12:** 1 × 12 × 6 ÷ 12 = **6 board feet** each, so 3 × 6 = **18 board feet**.
- **Total:** 72 + 18 = **90 board feet**, which is 90 × 0.00235974 = **0.2124 cubic metres**.
- **With 15% waste:** 90 × 1.15 = **103.5 board feet** to buy.
- **Cost:** the 2 by 6s are 1.50 per board foot, so 72 × 1.50 = 108.00. The 1 by 12s are priced at 4.00 per linear foot, so 3 × 6 ft × 4.00 = 72.00. That is 180.00, and with 15% waste **207.00**.

Switch **Count by** to actual size and the same list holds much less wood. A 2 by 6 is really 1½ × 5½ inches: 1.5 × 5.5 × 12 ÷ 12 = 8.25 board feet each, 49.5 for six. A 1 by 12 is ¾ × 11¼: 4.22 board feet each, 12.66 for three. Total **62.16 board feet**, only about 69% of the 90 you are charged for.

## Checked with the tools

The calculator's maths sits inside its page (`src/tools/board-foot-calculator/Tool.astro`), so the chart script copies its size table (`SZ`) and its board-foot line (`t × w × l ÷ 12`) word for word and reruns them. They gave every figure above. The chart then compares actual and nominal volume for every standard size in the tool's table. Thin, narrow boards lose the most: a 1 by 2 keeps barely 56% of its nominal volume, while a 2 by 12 keeps about 70% and a 6 by 6 about 84%.

<!-- fig:nominal -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 600 270" role="img" aria-label="From 56.3 % for a 1 x 2 to 84 % for a 6 x 6." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Wood you get as a share of the size you pay for</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Wood you get as a share of the size you pay for</text><line x1="58" x2="586" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="586" y1="176" y2="176" style="stroke:var(--line)"/><text x="52" y="180" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="586" y1="128" y2="128" style="stroke:var(--line)"/><text x="52" y="132" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="586" y1="80" y2="80" style="stroke:var(--line)"/><text x="52" y="84" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="586" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">90</text><line x1="75.6" x2="75.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="75.6" y="241" text-anchor="middle" style="fill:var(--muted)">1x2</text><line x1="110.8" x2="110.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="110.8" y="241" text-anchor="middle" style="fill:var(--muted)">1x3</text><line x1="146" x2="146" y1="224" y2="228" style="stroke:var(--muted)"/><text x="146" y="241" text-anchor="middle" style="fill:var(--muted)">1x4</text><line x1="181.2" x2="181.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="181.2" y="241" text-anchor="middle" style="fill:var(--muted)">1x6</text><line x1="216.4" x2="216.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="216.4" y="241" text-anchor="middle" style="fill:var(--muted)">1x8</text><line x1="251.6" x2="251.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="251.6" y="241" text-anchor="middle" style="fill:var(--muted)">1x10</text><line x1="286.8" x2="286.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="286.8" y="241" text-anchor="middle" style="fill:var(--muted)">1x12</text><line x1="322" x2="322" y1="224" y2="228" style="stroke:var(--muted)"/><text x="322" y="241" text-anchor="middle" style="fill:var(--muted)">2x2</text><line x1="357.2" x2="357.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="357.2" y="241" text-anchor="middle" style="fill:var(--muted)">2x4</text><line x1="392.4" x2="392.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="392.4" y="241" text-anchor="middle" style="fill:var(--muted)">2x6</text><line x1="427.6" x2="427.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="427.6" y="241" text-anchor="middle" style="fill:var(--muted)">2x8</text><line x1="462.8" x2="462.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="462.8" y="241" text-anchor="middle" style="fill:var(--muted)">2x10</text><line x1="498" x2="498" y1="224" y2="228" style="stroke:var(--muted)"/><text x="498" y="241" text-anchor="middle" style="fill:var(--muted)">2x12</text><line x1="533.2" x2="533.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="533.2" y="241" text-anchor="middle" style="fill:var(--muted)">4x4</text><line x1="568.4" x2="568.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="568.4" y="241" text-anchor="middle" style="fill:var(--muted)">6x6</text><line x1="58" x2="586" y1="224" y2="224" style="stroke:var(--muted)"/><text x="322" y="262" text-anchor="middle" style="fill:var(--ink)">Nominal size (inches)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Actual ÷ nominal volume (%)</text><circle cx="75.6" cy="193.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="110.8" cy="164" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="146" cy="149.1" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="181.2" cy="133.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="216.4" cy="137.6" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="251.6" cy="130.9" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="286.8" cy="126.6" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="322" cy="193.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="357.2" cy="149.1" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="392.4" cy="133.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="427.6" cy="137.6" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="462.8" cy="130.9" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="498" cy="126.6" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="533.2" cy="96.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="568.4" cy="60.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="586" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Actual (dressed, dry) volume as a percentage of nominal volume for each size in the calculator's table, from the PS 20 sizes it uses. Length is not reduced, so the share is the same for any length.</figcaption></figure>
<!-- /fig:nominal -->

## Where it is used

- **Comparing quotes.** A sawmill may quote rough hardwood per board foot while a store prices boards per piece. Converting both to board feet shows the real price.
- **Furniture making.** Hardwood is sold by the board foot, often with 20 to 30% extra bought for defects.
- **Decks, fences and sheds.** Big softwood orders are often totalled in board feet for delivery and pricing.

## Common mistakes

- **Mixing feet and inches for length.** The formula wants length in feet. A 96 inch board is 8 feet, not 96.
- **Using actual size when the seller uses nominal.** Your number will be lower than the bill. Match the seller's method.
- **Assuming hardwood follows PS 20.** Hardwood is sold rough by quarters, and each mill planes it differently.
- **No waste allowance.** Knots, splits and saw cuts (kerf) always cost some wood. 10 to 15% is a common start for softwood.

## Questions people ask

**Is a board foot the same as a linear foot?** No. A linear foot is just length, whatever the board's size. A board foot is a volume, so a 1 by 12 foot is 1 board foot but a 2 by 4 foot is only 0.67.

**Does the formula work in metric?** Yes. The tool converts millimetres and metres to inches and feet first, then gives both board feet and cubic metres.
