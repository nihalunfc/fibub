---
title: "How to read a clothing care label: the five symbols explained"
summary: "The five shapes behind every care label (tub, triangle, square, iron, circle), what dots, bars and crosses add, and how to read a whole label in order."
tools: [laundry-symbols, cleaning-schedule-maker, moving-box-calculator]
updated: 2026-12-08
sources:
  - "System: ISO 3758 textile care labelling as used by GINETEX in Europe. Described from memory in fibub's own words and not re-opened on 2026-12-08; editions differ, so check the official source and the label on your garment."
  - "GINETEX care-labelling symbols are registered marks. The drawings on the tool page are fibub's own simple line art, not copies of the official artwork."
---

A care label is a tiny instruction sheet written without words, so it works in every country. It is also easy to misread, which is how a wool jumper ends up child-sized. This guide explains the logic behind the symbols so you can read any label, even one with a mark you have not seen before. To build the washing into your week, see the [[cleaning-schedule-maker]], and when you are packing clothes for a move, the [[moving-box-calculator]] helps with how many boxes you will need.

## What it is

The system behind most labels is the international standard ISO 3758, used in Europe through GINETEX, the textile-care labelling association. It is built from five basic shapes, always in the same order, each one a step in looking after a garment:

1. **Wash tub**: washing at home.
2. **Triangle**: bleaching.
3. **Square**: drying, with a circle inside it for the tumble dryer.
4. **Iron**: ironing.
5. **Circle**: professional cleaning, such as dry cleaning.

Three small additions modify any shape:

- **A cross** over a shape means "do not". A crossed triangle is "no bleach", a crossed iron is "do not iron".
- **Dots or numbers** give the level. In the tub, the number is the hottest water in °C. In the iron and tumble square, dots stand for heat: more dots, more heat.
- **Bars underneath** ask for a gentler treatment. One bar means mild; two bars mean very mild.

The symbols of the official system are registered marks, so the tool uses its own simple drawings that follow the same idea. In North America a very similar set is used, with some differences in detail.

## How to use it

1. Open the laundry symbols tool and find the shapes on the label in your garment.
2. Tap the matching symbol in each row. Each row is one step: wash, bleach, tumble dry, other drying, iron, professional.
3. Read the one-line summary for the whole label, and the longer meaning of each symbol under it.
4. Tap a symbol again to remove it, or press Clear.
5. Copy the sentence if you want to keep it, for example in a note for a family member.

## A worked example

A child's school shirt label shows a tub with 40 and one bar, a crossed triangle, a square with a circle and one dot, and an iron with two dots. Reading in order: **wash at up to 40°C on a gentle cycle; do not bleach; tumble dry on low heat; iron on medium heat, up to about 150°C**. If the same shirt also carries a crossed circle, add "do not dry clean". Nothing here needs a special trip: it is a standard machine load, away from bleach.

## Checked with the tools

The chart comes from the tool's own symbol list in `src/lib/everyday/laundry-symbols.ts`. It plots the highest temperature each step allows: the six wash tub numbers (30, 40, 50, 60, 70 and 95 °C) and the three iron dot levels (110, 150 and 200 °C). The two scales are different, since one is water and the other the hot plate of an iron, but each rises in steps, and the biggest single jump on the wash scale is the last one, from 70 to 95 °C.

<!-- fig:temps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Wash tub numbers rise from 30 to 95 °C in 6 steps; the iron has three heat levels, 110, 150, 200 °C." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Hottest temperature each step allows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Hottest temperature each step allows</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="206.1" y2="206.1" style="stroke:var(--line)"/><text x="52" y="210.1" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="160.2" y2="160.2" style="stroke:var(--line)"/><text x="52" y="164.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="114.3" y2="114.3" style="stroke:var(--line)"/><text x="52" y="118.3" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="68.4" y2="68.4" style="stroke:var(--line)"/><text x="52" y="72.4" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Step up the scale (1 = coolest)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Highest temperature (°C)</text><path d="M58 224.5L155.6 215.3L253.2 206.1L350.8 196.9L448.4 187.7L546 164.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 151L155.6 114.3L253.2 68.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Wash tub (number)</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">Iron (dots)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From the symbol list in the laundry symbols tool: 32 symbols in 6 groups. The wash tub has 6 temperature steps (30, 40, 50, 60, 70, 95 °C) and the iron has 3 dot levels (110, 150, 200 °C). Wash steps are water temperatures; iron steps are sole plate temperatures, so the two lines are not comparable in kind.</figcaption></figure>
<!-- /fig:temps -->

## Where it is used

- **Everyday laundry.** Sorting loads by temperature and by what can go in the dryer.
- **Second-hand clothes.** Labels have often faded, so knowing the system helps you guess from the few symbols that remain.
- **Travel and laundrettes.** Foreign machines have different settings, but the symbols are the same.
- **Shops and sewing.** Choosing which care label to sew into a handmade item.
- **Care homes and hotels.** Staff reading dozens of labels a day.

## Common mistakes

- **Mixing up the order.** The order is fixed, so a missing step is not a mistake. If a symbol is absent, no advice is given for it.
- **Ignoring the bars.** A tub with 40 and a bar is not the same as a plain 40. Pick a gentle cycle.
- **Reading dots as numbers.** Dots on an iron or dryer are levels, not degrees.
- **Washing at the dry-clean-only circle.** A plain circle with a letter is for professionals, not for the machine.
- **Trusting a faded label.** When you cannot read it, wash cold and gently and dry flat.

## Questions people ask

**What does a tub with a hand mean?** Hand wash only, in lukewarm water, without twisting or wringing.

**What if a label only has words?** Follow the words. Some brands print both words and symbols.

**What are P, F and W?** Letters inside the circle tell a dry cleaner which process is suitable: P and F are dry cleaning solvents, W is professional wet cleaning.
