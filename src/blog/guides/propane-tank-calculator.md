---
title: "Why a 20 lb propane tank is not 20 lb: tare weight, BTU and hours of burn"
seoTitle: "Propane tank tare weight, BTU and hours of burn"
summary: "Why a 20 lb propane tank is not 20 pounds on the scale, how BTU ratings turn fuel into hours, and how to judge what is left by gauge or by weight."
tools: [propane-tank-calculator, heating-btu-calculator, generator-size-calculator, electricity-cost]
updated: 2026-12-08
sources:
  - "Propane is about 4.24 lb per US gallon and about 91,500 BTU per gallon, so about 21,580 BTU per lb. Common published figures, NOT re-opened against an official page on 2026-12-08: check the official source (your supplier or the US Department of Energy's Alternative Fuels Data Center)."
  - "Typical empty weights (20 lb tank about 17 lb) vary by maker: use the TW stamped on your tank's collar. Not re-opened 2026-12-08."
  - "Hours left = BTU left divided by the appliance's BTU per hour rating: fibub's own arithmetic, shortest case at full burn."
---

Running out of gas halfway through a barbecue is avoidable, but only if you know how much is left and how fast your appliance burns it. This guide explains the numbers behind the answer you get from the [[propane-tank-calculator]]. If you are choosing a heater first, size it with the [[heating-btu-calculator]]; if the tank will feed a generator, check the load with the [[generator-size-calculator]].

## What it is

Propane is stored as a liquid under pressure. Two facts convert between what you can measure and what the burner uses:

- **Weight to volume**: liquid propane weighs about 4.24 lb per US gallon (0.508 kg per litre).
- **Energy**: a gallon holds about 91,500 BTU, so one pound is about 21,580 BTU.

An appliance's label gives its rate in BTU per hour. So:

hours = pounds left x 21,580 / BTU per hour

A tank sold as "20 lb" holds 20 lb of propane, not 20 lb in total. The steel is extra: a 20 lb tank usually weighs about 17 lb empty, and the number stamped TW (tare weight) on its collar is the true figure. Suppliers fill to about 80% of the volume to leave room for the liquid to expand, which is why a "full" 20 lb tank is about 4.7 gallons.

## How to use it

1. Decide how you will read the tank. A gauge shows percent full. A bathroom scale shows total weight.
2. With a scale, subtract the TW from the weight on the scale. The rest is propane.
3. Find your appliance's rating on its label or manual (a typical grill is 30,000 to 40,000 BTU/h).
4. Divide the energy left by that rating for hours at full burn.
5. Add a safety margin: refill when about a fifth is left, not at the last flame.

## A worked example

A 30 lb tank (TW 25 lb) is on the scale at 38 lb. The propane left is 38 - 25 = 13 lb. That is 13 / 4.24 = 3.07 gallons, 5.9 kg or 11.6 litres, and 13 x 21,580 = about 280,500 BTU. On a 40,000 BTU/h patio heater at full burn, 280,500 / 40,000 = 7.0 hours. On the low setting of the same heater, using a quarter of the gas, it would last roughly four times longer.

## Checked with the tools

The chart below is drawn from the same function the tool uses. It shows that hours depend on the burner rating and on how full the tank is: a 20 lb tank gives 14.4 hours on a 30,000 BTU/h barbecue when full, half that when half full.

<!-- fig:hours -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Hours fall as the burner gets hungrier. A 30,000 BTU/h barbecue empties a full 20 lb tank in 14.4 hours, half a tank in 7.2 and a quarter in 3.6." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Hours of burning from a 20 lb tank</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Hours of burning from a 20 lb tank</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">80</text><line x1="102.4" x2="102.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="102.4" y="289" text-anchor="middle" style="fill:var(--muted)">10k</text><line x1="191.1" x2="191.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="191.1" y="289" text-anchor="middle" style="fill:var(--muted)">20k</text><line x1="279.8" x2="279.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="279.8" y="289" text-anchor="middle" style="fill:var(--muted)">30k</text><line x1="368.5" x2="368.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="368.5" y="289" text-anchor="middle" style="fill:var(--muted)">40k</text><line x1="457.3" x2="457.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="457.3" y="289" text-anchor="middle" style="fill:var(--muted)">50k</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">60k</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Appliance rating (BTU per hour)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours at full burn</text><path d="M58 59.1L102.4 165.5L146.7 201L191.1 218.8L235.5 229.4L279.8 236.5L324.2 241.6L368.5 245.4L412.9 248.3L457.3 250.7L501.6 252.6L546 254.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 165.5L102.4 218.8L146.7 236.5L191.1 245.4L235.5 250.7L279.8 254.3L324.2 256.8L368.5 258.7L412.9 260.2L457.3 261.3L501.6 262.3L546 263.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 218.8L102.4 245.4L146.7 254.3L191.1 258.7L235.5 261.3L279.8 263.1L324.2 264.4L368.5 265.3L412.9 266.1L457.3 266.7L501.6 267.2L546 267.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Full (20 lb)</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="186.4" y="40" style="fill:var(--muted)">Half (10 lb)</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="298.8" y="40" style="fill:var(--muted)">Quarter (5 lb)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Hours of burning from hoursLeft() in src/lib/everyday/propane-tank-calculator.ts, using 21,580 BTU per lb of propane. Double the burner rating and the hours halve. Real burners are rarely run flat out, so these are shortest cases.</figcaption></figure>
<!-- /fig:hours -->

Doubling the rating halves the hours at every fill level, which is why a big 40,000 BTU/h heater empties a tank in a day while a 9,000 BTU/h low setting lasts days.

## Where it is used

- **Barbecues and camping stoves**: knowing if there is enough for tonight's cook.
- **Patio and outdoor heaters**: a heater at full burn can finish a 20 lb tank in under 11 hours.
- **Backup generators and home heating**: the same maths with bigger tanks and larger BTU figures.
- **Caravans and cabins**: planning refills between trips.

## Common mistakes

- **Using total weight as fuel.** Always subtract the TW.
- **Trusting a stuck gauge.** Weigh the tank to check it.
- **Using the highest rating for everything.** Burners on low use far less; the hours shown are the shortest case.
- **Forgetting temperature.** In the cold a tank delivers less vapour, so a heater may sputter before the tank is empty.
- **Overfilling.** Never fill beyond the supplier's limit.

## Questions people ask

**Why does my tank say 20 lb but feel heavier?** The steel adds about 17 lb.

**Can I measure with hot water on the side?** Some people pour warm water down the side: the metal feels cool where the liquid is. It is a rough check; weighing is more exact.

**Is propane in kg or litres sold the same way?** Gallons and litres measure volume; kg and lb measure weight. The page converts between them. Always check the official source and your supplier's rules.
