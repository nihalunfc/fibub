---
title: "How heavy should a backpack be? Percent of body weight, base weight and what to cut"
seoTitle: "How heavy should a backpack be? Percent of body weight"
summary: "What the 10 to 20% of body weight guidance means for school bags and hiking packs, how base weight differs from food and water, and how to decide what to cut."
tools: [backpack-weight, hiking-time-calculator, luggage-size-checker]
updated: 2026-12-08
sources:
  - "School bag: no more than 10 to 15% of body weight, attributed to the American Academy of Pediatrics, as quoted by Children's Hospital Los Angeles (chla.org, Is Your Child's Backpack Too Heavy?, checked 2026-12-08). The AAP page itself was not opened."
  - "Child on a hike: 10 to 20%; 10% or less is the careful end (American Occupational Therapy Association), 15 to 20% for a strong, fit child not in a growth spurt (Appalachian Mountain Club, Great Kids Great Outdoors, checked 2026-12-08)."
  - "Adult hiking pack 10 to 20% is a common rule of thumb, not confirmed from an official source. Base weight = everything except food, water and fuel (common backpacking usage). 1 litre of water weighs about 1 kg."
---

Everyone who has carried a pack for an hour knows it can be too heavy, but the number that counts depends on who is carrying it. This guide explains the percent-of-body-weight guidance, why base weight matters on a trip, and how to choose what to cut. For trail timing with a load use the [[hiking-time-calculator]], and for travel bags see the [[luggage-size-checker]].

## What it is

The usual guidance is a share of the carrier's body weight. For school bags, the American Academy of Pediatrics advice quoted by Children's Hospital Los Angeles is no more than 10 to 15%. For a child on a hike, the Appalachian Mountain Club page describes 10 to 20%, with 10% or less as the careful end and 15 to 20% only for a strong, fit child who is not in a growth spurt. For adults a range of 10 to 20% is a common rule of thumb; we found no official source, so the tool lets you edit it.

The formula is simple: percent = pack weight ÷ body weight × 100, and the limit in kilograms is body weight × percent ÷ 100.

For longer trips it helps to split the pack. **Base weight** is the pack and everything in it except food, water and fuel. Those consumables are used up, so the pack gets lighter during the trip. A litre of water weighs about a kilogram, which is why water counts as heavy.

These percentages are guidance, not a safety line. Pain, a long carry or a growing child all call for less.

## How to use it

1. Choose school bag, child on a hike or adult on a hike. This sets a percent range.
2. Type body weight and choose kg or lb.
3. Enter the base weight, then food, water and fuel.
4. Read the pack's share of body weight and whether it is inside your range.
5. If it is over, use the "cut" figures to see how much to remove, then take things out and test again.

## A worked example

An adult weighs 70 kg and packs 8 kg of gear, 2.1 kg of food, 2 L of water (2 kg) and 0.4 kg of fuel. The total is 12.5 kg, 17.9% of body weight. The 10 to 20% range is 7 to 14 kg, so it is inside, 5.5 kg above the low end. Consumables are 4.5 kg, 36% of the pack. When food and fuel are gone and the water is drunk, the pack falls to 8 kg, a base weight of 11.4% of body weight.

## Checked with the tools

The totals above come from `pack()` in `src/lib/everyday/backpack-weight.ts`, the function the page uses. It returned 12.5 kg, 17.86%, a 7 to 14 kg range, 4.5 kg of consumables (36%) and a base weight of 11.43%. The chart shows the weight limit at 10, 15 and 20% for body weights from 20 to 90 kg. At 30 kg the limits are 3, 4.5 and 6 kg; at 70 kg they are 7, 10.5 and 14 kg.

<!-- fig:limits -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 30 kg body weight the limits are 3, 4.5 and 6 kg; at 70 kg they are 7, 10.5 and 14 kg." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pack weight at 10, 15 and 20% of body weight</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pack weight at 10, 15 and 20% of body weight</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="197.4" x2="197.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="197.4" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="336.9" x2="336.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="336.9" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="476.3" x2="476.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="476.3" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Body weight (kg)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pack weight (kg)</text><path d="M58 231.8L127.7 221.7L197.4 211.6L267.1 201.5L336.9 191.4L406.6 181.3L476.3 171.2L546 161.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 221.7L127.7 206.6L197.4 191.4L267.1 176.3L336.9 161.1L406.6 146L476.3 130.8L546 115.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 211.6L127.7 191.4L197.4 171.2L267.1 151L336.9 130.8L406.6 110.6L476.3 90.4L546 70.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">10%</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="121.6" y="40" style="fill:var(--muted)">15%</text><line x1="153.2" x2="165.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="169.2" y="40" style="fill:var(--muted)">20%</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From pack() in the backpack weight tool: limit = body weight x percent. The lines are straight, so each extra 10 kg of body adds 1, 1.5 or 2 kg to the limit. 10 to 15% is the school bag guidance; 10 to 20% is the hiking range.</figcaption></figure>
<!-- /fig:limits -->

## Where it is used

Parents and teachers use percent limits to check school bags and push for lockers or lighter books. Scout leaders and hiking families use them to decide what a child can carry on an overnight trip. Backpackers track base weight to compare gear, then add food and water for each trip. Travellers use the same idea for a day bag, checking it against what they can comfortably carry.

## Common mistakes

- **Forgetting water.** A litre is a kilogram, and a few litres change a pack a lot.
- **Treating the limit as a target.** Lighter is better, especially for children.
- **Comparing with the wrong body weight.** Use the carrier's current weight, not an average.
- **Ignoring fit.** A well-fitted pack with a hip belt feels lighter than the same load on the shoulders alone.
- **Packing "just in case".** Weigh each item and drop what you did not use last trip.

## Questions people ask

**Does the range apply to a very small child?** Use the low end and keep carries short. Ask a doctor or physiotherapist if a child complains of back pain.

**Which kilograms should I cut first?** Look at the heaviest items and at duplicates before trimming small things.

**Why separate base weight from the total?** Food and water change during the trip; base weight is what you carry the whole way.
