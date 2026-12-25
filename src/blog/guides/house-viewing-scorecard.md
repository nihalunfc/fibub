---
title: "What to look for when viewing a house, and how to compare homes"
seoTitle: "What to look for when viewing a house"
summary: "What to check on a house viewing, how to weigh what matters to you, and why a good total score can hide a serious problem. With a worked example."
tools: [house-viewing-scorecard, price-per-square-foot, mortgage-calculator]
updated: 2026-12-25
sources:
  - "The criteria, weights and example homes are fibub's own. A score sorts your impressions. It does not replace a survey or a home inspection."
---

Viewings are short, homes are dressed to look their best, and the last one you saw is always the clearest in your mind. A few fixed questions and a simple score put every home on the same footing. This guide covers what to look at and how to make the comparison fair. Score your own list with the [[house-viewing-scorecard|house viewing scorecard]], compare prices for size with [[price-per-square-foot]], and see the monthly cost with the [[mortgage-calculator]].

## What it is

There are two different jobs on a viewing. The first is **finding faults**: stains on ceilings, windows that stick, a smell of damp, low water pressure, old wiring, a noisy road. The second is **judging fit**: is it near work, is there light, will the furniture go in? People mix them up, and a lovely kitchen ends up excusing a bad roof.

A weighted score keeps them apart. Each point gets a weight for how much it matters to you and a score from 1 to 5 for how good this home is:

score = sum of (weight × score) ÷ (sum of weights × 5)

The result is a percentage. The weights are yours: 3 for must be good, 2 for important, 1 for nice to have, 0 for skip. A point you did not check is left out rather than counted as zero, because "I forgot to look" is not the same as "bad".

The average has one weakness, and it is a big one. Strong points can cover a weak one. So read the total together with the list of low scores. The total says which home fits you best. The low scores say what you would have to live with or pay to fix.

## How to use it

1. Set the weights at home, before you have fallen for any particular house.
2. If two people are buying, agree on the weights first. It is an easier talk than arguing about a house.
3. On the viewing, start with the ceilings, corners, windows and taps, then look at the rooms.
4. Score each point on the spot, or in the car straight after.
5. Leave blanks for what you could not check, and use them as your list for a second visit.
6. Compare scores, low points and price for size side by side.

## A worked example

You care most about location (3), then condition (2), then layout (1).

- **Station flat**, $310,000, 720 sq ft: location 5, condition 2, layout 3. Score: (15 + 4 + 3) ÷ 30 = 73.3%.
- **Park house**, $335,000, 980 sq ft: location 2, condition 5, layout 4. Score: (6 + 10 + 4) ÷ 30 = 66.7%.

The flat wins, with condition as its low point. Now say you change jobs and work from home, so location drops to 1. The park house gets 80.0% and the flat 60.0%. Nothing about the homes changed. For size, the flat costs $431 per square foot and the house $342, which is a separate fact to hold against the score.

## Checked with the tools

Both rankings came from `scoreHomes()` in `src/lib/everyday/house-viewing-scorecard.ts`, the page's own code. The chart moves the weight of location from 0 to 3 and keeps the other two fixed.

<!-- fig:weights -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The station flat rises from 47% to 73% and the park house falls from 93% to 67% as location gains weight; they cross between 2 and 3." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much location matters changes the winner</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much location matters changes the winner</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Weight given to location (0 skip, 3 must be good)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Score (%)</text><path d="M58 247.3L98.7 232.2L139.3 219.1L180 207.9L220.7 198L261.3 189.3L302 181.6L342.7 174.6L383.3 168.4L424 162.8L464.7 157.6L505.3 153L546 148.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 74.7L98.7 89.8L139.3 102.9L180 114.1L220.7 124L261.3 132.7L302 140.4L342.7 147.4L383.3 153.6L424 159.2L464.7 164.4L505.3 169L546 173.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Station flat</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">Park house</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>scoreHomes() in src/lib/everyday/house-viewing-scorecard.ts for the two homes in this guide, with condition at 2 and layout at 1.</figcaption></figure>
<!-- /fig:weights -->

The lines cross between a weight of 2 and 3. If you are unsure whether location is "important" or "must be good", these two homes are close to a tie, and other things should decide: the inspection, the price, the street at night. When a small change of weight flips the order, the score has done its job by telling you it is close.

## Where it is used

- **Buying a first home**, when everything is new and there is nothing to compare with.
- **Renting**, with the monthly rent in the price box and fewer points.
- **Choosing a school, a nursery or a care home**, where the same weights and scores work on paper.
- **Helping parents or friends buy**, so that their priorities decide and not yours.

## Common mistakes

- **Making everything "must be good".** If all weights are equal, the score says nothing about you. Pick two or three.
- **Visiting once, in good weather, at noon.** Go back at rush hour or in the evening, and after rain if you can.
- **Scoring the furniture.** Look at walls, floors and light. The sofa leaves with the seller.
- **Letting the score replace an inspection.** A trained person finds what a 20-minute visit cannot.

## Questions people ask

**How many homes should I see?** There is no correct number. Once new homes stop changing your weights, you know what you want.

**What should I ask the agent?** Why they are selling, how long it has been listed, what is included, the age of the roof and heating, and any past leaks.

**Is price per square foot a fair test?** Only between similar homes in one area. Small homes often cost more for each foot, because a kitchen and bathroom cost the same in any size.
