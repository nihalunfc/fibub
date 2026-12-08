---
title: "How much does it cost to do a load of laundry, and where does the money go?"
seoTitle: "What a load of laundry costs and how to cut it"
summary: "Where the cost of washing and drying clothes comes from, why the dryer and hot water dominate, and how cold washing and line-drying change a year of laundry."
tools: [laundry-cost-calculator, electricity-cost, energy-savings, budget-calculator]
updated: 2026-12-08
sources:
  - "Specific heat of water 4.186 kJ per kg per kelvin (standard physics value). Energy to heat water = litres x 4.186 x degrees / 3600 kWh."
  - "Machine energy (0.3 kWh washer motor, 2.5 kWh vented dryer, 1 kWh heat pump dryer, 3 kWh gas dryer), 50 litres a load, prices and laundromat fees are round typical estimates by fibub, not re-opened on 2026-12-08. Check your machine label, your bills and the official source (ENERGY STAR or the EU energy label)."
---

Most people have no idea what a load of washing costs, because the bill arrives as one big electricity and water total. This guide breaks a load into its parts so you can see which one to change first. To get figures for your own machines, enter them in the [[laundry-cost-calculator]]; the [[electricity-cost]] tool helps you price any single appliance, [[energy-savings]] compares other changes around the house, and the [[budget-calculator]] is where the yearly total can live.

## What it is

A load of laundry has five costs. The washer's motor uses a little electricity. Heating the water takes much more. The water itself is billed by the litre. Detergent and softener are bought by the bottle. And then, if you use a dryer, the dryer is usually the biggest single cost.

The heating cost comes from physics. Raising a kilogram of water by one degree Celsius takes 4.186 kJ. A litre is about a kilogram, so heating 25 litres by 35 degrees (from a cold tap at 15 degrees to a 50 degree wash) needs 25 x 4.186 x 35 = 3,663 kJ, which is 1.02 kWh. A cold wash skips that entirely.

Drying is expensive because it has to turn the water left in the clothes into vapour, and evaporation takes a lot of heat. A vented electric dryer is often 2 to 3 kWh a load; a heat pump dryer recovers heat and uses about half to a third of that. Clothes on a line use only sun and wind.

## How to use it

1. Count your loads a week, and note whether you wash cold, warm or hot.
2. Find your electricity (and gas) price per kWh on a bill, and your water price per 1,000 litres.
3. Read the dryer's kWh from its label, or pick the type and keep the starting estimate.
4. Put the numbers in the calculator and compare the savings lines.

## A worked example

With 5 loads a week, a warm wash of 50 litres, electric water heating and a vented electric dryer, at 0.15 a kWh, 3 per 1,000 litres and 0.25 for detergent: motor 0.045, heating 0.153, water 0.15, detergent 0.25 and dryer 0.375. That is about 0.97 a load, 4.86 a week, 21.07 a month and 252.88 a year. Cold washing saves 39.68 a year and line-drying saves 97.50, together 137.18. At a laundromat charging 3.50 to wash and 2.50 to dry, the same laundry is 6.00 a load, 1,560 a year.

## Checked with the tools

Every number above was run through the calculator's own code (`src/lib/everyday/laundry-cost-calculator.ts`) in Node: `perLoad()` gave motor 0.045, heating 0.153 (1.017 kWh), water 0.15, detergent 0.25, dryer 0.375 and a total of 0.973 a load; `calc()` gave 252.88 a year, 213.20 for a cold wash, 155.38 for line-drying (warm), 115.70 for both, and 1,560 at the laundromat.

The chart asks `calc()` for 1 to 14 loads a week on four setups. All the lines are straight, because each load costs the same.

<!-- fig:year -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="Yearly laundry cost grows in a straight line with loads. At 5 loads a week: laundromat 1,560, warm wash with electric dryer 253, cold wash with dryer 213, warm wash line-dried 155." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A year of laundry, by loads a week</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A year of laundry, by loads a week</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--line)"/><text x="52" y="296" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="231.5" y2="231.5" style="stroke:var(--line)"/><text x="52" y="235.5" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="171" y2="171" style="stroke:var(--line)"/><text x="52" y="175" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="110.5" y2="110.5" style="stroke:var(--line)"/><text x="52" y="114.5" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="114.3" x2="114.3" y1="292" y2="296" style="stroke:var(--muted)"/><text x="114.3" y="309" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="208.2" x2="208.2" y1="292" y2="296" style="stroke:var(--muted)"/><text x="208.2" y="309" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="292" y2="296" style="stroke:var(--muted)"/><text x="302" y="309" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="395.8" x2="395.8" y1="292" y2="296" style="stroke:var(--muted)"/><text x="395.8" y="309" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="489.7" x2="489.7" y1="292" y2="296" style="stroke:var(--muted)"/><text x="489.7" y="309" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Loads a week</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost a year</text><path d="M58 273.1L95.5 254.2L133.1 235.4L170.6 216.5L208.2 197.6L245.7 178.7L283.2 159.9L320.8 141L358.3 122.1L395.8 103.2L433.4 84.4L470.9 65.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 288.9L95.5 285.9L133.1 282.8L170.6 279.8L208.2 276.7L245.7 273.7L283.2 270.6L320.8 267.5L358.3 264.5L395.8 261.4L433.4 258.4L470.9 255.3L508.5 252.3L546 249.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 289.4L95.5 286.9L133.1 284.3L170.6 281.7L208.2 279.1L245.7 276.5L283.2 274L320.8 271.4L358.3 268.8L395.8 266.2L433.4 263.6L470.9 261L508.5 258.5L546 255.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 290.1L95.5 288.2L133.1 286.4L170.6 284.5L208.2 282.6L245.7 280.7L283.2 278.8L320.8 276.9L358.3 275.1L395.8 273.2L433.4 271.3L470.9 269.4L508.5 267.6L546 265.7" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Laundromat</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Warm wash, electric dryer</text><line x1="362" x2="374" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="378" y="40" style="fill:var(--muted)">Cold wash, electric dryer</text><line x1="568" x2="580" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="584" y="40" style="fill:var(--muted)">Warm wash, line-dry</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yearly cost from calc() in src/lib/everyday/laundry-cost-calculator.ts with its default prices (0.15 a kWh, 3 per 1,000 litres, 0.25 detergent, laundromat 3.50 + 2.50). The tool's defaults are estimates, so move the lines to match your own bills.</figcaption></figure>
<!-- /fig:year -->

The gap between the lines is the point: the dryer is worth more than the wash temperature, and a laundromat costs several times more than any home setup, before counting the price of the machines themselves.

## Where it is used

- **Households deciding whether to buy a heat pump dryer.** Its extra price is repaid by the kWh it saves; the calculator shows the yearly saving to compare with it.
- **Renters comparing in-unit laundry with a laundromat.**
- **Budgeting.** A family doing 10 loads a week can spend several hundred a year on laundry.
- **Shared houses** splitting the electricity bill fairly.

## Common mistakes

- **Using the label's best case.** Labels give a standard load; your real load, programme and water temperature differ.
- **Forgetting that gas and electric heat cost different amounts per kWh.**
- **Counting the machines' purchase price or repairs.** The tool counts running costs only.
- **Assuming cold is always right.** Heavy soil, towels, and bedding after illness may need a hotter wash: follow the garment and detergent labels.

## Questions people ask

**Is the dryer really the most expensive part?** With a vented electric dryer, usually yes, at around 40% of a load in the example.

**Does a full drum save money?** Per item, yes: the machine uses much the same energy for a half load as a full one, so fewer, fuller loads cost less. Do not overload it, though.

**Are these figures exact?** No. They are estimates for a typical home; change every one to your own and check the official source for machine ratings.
