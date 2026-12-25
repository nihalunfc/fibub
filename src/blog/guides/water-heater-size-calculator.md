---
title: "What a water heater's first hour rating and temperature rise mean"
seoTitle: "Water heater first hour rating and temperature rise"
summary: "Why tank heaters are chosen by first hour rating, not tank size, tankless ones by flow and temperature rise, and why cold winter water needs more power."
tools: [water-heater-size-calculator, heating-btu-calculator, electricity-cost, insulation-calculator]
updated: 2026-12-06
sources:
  - "US Department of Energy, Energy Saver, Sizing a New Water Heater (energy.gov/energysaver/sizing-new-water-heater, checked 2026-12-05): choose a first hour rating at least equal to the busiest hour; average gallons per use (shower 20, shave 2, hand dishwashing 3, automatic dishwasher 7, clothes washer 25 top-loader or 15 H-axis); for tankless, add the flow of the fixtures run together, assume 50 F (10 C) incoming water and 120 F (49 C) output (a 70 F rise); a 70 F rise is usually possible at about 5 gpm for gas and 2 gpm for electric units. Check the official source."
  - "Heat needed (BTU/h) = gallons per minute x 60 x 8.34 lb per gallon x temperature rise in F (1 BTU warms 1 lb of water by 1 F); 3,412 BTU/h = 1 kW. This is physics, not a DOE figure. The 92% gas efficiency is an editable example."
  - "Incoming water temperature varies by place and season: DOE gives 50 F as the default, and it does not publish a groundwater table, so measure your own cold tap."
---

Running out of hot water halfway through a shower usually means the heater was chosen by the wrong number: tank size or headline power says little about whether it keeps up with your household. This guide explains the two numbers that do: the **first hour rating** for a tank and the **flow at a temperature rise** for a tankless unit. It is written for homeowners replacing a heater, renters comparing flats and anyone reading a heater's label. To size the heating for the whole home, use the [[heating-btu-calculator]]; to see what the hot water costs to run, try [[electricity-cost]]; and to cut heat lost through walls and pipes, see the [[insulation-calculator]]. The results are planning estimates; a licensed plumber or electrician makes the final choice.

## What it is

**A storage (tank) heater** keeps a tank of water hot and refills it with cold water as you draw from it. What matters is how much hot water it can give in your busiest hour. That is the **first hour rating (FHR)**, printed on the US EnergyGuide label: the gallons it delivers in one hour starting with a full, hot tank. Because it also counts water heated during that hour, the FHR is usually larger than the tank. The US Department of Energy's method is to add up the hot water used in your busiest hour and choose a heater whose FHR is at least that much. DOE's average uses are 20 gallons for a shower, 2 for a shave, 3 for hand dishwashing or food prep, 7 for an automatic dishwasher, and 25 or 15 for a top-loading or front-loading washing machine.

**A tankless (on-demand) heater** has no store of hot water. It heats water as it flows through, so what matters is how much water is flowing at once and how much it must be warmed. The warming is the **temperature rise**: hot water wanted minus cold water coming in.

The heat needed follows from basic physics. One gallon of water weighs 8.34 lb, and 1 BTU warms 1 lb of water by 1 °F, so:

Heat (BTU per hour) = flow (gallons a minute) × 60 × 8.34 × rise (°F)

Dividing by 3,412 turns BTU per hour into kilowatts (kW). In metric terms that is close to: power (kW) ≈ flow (litres a minute) × rise (°C) × 0.07.

## How to use it

1. Choose **Storage tank** or **Tankless (on demand)**, and **US (gallons, °F)** or **Metric (litres, °C)**.
2. For a tank, fill in **Hot water used in your busiest hour**: how many showers, shaves, dishwasher loads and washing machine loads.
3. For tankless, fill in **Taps running at the same time**: the number of showers and basin taps, the flow of each, and any other flow.
4. Set **Cold water coming in** (your cold tap in winter) and **Hot water wanted**, and for gas the **Heater efficiency (%)**.
5. Read the first hour rating, or the flow, rise and power, and the working line. Press **Copy result** to keep it.

## A worked example

**A tank for a family of four.** In the morning rush there are three showers, one front-loading wash and one shave: 3 × 20 + 15 + 2 = **77 gallons**, or **291 litres**. Look for a first hour rating of at least 77 gallons.

**A tankless unit for a flat.** Two showers that each use 9 litres a minute may run together, so the flow is **18 L/min** (4.76 gallons a minute). The cold water is 8 °C in winter and the hot water is set to 45 °C, a rise of **37 °C** (66.6 °F).

Heat needed = 4.755 × 60 × 8.34 × 66.6 = **158,471 BTU/h**, which is **46.4 kW**. A gas unit at 92 % efficiency would need about **172,252 BTU/h** of gas input. In summer, with 15 °C water, the same flow needs only 37.7 kW. Most homes cannot supply 46 kW of electricity, so this flat would need a gas unit, or the showers used one at a time.

## Checked with the tools

The numbers above came from the calculator's own code, `peakHourGallons()` and `tankless()` in `src/lib/everyday/water-heater-size-calculator.ts`, run in Node with the metric values converted to US units the way the page does. As a cross-check, 18 L/min is 0.3 kg of water a second; at 4,186 joules per kg per °C and a 37 °C rise that is 46.5 kW, within rounding of the tool's answer. The chart repeats the calculation over a range of cold water temperatures.

<!-- fig:power -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="For 18 L/min, heating to 45 C takes 53.97 kW from 2 C water but 31.38 kW from 20 C water." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Power for 45 °C water, by cold water temperature</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Power for 45 °C water, by cold water temperature</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--line)"/><text x="52" y="195.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">17</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Cold water coming in (°C)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Heat needed (kW)</text><path d="M58 198.4L85.1 199.9L112.2 201.4L139.3 202.9L166.4 204.3L193.6 205.8L220.7 207.3L247.8 208.8L274.9 210.3L302 211.7L329.1 213.2L356.2 214.7L383.3 216.2L410.4 217.7L437.6 219.1L464.7 220.6L491.8 222.1L518.9 223.6L546 225" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 134.9L85.1 137.8L112.2 140.8L139.3 143.7L166.4 146.7L193.6 149.6L220.7 152.6L247.8 155.5L274.9 158.5L302 161.5L329.1 164.4L356.2 167.4L383.3 170.3L410.4 173.3L437.6 176.2L464.7 179.2L491.8 182.2L518.9 185.1L546 188.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 71.3L85.1 75.7L112.2 80.2L139.3 84.6L166.4 89L193.6 93.5L220.7 97.9L247.8 102.3L274.9 106.8L302 111.2L329.1 115.6L356.2 120.1L383.3 124.5L410.4 128.9L437.6 133.4L464.7 137.8L491.8 142.3L518.9 146.7L546 151.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">6 L/min</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">12 L/min</text><line x1="218" x2="230" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="234" y="40" style="fill:var(--muted)">18 L/min</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Heat output a tankless heater needs, from the calculator's own tankless() (gallons a minute × 60 × 8.34 × rise in °F, ÷ 3,412 for kW). 18 L/min is two 9 L/min showers; it needs 46.44 kW from 8 °C water. Colder winter water raises the power needed for the same flow.</figcaption></figure>
<!-- /fig:power -->

Each line falls straight, because power is proportional to the rise. Going from 20 °C summer water to 2 °C winter water raises the power needed by over 70 %.

## Where it is used

- **Replacing a heater.** Knowing the FHR or flow you need avoids paying for too much or living with too little.
- **Planning a renovation.** An extra bathroom raises both the busiest-hour total and the flow that runs at once.

## Common mistakes

- **Choosing by tank size.** A 50-gallon tank does not give 50 gallons an hour; check the first hour rating.
- **Using summer water temperatures.** Size for winter, when the cold water is coldest and the rise is largest.
- **Adding every tap in the house.** Count only the ones that really run at the same time.
- **Forgetting the wiring.** Electric tankless units need very large currents; check your supply before buying.
- **Setting the water too hot.** Above 60 °C (140 °F) water scalds in seconds; the page warns you.

## Questions people ask

**Can I lower the flow instead of buying a bigger heater?** Yes. Low-flow shower heads cut the flow, so the same heater can give a bigger rise or serve two showers.

**Why does DOE use 50 °F as the incoming water?** It is a middle value for the US; colder places need more. Measure your own cold tap in winter.
