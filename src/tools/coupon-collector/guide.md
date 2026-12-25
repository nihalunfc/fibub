---
name: Coupon collector
num: 4258
shelf: science
code: T1958
section: statistics
title: "Coupon collector calculator: how many packs to complete a sticker album"
summary: "How many packs do you need to finish a sticker album or card set? Exact average, spread and odds for any budget, rare items, swapping with friends, and a simulation of thousands of albums."
status: live
ads: false
order: 4258
icon: sliders
works: offline
updated: 2026-12-08
related: [distribution-explorer, combinatorics-calculator, central-limit, probability-paradoxes, random-variable]
sources:
  - "Expected value n H_n and the limit law: Erdos, P. and Renyi, A. (1961), On a classical problem of probability theory, Magyar Tud. Akad. Mat. Kutato Int. Kozl. 6, 215-220."
  - "Several copies of each item (the double dixie cup problem): Newman, D. J. and Shepp, L. (1960), The double dixie cup problem, American Mathematical Monthly 67, 58-61. The Poissonised integral used here is described in Flajolet, P., Gardy, D. and Thimonier, L. (1992), Birthday paradox, coupon collectors, caching algorithms and self-organizing search, Discrete Applied Mathematics 39, 207-229."
  - "Checked in tests/eqviz2/coupon-collector.mjs: n H_n = 14.7 for a die and 2364.646 for 365 kinds, variance 38.99, P(done in 6 rolls) = 6!/6^6, two kinds 0.3/0.7 by inclusion-exclusion, 24.1339 rolls for each die face twice, hypergeometric packs against simulation, and the last r kinds costing n H_r. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set album" }
  - { icon: chart, label: "See packs" }
  - { icon: curve, label: "Check odds" }
  - { icon: check, label: "Set budget" }
---
## What it does

The **coupon collector problem** asks: if every pack gives you a random item out of n different ones, how many packs until you have every item at least once? For equally likely items the average is **n × H<sub>n</sub>**, where H<sub>n</sub> = 1 + 1/2 + … + 1/n. A die needs 14.7 rolls to show all six faces; a 100-item set bought one at a time needs 518.7 packs. The reason it takes so long is the end: with 99 of 100 items in hand, each new pack has only a 1 in 100 chance of being the missing one.

This tool works out the whole picture, not just the average. It gives the exact chance of finishing within any number of packs (packs of several different stickers are handled exactly), the spread, the median, and how many packs make you 90%, 99% or 99.9% sure. You can type uneven rarities, let friends swap, and simulate thousands of albums. Two examples are marked **broken**: one very rare item that dominates the wait, and the average itself, which is a poor guide because the distribution has a long right tail. For the maths of counting outcomes see [[combinatorics-calculator]], for shapes of distributions [[distribution-explorer]], and for the same averages-versus-spread story with sums see [[central-limit]].

## How to use it

1. Pick an example or type the number of items and stickers per pack.
2. Read the headline: the average, the median and the packs for 99% certainty. Tap a bar in the histogram to read its share.
3. Type a price and a budget to see the chance that the budget is enough, and the budget for 90% or 99% certainty.
4. Switch "Chances" to typed rarities, for example `99*1, 1*0.5`, to see how a rare item changes everything.
5. Raise "Friends who swap" to see how much each person saves if everyone trades their doubles.

## What each setting does

- **Different items in the set**: n, up to 1,000.
- **Stickers per pack**: how many come in one pack. Ticking "all different" means a pack never repeats a sticker (as in most real packs); unticked, every sticker is an independent draw.
- **Friends who swap**: with m friends who trade perfectly, the group needs m copies of every item between them. m = 2 is the "double dixie cup" problem.
- **Typed rarities**: one number per item, bigger meaning more common. `99*1` means 99 items of weight 1.
- **Albums to simulate**: more albums make the histogram smoother. The orange curve is the exact answer when one exists.

## Worked example

A 100-sticker album with 5 different stickers per pack, price 1 per pack. The exact average is 102.05 packs (about 510 stickers), the median is 98 packs, you are 90% sure by 134 packs and 99% sure by 180. A budget of 150 packs finishes 95.5% of albums. With no swapping at all, the last 10 stickers of a 100-sticker set bought one at a time take 292.9 of the 518.7 draws: 56% of all the packs for 10% of the album.

## FAQs

**Why is the average not enough?** The distribution has a long right tail. For 100 items bought singly the average is 518.7 packs but stopping there finishes only 57.6% of the time, and the 99th percentile is 916.

**Is swapping really that good?** Perfect swapping is an upper bound. Two friends need 24.13 rolls between them for each face twice, so 12.07 each instead of 14.7. Real swaps cost time and doubles that nobody wants.

**Can I trust the exact numbers for packs of several stickers?** Yes when stickers within a pack are different and equally likely: the tool follows the number of items you hold, pack by pack. For typed rarities and friends the mean and spread are exact for single draws and the packs come from simulation.

**Does it know the real album sizes?** No. Type the size of your album; check the publisher's checklist, because some stickers are printed less often than others (use typed rarities for that).
