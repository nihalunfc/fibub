---
title: "What a 3D print really costs: filament, power, wear and failed prints"
seoTitle: "What a 3D print really costs to make and sell"
summary: "Where the money goes in a 3D print: filament by the gram, electricity, wear and failed prints, and how to turn the cost into a selling price."
tools: [3d-print-cost, electricity-cost, power-calculator, unit-converter]
updated: 2026-12-08
sources:
  - "Plain arithmetic: filament = grams ÷ spool grams × spool price; electricity = watts ÷ 1000 × hours × price per kWh; wear = hours × wear per hour; failures spread the cost over good prints (cost ÷ (1 - failure rate)). Defaults are fibub examples, no outside rates."
---

Most people price a 3D print by the weight of the filament, and so lose money without noticing. A print also uses electricity, wears the printer and, now and then, ends up in the bin. This guide shows where the money goes and how to price a print for sale. To check your printer's electricity use, try [[electricity-cost]] and [[power-calculator]]; for converting grams, ounces and spool sizes, [[unit-converter]] helps.

## What it is

The cost of a print has five parts.

1. **Filament**: grams used (plus a few percent for supports, purge and skirt) ÷ spool grams × spool price.
2. **Electricity**: average watts ÷ 1000 × hours × price per kWh. A hobby printer averages about 100 to 150 W because the heaters cycle.
3. **Wear**: hours × a wear rate. A good starting rate is the printer's price divided by its life in hours, plus nozzles and belts.
4. **Failures**: if 5% of prints fail, each good print must pay for 1 ÷ 0.95 of the base cost.
5. **Markup**: the percentage you add to cover your time, packing, platform fees and profit.

## How to use it

1. Get grams and hours from your slicer.
2. Enter the spool price and weight.
3. Measure or estimate the printer's average watts; a plug-in power meter is best.
4. Choose a wear rate and your real failure rate from the last 20 prints or so.
5. Set a markup and read the selling price, per print and per batch.

## A worked example

A phone stand uses 85 g, plus 5% for supports and purge: 89.25 g. On a 20 spool of 1,000 g that is 1.785. It prints in 5 hours at 120 W average: 0.6 kWh at 0.15 per kWh is 0.09. Wear at 0.10 an hour is 0.50. Together they come to 2.375. With a 5% failure rate: 2.375 ÷ 0.95 = 2.50 per good print. With a 50% markup the selling price is 3.75, a profit of 1.25. A batch of 4 costs 10.00 and sells for 15.00.

## Checked with the tools

These figures come straight from `cost()` in `src/lib/everyday/3d-print-cost.ts`, the function the page uses. It returned 1.785, 0.09, 0.5, 0.125 for failures, 2.5, 3.75 and a 10 and 15 batch. The chart varies only the failure rate from 0 to 30% for the 5 hour print and for a 10 hour print with the same filament. At 5% the cost is 2.50 and at 30% it is 3.39, 43% more than with no failures, since the rate divides the cost rather than adding to it.

<!-- fig:failures -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 5 hour, 85 g print costs 2.375 with no failures, 2.5 at 5% and 3.393 at 30%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cost per print as failures rise</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cost per print as failures rise</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0%</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">5%</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">10%</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">15%</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">20%</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">25%</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">30%</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Failed prints (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost per print</text><path d="M58 156.1L139.3 151L220.7 145.4L302 139.1L383.3 132.1L464.7 124.1L546 114.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 132.2L139.3 125.9L220.7 118.9L302 111.1L383.3 102.3L464.7 92.3L546 80.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">5 hour print</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">10 hour print (same 85 g)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From cost() in the 3D print cost calculator, with the worked example's prices (20 per kg, 0.15 per kWh, 120 W, 0.10 wear an hour). The cost is divided by (1 - failure rate), so it curves upward: 30% failures add 43%, not 30%.</figcaption></figure>
<!-- /fig:failures -->

## Where it is used

- **Selling prints** on a marketplace or at a craft fair.
- **Making parts for a small business** and quoting a customer.
- **Deciding whether to print or buy** a part.
- **Comparing filaments**, such as a cheap PLA against a pricey nylon.

## Common mistakes

- **Counting only filament.** Power and wear are small per print, but they add up on long prints.
- **Ignoring failures.** One failed 12 hour print can erase the profit of several good ones.
- **Using the printer's peak watts.** Heating is only part of the time: use an average.
- **Forgetting supports and purge.** Slicers show part weight, which can miss multi-colour waste.
- **Not paying yourself.** Design, post-processing and packing take time: add it through the markup.

## Questions people ask

**How much does it cost to run a 3D printer for an hour?** At 120 W and 0.15 per kWh, about 0.018, much less than the filament.

**What markup is normal?** It depends on the market: 50% to 200% is common for handmade goods. Check your own costs and the competition.

**Does print speed change the cost?** Faster prints save power and wear, but may fail more often.
