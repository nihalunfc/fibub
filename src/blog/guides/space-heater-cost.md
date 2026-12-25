---
title: "Why a plug-in heater is cheap to buy and costly to run"
seoTitle: "Why plug-in heaters cost so much to run"
summary: "How watts, hours and thermostat cycling turn into a monthly bill, and why a heat pump or gas furnace gives the same heat for less."
tools: [space-heater-cost, electricity-cost, heat-pump-cost, heating-btu-calculator]
updated: 2026-12-08
sources:
  - "Standard arithmetic: kWh = watts ÷ 1,000 × hours; 1 kWh = 3,412 BTU; 1 therm = 29.31 kWh. No outside rates: the electricity price (0.16 per kWh), gas price (1.30 per therm), heat pump COP (3) and furnace efficiency (0.95) are examples. Use your own bill and equipment labels."
---

A small heater is a happy purchase on a cold evening and an unhappy surprise on the bill. The reason is simple arithmetic, and once you see it you can decide when a plug-in heater makes sense. This guide walks through the numbers. Try them with [[space-heater-cost]]; to price any other appliance use [[electricity-cost]], to weigh a heat pump use [[heat-pump-cost]], and to see how much heat the room needs, [[heating-btu-calculator]].

## What it is

A resistance heater turns every watt it draws into heat. A 1,500 W heater makes 1.5 kilowatt-hours of heat each hour, which is 5,118 BTU. Nothing is lost, so it is "100% efficient". But that does not mean cheap. A heat pump moves heat from outside rather than making it, and gets 2 to 4 units of heat for each unit of electricity (its COP). A gas furnace burns fuel that is often cheaper per unit of heat than electricity.

The cost of any electric device is kWh times your price per kWh. For a heater, kWh is the watts divided by 1,000, times the hours, times the share of time the thermostat has the element switched on.

## How to use it

1. Read the watts on the heater (or the setting: 750, 1,000, 1,500).
2. Estimate hours per day.
3. Estimate how often the element is on. Once the room is warm, a thermostat may cut it for half the time.
4. Find your price per kWh on your electricity bill.
5. Multiply, or let the tool do it, and compare to other ways of heating the room.

## A worked example

A 1,500 W heater runs 8 hours a day at 0.16 per kWh. It uses 1.5 kWh an hour, so 0.24 an hour and 12 kWh a day, which is 1.92 a day. Over 30.4 days that is 58.37, and over a 120 day season 230.40. If the thermostat cuts the element half the time, the cost is 0.96 a day. A heat pump with COP 3 makes the same heat for 0.64 a day, and a 95% gas furnace at 1.30 a therm for about 0.56.

## Checked with the tools

All numbers above came from `heaterCost()` in `src/lib/everyday/space-heater-cost.ts`, the same function the tool uses. The chart runs it from 0 to 12 hours a day for four cases at 0.16 per kWh.

<!-- fig:cost -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 8 hours a day: 58.37 a month for 1,500 W always on, 29.18 on half the time, 29.18 for 750 W and 19.46 for the same heat from a heat pump." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Monthly cost by hours of use (0.16 per kWh)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Monthly cost by hours of use (0.16 per kWh)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Hours per day</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost per month</text><path d="M58 252L98.7 237.3L139.3 222.5L180 207.8L220.7 193.1L261.3 178.3L302 163.6L342.7 148.8L383.3 134.1L424 119.4L464.7 104.6L505.3 89.9L546 75.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 244.6L139.3 237.3L180 229.9L220.7 222.5L261.3 215.2L302 207.8L342.7 200.4L383.3 193.1L424 185.7L464.7 178.3L505.3 170.9L546 163.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 244.6L139.3 237.3L180 229.9L220.7 222.5L261.3 215.2L302 207.8L342.7 200.4L383.3 193.1L424 185.7L464.7 178.3L505.3 170.9L546 163.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 247.1L139.3 242.2L180 237.3L220.7 232.3L261.3 227.4L302 222.5L342.7 217.6L383.3 212.7L424 207.8L464.7 202.9L505.3 198L546 193.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">1,500 W, always on</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="229.6" y="40" style="fill:var(--muted)">1,500 W, on half the time</text><line x1="419.6" x2="431.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="435.6" y="40" style="fill:var(--muted)">750 W, always on</text><line x1="560.8" x2="572.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="576.8" y="40" style="fill:var(--muted)">Same heat, heat pump (COP 3)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Monthly cost from heaterCost() in the space heater cost tool. At 8 hours a day a 1,500 W heater is 58.37 a month; if the thermostat cuts the element half the time it is 29.18, and a heat pump would give the same heat for 19.46.</figcaption></figure>
<!-- /fig:cost -->

## Where it is used

- **Home offices and spare rooms** where the central heating is off.
- **Renters** who cannot change the heating system.
- **Garages and workshops** used for a few hours.
- **Deciding whether to buy a heat pump** by looking at what the same heat costs.

## Common mistakes

- **Assuming a low setting is a bargain.** It uses fewer watts but also gives less heat; the cost per unit of heat is unchanged.
- **Heating a big, leaky room.** A small heater cannot keep it warm, so it runs all the time.
- **Forgetting thermostat cycling.** The real average draw is often below the label.
- **Using a thin extension cord.** Plug a heater into the wall. If you must use a cord, check it with [[extension-cord-gauge]].
- **Using someone else's electricity price.** Prices vary a lot; use the figure on your own bill.

For safety, keep heaters clear of curtains and bedding and never leave them running while you sleep unless the label says it is allowed. This guide is arithmetic, not an energy audit.
