---
title: "Why a fish tank holds less water than its label says, and why it matters"
seoTitle: "Why a fish tank holds less water than its label says"
summary: "Glass, the gap under the rim, gravel and rocks all take water away. How much, why heaters, filters and doses need the real figure, and what a tank weighs."
tools: [aquarium-calculator, electricity-cost, pool-calculator]
updated: 2026-12-06
sources:
  - "Tank volume: standard geometry (rectangle L x W x H; cylinder pi x r2 x H; bow-front approximated as rectangle plus a parabolic bulge of 2/3 x length x extra depth). 1 US gallon = 3.785 litres; water weighs 1 kg per litre."
  - "No official body publishes aquarium sizing rules, so the rest are hobby rules of thumb chosen by fibub, checked 2026-12-05 and NOT confirmed against a published source: 60% of the substrate's bulk displaces water, substrate about 1.6 kg per litre, heater 1 W per litre per 10 C lift (about 3 to 5 W per US gallon is the common hobby advice), filter 3 to 6 turnovers an hour, 20 to 30% weekly water changes, and 1 inch of fish per gallon (with lower stocking for larger or messier fish). The inch-per-gallon rule is widely criticised; use it only as a ceiling and research each species. Follow the product label for heaters, filters and water conditioner."
---

A tank sold as "40 gallons" almost never holds 40 gallons of water once it is set up. The number on the box is a size class, often worked out from the outside of the glass, and the water you actually keep fish in is cut down by the glass, the gap below the rim, the gravel and the rocks. This article explains where the water goes, how big the gap usually is, and why every dose and piece of equipment should be sized on the real figure. To see what the heater will cost to run, use [[electricity-cost]]; for a garden pond or pool, the [[pool-calculator]] works the same volume and dosing maths at a bigger scale.

## What it is

The volume of a box is length × width × height. Measure in centimetres and divide by 1,000 to get litres; one US gallon is 3.785 litres. From that full-to-the-rim figure, four things are taken away:

- **The glass.** Walls are 5 to 12 mm thick, so the inside is smaller than the outside. Always measure inside.
- **The gap under the rim.** Nobody fills to the brim; an inch or so of air is normal. The calculator removes that height.
- **Substrate.** Gravel or sand has water in the spaces between grains, so it does not push out its whole bulk. The calculator counts **60%** of the substrate's bulk as water lost, a hobby rule of thumb, not a published figure.
- **Rocks, wood and decor.** You give these as a percent of the water. 5 to 10% is typical for a planted or rocky tank.

For a **cylinder** the area of the base is π × (diameter ÷ 2)², and for a **bow-front** the calculator adds a curved bulge of about two thirds of the length × the extra depth at the middle, an approximation.

The real figure then drives the rest. The heater rule is **1 watt per litre for each 10 °C** you raise the water above the room. Filter flow is the real volume × the **turnovers per hour** you want. A water change is a share of the real volume. Water weighs **1 kg per litre**, and wet substrate about **1.6 kg per litre** of bulk.

## How to use it

1. Choose **US** or **Metric** units and the **Shape**.
2. Measure the inside of the tank and type the length, width (or diameter) and height, plus the bulge for a bow-front.
3. Type the **Water level below the rim**, the **Substrate depth** and the **Rocks and decor** percent.
4. Under **Equipment and care**, type the room temperature, the tank temperature you want, the filter **turnovers per hour** and the **Water change** percent.
5. Pick the **Kind of fish** and read the stocking line as an upper limit. **Copy result** saves the summary.

## A worked example

A tank sold as a **40-gallon breeder** measures **36 × 18 × 16 inches** inside.

- To the rim: 91.44 × 45.72 × 40.64 cm = **169.9 L**, or 44.9 US gallons.
- Filled **1 inch** below the rim: **159.3 L**.
- **2 inches** of gravel is 21.2 L of bulk, and 60% of it, **12.7 L**, is water lost.
- **8%** for rocks and wood takes another **12.7 L**.
- Real water: 159.3 − 12.7 − 12.7 = **133.8 L = 35.3 US gallons**, about 88% of the label.
- Weight of water and gravel: about **370 lb** (168 kg), before the glass and stand.
- Heater: a 70 °F room to 77 °F is a 3.9 °C lift; 133.8 × 0.1 × 3.9 = **52 W**, so a **75 W** heater.
- Filter at **4 turnovers an hour**: at least **535 L/h** (141 gal/h).
- A **25%** water change: **33.4 L** (8.8 gal).
- Stocking at the average-community rate of 1 inch per 2 gallons: about **18 inches** of adult fish in total, as a ceiling.

## Checked with the tools

Every figure above came from the calculator's own maths (`footprint`, `aquarium` and `heaterWatts` in `src/lib/everyday/aquarium-calculator.ts`), run in Node by `scripts/blog-figures/aquarium-calculator-guide.mjs`. The chart uses the same functions to show what share of the rim volume is left as real water as the gravel gets deeper, for a 36 × 18 inch footprint at three heights. Shallow tanks lose a bigger share, because the same gravel layer is a bigger slice of a short tank.

While checking, we found that the **Kind of fish** choices did not match their labels: "1 in per gallon" worked out 0.67 inches per gallon, and the other two were a third too low as well. They now use 1, 0.5 and 0.2 inches per gallon, as labelled.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="With 2 inches of gravel, 8% decor and a 1 inch gap, a 36 x 18 inch tank keeps 74.3% of its rim volume at 12 inches tall, 78.8% at 16 and 81.9% at 21." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Real water as a share of the rim volume</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Real water as a share of the rim volume</text><line x1="58" x2="546" y1="201.7" y2="201.7" style="stroke:var(--line)"/><text x="52" y="205.7" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="141" y2="141" style="stroke:var(--line)"/><text x="52" y="145" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Gravel depth (inches)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Real water (% of rim volume)</text><path d="M58 114.9L88.5 122.2L119 130.1L149.5 137.4L180 145.2L210.5 152.5L241 160.4L271.5 167.7L302 175.6L332.5 182.9L363 190.7L393.5 198L424 205.9L454.5 213.2L485 221.1L515.5 228.4L546 236.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 102.8L88.5 108.8L119 114.3L149.5 120.4L180 125.8L210.5 131.3L241 137.4L271.5 142.8L302 148.3L332.5 154.3L363 159.8L393.5 165.9L424 171.3L454.5 176.8L485 182.9L515.5 188.3L546 193.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 94.9L88.5 99.1L119 103.4L149.5 107.6L180 111.9L210.5 116.7L241 121L271.5 125.2L302 129.5L332.5 133.7L363 138L393.5 142.2L424 147.1L454.5 151.3L485 155.6L515.5 159.8L546 164.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">12 in tall</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">16 in tall</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="270" y="40" style="fill:var(--muted)">21 in tall</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Real water left in a 36 x 18 inch tank, as a percent of its full-to-the-rim volume, for gravel from 0 to 4 inches deep, a 1 inch gap and 8% decor, at three heights. Worked out with the calculator's own functions and its 60% displacement rule of thumb.</figcaption></figure>
<!-- /fig:share -->

## Where it is used

- **Dosing medicines and conditioner**: labels give a dose per gallon or litre. Dosing for the box size overdoses by 10 to 20%.
- **Choosing a stand and a place**: a large tank can weigh more than a fridge full of food; floors and furniture must carry it.
- **Planning water changes**: knowing a change is 33 L tells you how many buckets to fill and match for temperature.

## Common mistakes

- **Measuring the outside.** Thick glass can take several litres off a big tank.
- **Using the box size for medicine.** Dose by the real water, and follow the product label.
- **Buying a heater that only just covers the lift.** In a cold room it runs all the time. Round up, or split the watts between two heaters.
- **Treating the stocking number as a target.** Inches of fish ignore body shape, waste and behaviour. Research each species.

## Questions people ask

**How much does the gravel really take?** About 60% of its bulk by our rule of thumb. Two inches across a 36 × 18 inch tank is close to 13 litres.

**Why does my tank seem to hold more after a deep clean?** Removing rocks or thinning gravel gives back water, so recheck doses after a rescape.
