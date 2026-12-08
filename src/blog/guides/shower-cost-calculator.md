---
title: "What makes a hot shower expensive, and what actually cuts the cost"
seoTitle: "What makes a hot shower expensive"
summary: "Why heating the water costs more than the water itself, how flow, minutes, cold mains and the heater type change the bill, and which savings are worth it."
tools: [shower-cost-calculator, water-heater-size-calculator, water-usage-calculator, laundry-cost-calculator]
updated: 2026-12-08
sources:
  - "Specific heat of water 4.186 kJ per kg per kelvin (standard physics value): energy = litres x 4.186 x temperature rise / 3600 kWh."
  - "WaterSense labelled showerheads use at most 2.0 US gallons (7.6 litres) a minute, 20% below the US federal standard: EPA WaterSense showerheads tech sheet, checked 2026-12-08. Check the official source where you live."
  - "Flows, shower lengths, temperatures, heater efficiencies and prices in the examples are round estimates by fibub, not re-opened on 2026-12-08. Use your own bills."
---

Most people guess a shower costs a few cents of water. The water is the small part. The big part is the energy to warm it, and that depends on four things you can measure at home. This guide walks through where the money goes and which changes are worth making. Put your own numbers into the [[shower-cost-calculator]]; to check the hot water tank keeps up, see the [[water-heater-size-calculator]], for the whole home's water use the [[water-usage-calculator]], and for the other big hot-water job, the [[laundry-cost-calculator]].

## What it is

A shower's cost has two parts.

**Water**: litres used × the price per litre. Litres are simply the flow rate times the minutes. Most water bills also charge sewer by the same volume, so add both rates together.

**Heat**: warming one litre of water by one degree Celsius takes 4.186 kJ. So the heat in a shower is

- heat (kWh) = litres × 4.186 × (shower temperature − cold mains temperature) ÷ 3,600

The heater then needs more fuel than that, or less. A gas heater turns about 80% of its gas into hot water, so it burns about 1.25 kWh of gas for each kWh of heat. An electric tank is close to 90 to 100%. A heat pump water heater moves heat from the air and gives about 3 kWh of heat for each kWh of electricity, so it uses about a third.

Two of these numbers change with the seasons. The mains water is colder in winter, which makes the temperature rise bigger, and people often take longer, hotter showers when it is cold. That is why winter energy bills show the shower more than summer ones.

## How to use it

1. Time a bucket: fill it for 10 seconds, measure it, and multiply by 6 to get litres (or gallons) a minute.
2. Note how long showers last and how many your home takes in a week.
3. Pick the heater type and check the efficiency.
4. Find your electricity or gas price per kWh (or per therm) and your water plus sewer price on your bills.
5. Read the cost per shower and per year, then the three savings lines.

## A worked example

A family of four each take a 10 minute shower every day, 28 a week, under a 7.6 L/min head. In winter the mains water is 10 °C and they like it at 41 °C. A gas water heater at 80% heats it, gas costs 0.08 a kWh and water plus sewer costs 3.50 per 1,000 litres.

- Water: 7.6 × 10 = 76 litres, costing 76 ÷ 1,000 × 3.50 = 0.27.
- Heat: 76 × 4.186 × 31 ÷ 3,600 = 2.74 kWh; ÷ 0.8 = 3.42 kWh of gas, costing 0.27.
- One shower: about 0.54. A year of 28 × 52 = 1,456 showers: 786.17.

A 6 L/min head would save 165.51 a year. Three minutes shorter would save 235.85. Both together save 351.71 and about 49,500 litres.

## Checked with the tools

These numbers came from the tool's own code, `src/lib/everyday/shower-cost-calculator.ts`, run in Node with the inputs above: `perShower()` gave 76 litres, 2.740 kWh of heat, 3.424 kWh of gas and 0.540 a shower; `calc()` gave 786.17 a year, savings of 165.51 (low-flow), 235.85 (shorter) and 351.71 (both), and 49,504 litres.

The chart uses the tool's starting numbers (9 L/min, 12 to 40 °C, 0.15 a kWh of electricity, 0.06 a kWh of gas, 4 per 1,000 litres of water, 7 showers a week) and asks `calc()` for the yearly cost at each shower length on three heaters.

<!-- fig:minutes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Yearly cost of 7 showers a week at 9 litres a minute. At 8 minutes: electric 247, gas 169, heat pump 147. At 20 minutes: electric 618, gas 422, heat pump 369." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A year of showers by length (7 a week)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A year of showers by length (7 a week)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="237.8" y2="237.8" style="stroke:var(--line)"/><text x="52" y="241.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--line)"/><text x="52" y="207.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="169.5" y2="169.5" style="stroke:var(--line)"/><text x="52" y="173.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="135.4" y2="135.4" style="stroke:var(--line)"/><text x="52" y="139.4" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="67.1" y2="67.1" style="stroke:var(--line)"/><text x="52" y="71.1" text-anchor="end" style="fill:var(--muted)">600</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="274.9" x2="274.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="274.9" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="410.4" x2="410.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="410.4" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Minutes a shower</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost a year</text><path d="M58 250.9L85.1 240.4L112.2 229.8L139.3 219.3L166.4 208.7L193.6 198.2L220.7 187.6L247.8 177.1L274.9 166.5L302 156L329.1 145.4L356.2 134.9L383.3 124.3L410.4 113.8L437.6 103.2L464.7 92.7L491.8 82.2L518.9 71.6L546 61.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 257.6L85.1 250.4L112.2 243.2L139.3 236L166.4 228.8L193.6 221.5L220.7 214.3L247.8 207.1L274.9 199.9L302 192.7L329.1 185.5L356.2 178.3L383.3 171.1L410.4 163.9L437.6 156.7L464.7 149.5L491.8 142.3L518.9 135.1L546 127.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 259.4L85.1 253.1L112.2 246.8L139.3 240.5L166.4 234.2L193.6 227.9L220.7 221.6L247.8 215.3L274.9 209L302 202.7L329.1 196.4L356.2 190.1L383.3 183.8L410.4 177.5L437.6 171.2L464.7 165L491.8 158.7L518.9 152.4L546 146.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Electric 90%</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="186.4" y="40" style="fill:var(--muted)">Gas 80%</text><line x1="246.8" x2="258.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="262.8" y="40" style="fill:var(--muted)">Heat pump</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>calc() from src/lib/everyday/shower-cost-calculator.ts with its starting numbers: 9 L/min, 12 to 40 °C, electricity 0.15 and gas 0.06 a kWh, water 4 per 1,000 litres. These are estimates; put in your own bills.</figcaption></figure>
<!-- /fig:minutes -->

Every line is straight, because each extra minute costs the same. The gap between the lines is the heater: with these prices, a heat pump or gas heater costs well under the electric tank for the same shower.

## Where it is used

- **Household budgets**: a family's showers can be a few hundred a year, enough to plan for.
- **Choosing a water heater**: compare the yearly running cost of electric, gas and heat pump for your own habits.
- **Landlords and shared homes**: estimate a fair share of the hot water when bills are split.
- **Teaching**: the formula is a clean real-world use of specific heat for school science.

## Common mistakes

- **Guessing the flow.** Labels show the maximum; old heads and low pressure change it. Time a bucket.
- **Leaving out sewer charges.** Many bills charge sewer on the water you use, often more than the water itself.
- **Using the heater setting as the shower temperature.** The heater may be at 60 °C, but the shower is mixed down to about 38 to 42 °C. The energy depends on the mixed temperature.
- **Comparing gas and electric by price alone.** Divide by efficiency first; a heat pump changes the answer completely.

## Questions people ask

**Is a bath cheaper than a shower?** A bath often holds 100 to 150 litres, so it usually costs more than a 7 to 8 minute shower at a normal flow.

**Does a cooler shower save much?** Each degree off a 28 degree rise is about 3.5% of the heating cost.

**Do instant electric showers cost more?** They heat only what you use, with no tank losses, but they are usually priced on electricity, so the price per kWh decides it.
