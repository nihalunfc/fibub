---
title: "How much heat is in a ton of wood pellets, and why a stove burns so many"
seoTitle: "How much heat is in a ton of wood pellets"
summary: "How heating degree days, house leakiness, stove efficiency and bag size turn into the number of bags a pellet stove burns in a winter."
tools: [pellet-stove-calculator, firewood-calculator, heating-btu-calculator, heat-pump-cost]
updated: 2026-12-08
sources:
  - "Season heat uses the standard degree-day method: heat for the winter = (peak load ÷ design temperature difference) × degree days × 24. The 15 to 35 BTU/h per sq ft range is a rule of thumb, not a load calculation."
  - "Pellet heat content (8,000 BTU per lb), fuel heat contents (100,000 BTU per therm, 138,500 per gallon of heating oil, 3,412 per kWh) and efficiencies are round figures NOT re-opened on 2026-12-08: check the official source (for example the US Energy Information Administration). Prices in the tool are examples."
---

People who ask how many bags a pellet stove will burn are usually surprised by the answer: a winter can mean 150 to 400 bags. This guide shows where that number comes from, so you can judge a quote or plan a storage space. For the full calculation use the [[pellet-stove-calculator]]; if you are weighing wood by the cord see the [[firewood-calculator]], and the [[heating-btu-calculator]] and [[heat-pump-cost]] tools put other options on the same footing.

## What it is

Heat is measured in BTU (or kWh). Your house needs a certain amount over a winter, which depends on two things: how hard it is to heat and how cold the winter is.

**How hard it is to heat** is the heat loss at the coldest design day, in BTU per hour. A rough rule is 15 BTU per hour per square foot for a tight new home, 25 for an average one and 35 or more for a draughty one. Divide by the temperature difference on that day (say 65 °F inside minus 5 °F outside, 60 °F) and you get the heat lost per degree of difference.

**How cold the winter is** is counted in **heating degree days**: add up, day by day, how many degrees the average outside temperature sits below 65 °F. A mild coast has 3,000; a cold inland winter 7,000 or more.

Season heat = (area × BTU per sq ft ÷ design difference) × degree days × 24 hours.

Pellets then supply that heat. A pound carries about 8,000 BTU, a 40 lb bag 320,000, and a stove turns about 75% of it into room heat: 240,000 BTU per bag.

## How to use it

1. Type your floor area and pick a heat-loss rule that fits the house.
2. Type the temperature difference on the coldest day and your yearly degree days (from the weather service).
3. Set the share of your heating the stove will supply. A living-room stove often covers 50 to 70%.
4. Check the stove efficiency from its label, the heat per pound, the bag weight and the price.
5. Read the bags, tons and cost. Compare with gas, oil, propane and electric by typing your own prices.
6. If you already heat with something else, choose "The fuel I use now" and type last winter's amount instead.

## A worked example

A 2,000 sq ft home at 30 BTU/h per sq ft, a 65 °F design difference and 6,000 degree days needs 2,000 × 30 ÷ 65 × 6,000 × 24 = 133 million BTU a winter. The stove covers half: 66.5 million BTU. At 80% efficiency a 40 lb bag gives 256,000 BTU, so you need about 260 bags, or 5.2 tons. At 70% efficiency it is about 297 bags, which shows why a good stove matters: ten points of efficiency is about 37 bags, nearly four weeks of burning at 1.4 bags a day.

Stored, 260 bags of 40 lb is just over five one-ton pallets, which need dry, covered space.

## Checked with the tools

All of these numbers came from `seasonHeat()` and `pellets()` in `src/lib/everyday/pellet-stove-calculator.ts`, the same functions the tool page runs. The chart varies the winter's cold for three kinds of house.

<!-- fig:bags -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Bags rise in a straight line with degree days. At 5,000 degree days a tight house needs 105 bags, an average one 175 and a draughty one 245." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Bags a winter for 1,200 sq ft, stove covering 70%</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Bags a winter for 1,200 sq ft, stove covering 70%</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="214.9" y2="214.9" style="stroke:var(--line)"/><text x="52" y="218.9" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="73.6" y2="73.6" style="stroke:var(--line)"/><text x="52" y="77.6" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">5e+3</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">6e+3</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">7e+3</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">8e+3</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Heating degree days a year (°F-days)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">40 lb bags a winter</text><path d="M58 242.2L139.3 232.3L220.7 222.4L302 212.5L383.3 202.6L464.7 192.7L546 182.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 229L139.3 212.5L220.7 196L302 179.6L383.3 163.1L464.7 146.6L546 130.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 215.8L139.3 192.7L220.7 169.7L302 146.6L383.3 123.5L464.7 100.4L546 77.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Tight (15)</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Average (25)</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="284.4" y="40" style="fill:var(--muted)">Draughty (35)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Bags from seasonHeat() and pellets() in src/lib/everyday/pellet-stove-calculator.ts: 1,200 sq ft, 60 °F coldest-day difference, the stove supplying 70% of the heat, 40 lb bags at 8,000 BTU per lb and 75% efficiency. The number in brackets is BTU per hour per sq ft on the coldest day.</figcaption></figure>
<!-- /fig:bags -->

At 5,000 degree days a 1,200 sq ft home with the stove supplying 70% needs 105 bags if tight, 175 if average and 245 if draughty. The lines are straight: twice the cold means twice the pellets. The gap between the lines is bigger than the gap that a better stove makes, so sealing air leaks usually beats shopping for a more efficient stove.

## Where it is used

- **Before buying a stove**, to see the bags and the yearly cost.
- **Ordering pellets** in autumn by the ton.
- **Landlords and cabins** that need a rough winter budget.
- **Comparing with other fuels**, using the same heat for each.

## Common mistakes

- **Using the whole-house figure for one stove.** A stove usually heats part of the house, so set the share.
- **Forgetting efficiency.** The pellet's heat is not the heat you get.
- **Buying all the pellets at once without dry storage.** Damp pellets crumble.
- **Using the wrong degree days.** Use your own area's figures, not a national average.

## Questions people ask

**Why is a bag of pellets not like a bag of coal?** Pellets are lighter and carry less heat per pound, so you handle more weight.

**Do hardwood and softwood pellets differ?** A little; check the bag. Ash content and heat per pound are on better brands.

**Is a pellet stove cheaper than oil?** In the worked numbers in the tool it can be; prices change, so type your own.
