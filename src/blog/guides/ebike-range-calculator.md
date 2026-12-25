---
title: "Why e-bike range varies: battery size, hills, cold and assist level"
seoTitle: "Why e-bike range varies: Wh, hills, cold and assist"
summary: "What decides how far an e-bike goes on a charge: watt-hours, weight, hills, assist level, speed and temperature, and why the maker's range is a best case."
tools: [ebike-range-calculator, battery-pack-calculator, bike-size-calculator, fuel-cost]
updated: 2026-12-08
sources:
  - "A simple physics model by fibub: rolling resistance, air drag, climb energy, 75% motor and battery efficiency and 5 W of electronics. Assist shares and the cold-weather table are rounded rules of thumb, not measured standards. Real range varies."
---

Two riders on the same e-bike can see ranges that differ by a factor of three. The reason is physics: the battery holds a fixed amount of energy, and the ride decides how fast it is used. This article explains the pieces. To estimate your own, use the [[ebike-range-calculator]]; [[battery-pack-calculator]] converts volts and amp-hours to watt-hours, and [[bike-size-calculator]] helps with fit.

## What it is

Battery size is measured in **watt-hours (Wh)**: volts times amp-hours, so 36 V x 14 Ah = 504 Wh. Range is usable Wh divided by Wh used per kilometre.

Energy per kilometre has three parts:

- **Rolling resistance:** Crr x mass x 9.81. A 100 kg rider, bike and luggage with Crr 0.008 needs about 7.9 N.
- **Air drag:** 0.5 x 1.2 x CdA x v squared. It grows with the square of speed, so 25 km/h costs about twice as much as 18 km/h.
- **Climbing:** mass x 9.81 x metres climbed. Hills use far more than the flat, and the model gives nothing back on descents.

The motor supplies only a share of that work (assist level) and loses about a quarter as heat, so the battery pays the motor's share divided by 0.75. Cold matters too: a cold battery delivers less of its capacity, and an old battery holds less than new.

## How to use it

1. Type battery Wh.
2. Choose assist level.
3. Enter total weight and terrain.
4. Set the temperature.
5. Open More options to adjust battery health, drag and rolling resistance.
6. Add an electricity price for the charge cost.

## A worked example

A 500 Wh battery, Tour mode, 100 kg total, rolling terrain (10 m climb per km), 20 C and 90% of the battery usable: the model uses about 6.0 Wh per km from 450 Wh, giving about 75 km (47 miles). At 0 C capacity falls to 85%, so about 64 km. In Eco the range is about 164 km, in Turbo about 40 km. Hilly terrain (25 m per km) cuts the Tour range to about 52 km. Adding 30 kg of luggage takes it to about 65 km.

## Checked with the tools

The numbers above come from `ebike()` in `src/lib/everyday/ebike-range-calculator.ts`, the code the page runs. The chart plots range against temperature for Eco, Tour and Turbo on the same 500 Wh bike.

<!-- fig:cold -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 20 C Tour mode gives 75.2 km; at -10 C it gives 52.6 km. Eco gives 163.9 km at 20 C and Turbo 40.1 km." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>E-bike range against temperature (500 Wh)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">E-bike range against temperature (500 Wh)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">-10</text><line x1="197.4" x2="197.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="197.4" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="336.9" x2="336.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="336.9" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="476.3" x2="476.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="476.3" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Temperature (C)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Range (km)</text><path d="M58 136.2L127.7 123.7L197.4 111.3L267.1 103L336.9 94.7L406.6 90.6L476.3 86.5L546 86.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 198.9L127.7 193.1L197.4 187.5L267.1 183.7L336.9 179.9L406.6 178L476.3 176L546 176" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 223.6L127.7 220.6L197.4 217.6L267.1 215.5L336.9 213.5L406.6 212.5L476.3 211.5L546 211.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Eco</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="121.6" y="40" style="fill:var(--muted)">Tour</text><line x1="160.4" x2="172.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="176.4" y="40" style="fill:var(--muted)">Turbo</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From ebike() in the e-bike range calculator: 500 Wh battery, 100 kg total, rolling terrain, 90% of the battery usable. The cold-weather capacity table is a rule of thumb, so treat the left side as a guide, not a measurement.</figcaption></figure>
<!-- /fig:cold -->

The gap between assist levels is much larger than the loss from cold, so the level you choose matters most.

## Where it is used

- **Commuters.** Check a round trip with a margin before leaving.
- **Touring riders.** Plan charging stops from the range on hills.
- **Buyers.** Compare a 400 Wh and a 750 Wh battery by real use.
- **Delivery and cargo bikes.** Heavy loads change the answer a lot.

## Common mistakes

- **Trusting the maker's range.** It assumes light riders, flat roads and the lowest assist.
- **Ignoring cold.** Winter range can be a third lower.
- **Forgetting weight.** Luggage and a heavy bike count the same as the rider.
- **Using full battery Wh.** The last bit is not usable and old batteries hold less.
- **Treating the estimate as exact.** Wind and stop-and-go riding change it.

## Questions people ask

**Does a bigger battery double range?** Roughly, yes, but it adds weight and cost.

**Does slower riding help?** Yes, because air drag falls with the square of speed.

**Is the estimate a promise?** No; it is a guide. Your own trip log is better.
