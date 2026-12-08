---
title: "What carbon to nitrogen ratio means for compost, and how to balance a pile"
seoTitle: "Compost C:N ratio: what it means and how to balance a pile"
summary: "Why compost needs 25 to 30 parts carbon to 1 of nitrogen, which scraps are green or brown, how moisture changes the maths and how to fix a smelly or slow pile."
tools: [compost-calculator, mulch-calculator, garden-planner, lawn-seed-calculator]
updated: 2026-12-08
sources:
  - "Ratios, nitrogen content and moisture are rounded mid-points from published compost tables (Cornell Waste Management Institute materials table, university extension guides). Not re-opened on 2026-12-08; check the official source. Real materials vary by a factor of two or more."
  - "Target 25 to 30 parts carbon to 1 nitrogen and 50 to 60% moisture: common extension guidance for hot composting; a wider range of about 25 to 40 still works."
  - "Mix C:N = total carbon / total nitrogen, where nitrogen = weight x (1 - water share) x N% dry and carbon = nitrogen x C:N. Standard arithmetic."
---

Compost is not magic: it is a crowd of microbes eating your waste, and like any crowd they need the right food. The [[compost-calculator]] works out that balance for the scraps, grass and leaves you have. Once the compost is ready, [[mulch-calculator]] sizes a layer for your beds, [[garden-planner]] places the beds and [[lawn-seed-calculator]] covers the lawn.

## What it is

Microbes build their bodies from nitrogen and burn carbon for energy. They do best on a diet of about **25 to 30 parts carbon to 1 part nitrogen** by weight, written C:N or 25 to 30 : 1.

- **Greens** are rich in nitrogen: vegetable scraps (about 15 : 1), fresh grass (about 17 : 1), coffee grounds (about 20 : 1) and chicken manure (about 7 : 1).
- **Browns** are rich in carbon: dry leaves (about 60 : 1), straw (about 80 : 1), shredded newspaper (about 175 : 1), cardboard (about 350 : 1) and sawdust (about 400 : 1).

Mixing is not a simple average of the ratios. A kilogram of wet grass is mostly water and has little nitrogen by dry weight, while a kilogram of dry straw is nearly all matter. So each material is counted by its **dry weight**: nitrogen = weight x (1 - water share) x nitrogen % of dry matter, and carbon = that nitrogen x its C:N. The pile's ratio is total carbon divided by total nitrogen.

Too much carbon and the pile is slow and cold. Too much nitrogen and it turns slimy and smells of ammonia. Moisture matters as much: about 50 to 60% water, like a wrung-out sponge.

## How to use it

1. Pick kilograms or pounds and a target ratio (27 is the middle of the band).
2. Add a row for each material and type its weight (a bucket weighed once is enough).
3. Read the ratio, the verdict and the amount of grass or dry leaves to add.
4. Read the moisture note, and add water or dry browns as it says.

## A worked example

10 kg of vegetable scraps, 5 kg of fresh grass and 10 kg of dry leaves. Nitrogen: 0.060 + 0.030 + 0.059 = 0.149 kg. Carbon: 0.90 + 0.51 + 3.51 = 4.92 kg. C:N = 4.92 / 0.149 = 33 : 1, a little carbon-rich. Adding about 15.2 kg of fresh grass brings it to 27 : 1. The pile holds about 62% water, which is in the good range.

## Checked with the tools

The numbers were run through `src/lib/everyday/compost-calculator.ts`: `mix()` gave 0.149 kg nitrogen, 4.92 kg carbon, a C:N of 33.1 and 62% water; `amountToReach()` gave 15.18 kg of grass for a target of 27. The chart calls `mix()` for the same scraps and grass with 0 to 20 kg of dry leaves added.

<!-- fig:compost-calculator -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="C:N of a pile of 10 kg vegetable scraps and 5 kg grass as 0 to 20 kg of dry leaves is added, with the 25 to 30 band marked." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>C:N as dry leaves go into the pile</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">C:N as dry leaves go into the pile</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="189.1" y2="189.1" style="stroke:var(--line)"/><text x="52" y="193.1" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="144.2" y2="144.2" style="stroke:var(--line)"/><text x="52" y="148.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="121.8" y2="121.8" style="stroke:var(--line)"/><text x="52" y="125.8" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="99.3" y2="99.3" style="stroke:var(--line)"/><text x="52" y="103.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="54.4" y2="54.4" style="stroke:var(--line)"/><text x="52" y="58.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="234" y2="238" style="stroke:var(--muted)"/><text x="424" y="251" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Dry leaves added to 10 kg scraps and 5 kg grass (kg)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pile C:N</text><line x1="58" x2="546" y1="121.8" y2="121.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="116.8" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="99.3" y2="99.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="94.3" text-anchor="end" style="fill:var(--muted)">30</text><path d="M58 163.7L70.2 157.4L82.4 151.5L94.6 146L106.8 140.8L119 135.9L131.2 131.2L143.4 126.8L155.6 122.6L167.8 118.6L180 114.9L192.2 111.3L204.4 107.8L216.6 104.6L228.8 101.4L241 98.5L253.2 95.6L265.4 92.9L277.6 90.2L289.8 87.7L302 85.3L314.2 82.9L326.4 80.7L338.6 78.5L350.8 76.5L363 74.5L375.2 72.5L387.4 70.7L399.6 68.9L411.8 67.1L424 65.4L436.2 63.8L448.4 62.2L460.6 60.7L472.8 59.2L485 57.8L497.2 56.4L509.4 55L521.6 53.7L533.8 52.4L546 51.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The mix C:N from mix() as dry leaves are added. The pile starts near 16 (too much nitrogen), enters the 25 to 30 band at about 4 kg of leaves, leaves it near 7.5 kg and is at 33 with 10 kg. Dashed lines mark 25 and 30.</figcaption></figure>
<!-- /fig:compost-calculator -->

Moisture is the second dial. Fresh greens bring water and dry browns soak it up, so a pile that is too wet usually gains from straw or shredded cardboard, while a dry pile gains from kitchen scraps or a watering can. The calculator reports the weighted water share so the two fixes can be made together: balance the ratio first, then adjust the water. Particle size matters too. Shredded or chopped material exposes more surface to the microbes and breaks down faster at the same ratio.

## Where it is used

- **Home bins and tumblers.** Balancing kitchen scraps against autumn leaves.
- **Allotments and community gardens.** Planning how much carbon to stockpile for a season.
- **Farms and stables.** Mixing manure with bedding, straw or wood chips.
- **Schools.** A clear example of a ratio problem that connects chemistry and gardening.

## Common mistakes

- **Using only kitchen scraps.** They are 80% water and low in carbon; the pile turns to slime. Add dry leaves or cardboard.
- **Adding sawdust by the bucket.** It is carbon-heavy and locks up nitrogen for a long time; use small amounts.
- **Forgetting the water.** A dry pile stays cold however good the ratio is.
- **Adding meat, dairy or pet waste.** They attract pests and can carry germs; check the official source for your area.

## Questions people ask

**Do I need a thermometer?** No. A pile that is warm in the middle after a few days has a good balance; a cold one needs greens or water.

**Is exact weighing needed?** No. The ratio is forgiving between about 25 and 40 : 1; the calculator is a starting point.

**What if I only have leaves?** Add a green source, or coffee grounds, a little fertiliser with nitrogen, or fresh grass.
