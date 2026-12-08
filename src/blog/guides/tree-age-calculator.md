---
title: "How to tell how old a tree is without cutting it down"
summary: "How a trunk measurement and a species growth factor give a tree's age within about 20%, what changes the answer, and when to ask an arborist for a core sample."
tools: [tree-age-calculator, garden-planner, mulch-calculator, compost-calculator]
updated: 2026-12-08
sources:
  - "Method: age = trunk diameter in inches at breast height x species growth factor; diameter = circumference / pi. Widely published by US forestry, arboretum and extension sources; factors entered from memory and not re-opened on 2026-12-08, so check the official source."
  - "The +/-20% range is fibub's own rule of thumb. Breast height is 1.4 m (4.5 ft); some countries use 1.3 m."
---

Counting rings is the exact way to age a tree, but it means cutting the tree down or taking a core with a special tool. The tape-measure method needs neither. It gives a sensible estimate that is good enough for deciding how much to value a tree, writing a local history note, or planning the space around it. This guide explains why the method works, where it fails and how to measure well. For the space around an older tree, see the [[garden-planner]], protect the roots with the [[mulch-calculator]], and feed the soil using the [[compost-calculator]].

## What it is

Most trees in temperate climates add one ring of wood a year, so the trunk widens. A tree that adds about one inch of width every four years is on a rate of **4 years per inch**. If you know its width and that rate, age is simply:

**age = trunk width (inches) × growth factor (years per inch)**

You rarely measure the width directly. You measure the circumference with a tape, and width = circumference ÷ π (3.1416). Measure at **breast height**, 1.4 m (about 4.5 ft) up on the uphill side, so every tree is measured at the same place and the answer can be compared.

The growth factor changes with the species. Fast, soft-wooded trees such as cottonwood or silver maple put on width quickly, so a low factor (2 to 3) applies. Slow, dense trees such as hickory or beech grow slower and have high factors (6 to 7.5). Using the wrong factor shifts the answer more than any measuring slip does.

## How to use it

1. Find breast height: 1.4 m above the ground on the uphill side.
2. Wrap a soft tape around the trunk, level all the way round, and read the circumference. Skip loose bark and ivy.
3. Enter the number in the tree age calculator, choosing cm or inches.
4. Choose the species. If yours is not listed, pick a similar tree or type a factor.
5. Read the estimate and the range. Add a note of the date and the species for next time.
6. Re-measure in five years; the extra width tells you the real local growth rate and so improves the factor.

## A worked example

A neighbour's tree measures 94 cm around at 1.4 m. The width is 94 ÷ π = 29.9 cm = 11.8 inches. If it is a silver maple (factor 3), the age is 11.8 × 3 = **about 35 years**. If it is a white ash (factor 5), the same trunk gives 11.8 × 5 = **about 59 years**. The tape did not change; the species did. With the ±20% range, the maple is probably 28 to 42 years old and the ash 47 to 71.

## Checked with the tools

The chart is made by running `treeAge()` in `src/lib/everyday/tree-age-calculator.ts`, the code the tool uses, for three growth factors across trunk sizes from 20 to 250 cm. The lines are straight, since age is proportional to width; only the slope changes with species. A 150 cm trunk is 56 years old for a silver maple factor of 3, 75 for a red oak factor of 4 and 141 for a hickory factor of 7.5.

<!-- fig:species -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="A trunk 150 cm around is 56 years old as a silver maple, 75 as a red oak and 141 as a shagbark hickory." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Estimated age by trunk size and species</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Estimated age by trunk size and species</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="196.8" y2="196.8" style="stroke:var(--line)"/><text x="52" y="200.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="131.5" y2="131.5" style="stroke:var(--line)"/><text x="52" y="135.5" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="66.3" y2="66.3" style="stroke:var(--line)"/><text x="52" y="70.3" text-anchor="end" style="fill:var(--muted)">600</text><line x1="121.7" x2="121.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="121.7" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="227.7" x2="227.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="227.7" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="333.8" x2="333.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="333.8" y="279" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="439.9" x2="439.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="439.9" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Trunk circumference at 1.4 m (cm)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Estimated age (years)</text><path d="M58 259.4L121.7 255.8L227.7 249.6L333.8 243.7L439.9 237.5L546 231.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 258.7L121.7 253.8L227.7 245.7L333.8 237.5L439.9 229.4L546 221.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 255.8L121.7 246.7L227.7 231.3L333.8 216L439.9 200.7L546 185.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Silver maple (3)</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Red oak (4)</text><line x1="304.4" x2="316.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="320.4" y="40" style="fill:var(--muted)">Shagbark hickory (7.5)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From treeAge() in the tree age calculator with growth factors 3, 4 and 7.5 years per inch. The same 150 cm trunk is 56, 75 or 141 years old depending on the species factor, which is why the species matters more than the tape.</figcaption></figure>
<!-- /fig:species -->

## Where it is used

- **Tree preservation and planning.** Councils and developers record trunk size, and age helps decide a tree's value.
- **Local history.** Dating a village oak or a school tree for a plaque.
- **Gardening.** Knowing a tree is older than the house helps plan building work and root protection.
- **Schools and nature clubs.** A hands-on maths task: circumference, width, then a factor.
- **Insurance and safety talks.** Older, larger trees are checked more often.

## Common mistakes

- **Measuring at the wrong height.** Trunks flare near the ground, which adds years that are not there. Stay at 1.4 m.
- **Measuring one stem of a multi-stemmed tree.** Measure each stem, or ask an arborist.
- **Using a forest factor for a garden tree.** Open-grown trees grow faster, so the same trunk is younger than a woodland tree's.
- **Trusting it for very old trees.** Past about 300 years the centre is often hollow and the width stops tracking age.
- **Forgetting the unit.** 188 inches is a giant; 188 cm is a regular large oak.

## Questions people ask

**Can I use this for a palm or a bamboo?** No. Palms and grasses do not make yearly rings, so trunk width says little about age.

**Why does the tool show a range?** Two trees of one species can differ by a fifth or more because of soil, light and water, so a single number would suggest more precision than exists.

**What is the most accurate way?** An arborist takes a thin core with an increment borer and counts the rings, and it hardly harms the tree.
