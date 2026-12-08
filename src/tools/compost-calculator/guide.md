---
name: Compost calculator
num: 4025
shelf: everyday
code: T1725
section: garden-pool
title: "Compost calculator: mix greens and browns to the right C:N ratio"
summary: "Add your kitchen scraps, grass, leaves and other materials to see the pile's carbon-to-nitrogen ratio and moisture, and how much to add to reach 25 to 30:1."
status: live
ads: false
order: 4025
icon: scale
works: offline
updated: 2026-12-08
related: [mulch-calculator, garden-planner, lawn-seed-calculator]
sources:
  - "Carbon-to-nitrogen ratios, nitrogen content and moisture of each material are rounded mid-points of ranges in published compost tables, such as the Cornell Waste Management Institute's compost materials table and university extension guides (Cornell, Washington State University, checked as a source list only; the pages were not re-opened on 2026-12-08, so check the official source). Real materials vary by a factor of two or more."
  - "The 25 to 30 parts carbon to 1 part nitrogen target and the 50 to 60% moisture target are the common extension guidance for hot composting; Cornell gives a wider workable range of about 25 to 40."
  - "The mix is worked out by weight: nitrogen = amount x (1 - water share) x N% of dry matter; carbon = nitrogen x C:N; mix C:N = total carbon / total nitrogen."
flow:
  - { icon: sliders, label: "Materials" }
  - { icon: calculator, label: "C:N" }
  - { icon: scale, label: "Balance" }
  - { icon: check, label: "Add" }
---

## What it does

A compost pile works best when its microbes get about 25 to 30 parts carbon for each part of nitrogen. Greens (kitchen scraps, grass, manure) are rich in nitrogen. Browns (dry leaves, straw, cardboard, sawdust) are rich in carbon. This tool takes what you have, works out the ratio of the whole pile and its moisture, and tells you how much more of a green or a brown to add to reach your target.

Pick a material and an amount for each row, in kilograms or pounds. The C:N shows at once, with a plain verdict. The table at the bottom lists every material's ratio, nitrogen and water so you can see where the numbers come from. Once the mix is right, [[mulch-calculator]] helps you plan the finished compost's use on beds, and [[garden-planner]] shows where it goes; [[lawn-seed-calculator]] covers the lawn.

## How to use it

1. Choose kilograms or pounds and, if you like, your own target C:N (27 is the middle of the usual band).
2. For each ingredient pick the material and type the weight. Press Add a material for more rows.
3. Read the C:N, the verdict and the suggested addition. Add that much of grass clippings (if the mix is too carbon-rich) or dry leaves (if it is too nitrogen-rich).
4. Read the moisture note and wet or dry the pile as it says.

## What each setting does

- **Target C:N**: the ratio you aim for. Lower than 25 can smell of ammonia; higher than 35 can stay cold and slow.
- **Weight unit**: only changes what you type and read; the working is in kilograms.
- **Materials**: each has a C:N, a nitrogen share and a water share. Wet green material counts for less because much of its weight is water.

## Worked example

10 kg of vegetable scraps, 5 kg of grass clippings and 10 kg of dry leaves. Nitrogen: 0.060 + 0.030 + 0.059 = 0.149 kg. Carbon: 0.90 + 0.51 + 3.51 = 4.92 kg. The ratio is 4.92 / 0.149 = 33 to 1, a little carbon-rich. To reach 27 add about 15.2 kg of fresh grass clippings. The pile is 62% water by weight, which is fine.

## FAQs

**Do I have to weigh everything?** No. Measure a bucket once and count buckets; the weights only need to be about right.

**Is a cold pile ruined?** No. It just rots slowly. Add greens, turn it and water it.

**What about meat, dairy and pet waste?** Leave them out of a home pile: they attract pests and can carry germs. Check the official source for your area's rules.
