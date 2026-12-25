---
title: "How much wax does a candle jar hold? Density, fill and fragrance load explained"
seoTitle: "How much wax fits a candle jar: density and fragrance"
summary: "Why a jar's wax weight is not its volume, how density and fragrance load change the grams you weigh out, and how to find a wick starting point."
tools: [candle-making-calculator, epoxy-resin-calculator, soap-lye-calculator, unit-converter]
updated: 2026-12-08
sources:
  - "Wax weight = container volume x fill % x blend density, split into wax and fragrance so that fragrance = load % of the wax weight. Standard arithmetic; 1 US fl oz = 29.5735 ml; 1 oz = 28.3495 g."
  - "Densities (soy 0.86, paraffin 0.90, beeswax 0.96, coconut-apricot 0.88 g per ml) and the 6 to 10% fragrance range are typical supplier figures, NOT re-opened on 2026-12-08: check your wax maker's data sheet and your fragrance's maximum load (check the official source). All are editable."
---

New candle makers often buy a bag of wax, pour one jar and find they have either far too much left or not enough for the second jar. The reason is that a jar's size is a volume, but wax is bought by weight. This guide explains the link between the two, how fragrance changes the sum, and what to think about when choosing a wick. For other crafts that mix by weight, see the [[epoxy-resin-calculator]] and the [[soap-lye-calculator]]; for ounces and grams use the [[unit-converter]].

## What it is

**Weight = volume x density.** Density is how many grams one millilitre of the set wax weighs. For soy wax it is around 0.86 g per ml, so a 250 ml jar filled to the brim holds about 215 g. Paraffin is a little heavier, and beeswax heavier still, so the same jar takes more grams of them.

**Fill level.** You do not fill a jar to the top: a gap of a centimetre or so keeps wax from reaching the rim. If you fill to 90%, a 250 ml jar takes 225 ml of wax.

**Fragrance load.** Fragrance oil is added as a percentage of the **wax** weight, usually in the range of about 6 to 10% for scented candles, with a safe maximum set by the fragrance and wax makers. At 8%, 100 g of wax takes 8 g of fragrance oil. Because the oil also fills space in the jar, the weight of wax is a little less than the jar would hold of wax alone: with a blend weight B and load f, wax = B / (1 + f) and fragrance = B - wax.

**Extra for the pot.** Some wax stays on the sides of the pouring pot. An allowance of 10% on the total stops you running short for the last jar.

## How to use it

1. Enter the container size as a volume, or choose round and type the inside width and the fill height.
2. Set the fill level and the number of candles.
3. Pick your wax, which sets the density; change the density if your data sheet differs.
4. Set the fragrance load and the extra for the pouring pot.
5. Weigh out the wax and fragrance oil shown. The tool also shows the width of a round jar for the wick chart and an optional cost.

## A worked example

Six jars of 250 ml, filled to 90%, hold 225 ml each. At a density of 0.86 g per ml, the blend in each jar weighs 225 x 0.86 = 193.5 g. With an 8% fragrance load, the wax is 193.5 / 1.08 = 179.2 g and the fragrance oil is 14.3 g. For six candles with 10% extra you weigh out 1,182.5 g of wax and 94.6 g of fragrance oil, about 1,277 g in total.

## Checked with the tools

The chart is made by a script that calls `candle()` from `src/lib/everyday/candle-making-calculator.ts`, the same function the tool uses. It shows how the grams of wax in one 250 ml jar (90% full) fall as the fragrance load rises from 0 to 12%, for three waxes. The lines fall slowly because fragrance takes a share of the same space, and they sit in the order of the densities. The tool's tests check the worked example above, that wax plus fragrance equals the blend, and that a zero volume gives no answer.

<!-- fig:load -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With a 250 ml jar 90 % full, soy wax per candle goes from 193.5 g at no fragrance to 172.8 g at 12 %; paraffin from 202.5 to 180.8 g; beeswax from 216 to 192.9 g." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Grams of wax in a 250 ml jar by fragrance load</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Grams of wax in a 250 ml jar by fragrance load</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">160</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">180</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="78.9" y2="78.9" style="stroke:var(--line)"/><text x="52" y="82.9" text-anchor="end" style="fill:var(--muted)">220</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0 %</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2 %</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4 %</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6 %</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8 %</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10 %</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12 %</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Fragrance load (% of wax weight)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Wax per candle (g)</text><path d="M58 90.4L98.7 96.5L139.3 102.5L180 108.6L220.7 114.4L261.3 120.1L302 125.6L342.7 131.1L383.3 136.6L424 141.8L464.7 147L505.3 152.2L546 157.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 129.4L98.7 135.1L139.3 140.9L180 146.4L220.7 151.9L261.3 157.1L302 162.5L342.7 167.4L383.3 172.6L424 177.5L464.7 182.5L505.3 187.4L546 192" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 155.3L98.7 160.8L139.3 166.3L180 171.5L220.7 176.7L261.3 181.9L302 187.1L342.7 192L383.3 196.6L424 201.5L464.7 206.1L505.3 210.7L546 215.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Beeswax 0.96</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="186.4" y="40" style="fill:var(--muted)">Paraffin 0.90</text><line x1="290" x2="302" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="306" y="40" style="fill:var(--muted)">Soy 0.86</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Grams of wax in one 250 ml jar filled 90 % full as the fragrance load rises, from candle() in the candle tool, for three waxes at their example densities. The fragrance takes space from the wax, so the wax weight falls a little with each extra percent; heavier waxes sit higher.</figcaption></figure>
<!-- /fig:load -->

## Where it is used

- **Hobby batches:** pouring a set of gift jars from one melt.
- **Small shops:** working out the wax and fragrance oil to order and the material cost per candle.
- **Workshops:** teaching groups how much wax each container needs.
- **Refills and repairs:** topping up a jar with a known volume of wax.

## Common mistakes

- **Using the container's printed size as the wax weight.** Millilitres are not grams; multiply by the density.
- **Adding fragrance to the total instead of the wax.** The load is a percentage of the wax weight.
- **Exceeding the fragrance maximum.** More scent does not mean a better throw and can cause sweating or a poor burn. Check your supplier's limit.
- **Picking a wick by guess.** The wick maker's chart for your wax and jar width is the starting point, and then you burn-test one candle.
- **Leaving no allowance for the pot.** Add some extra, or pour the smallest jar last.

## Questions people ask

**Do I weigh wax or measure it by volume?** Weigh it, because flakes and pellets trap air and a cup of them is not a cup of wax.

**Why does the wax weight change when I change the fragrance?** Because the jar holds a fixed volume of blend, so more fragrance leaves less room for wax.

**Is a candle safe to leave burning?** No. Burn on a heat-safe surface, away from anything flammable, and never leave one alone.
