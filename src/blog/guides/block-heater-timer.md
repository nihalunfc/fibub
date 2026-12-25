---
title: "Do you need a block heater, and how long should you plug it in?"
seoTitle: "Do you need a block heater? How long to plug it in"
seoDescription: "How an engine block heater works, how cold it must be to use one, why 2 hours is usually enough and how much a timer saves. Worked example and chart."
summary: "How a block heater works, why a couple of hours before you leave is usually enough, and what plugging in all night wastes."
tools: [block-heater-timer, electricity-cost, winter-tyres, fuel-cost]
updated: 2026-12-08
sources:
  - "Cut-offs (-15 and -25 degrees C), heating hours (2 and 3) and the 600 W heater are fibub's editable estimates, not a standard. The advice that about 2 hours is enough is widely repeated; Natural Resources Canada publishes block heater and winter driving guidance (natural-resources.canada.ca), not re-opened on 2026-12-08, so check the official source and your owner's manual."
---

On a cold morning a car's oil is thick and the fuel does not vaporise well, so the engine turns slowly and wears more. A block heater is a small electric element in the engine that warms the coolant before you start. Plug it in too late and it does little; plug it in all night and you pay for hours of heat that did nothing. This guide explains how to choose. You can check the cost of the power with [[electricity-cost]], read the rest of winter readiness in [[winter-tyres]], and see what a cold start does to your tank in [[fuel-cost]].

## What it is

A block heater is a heating element of a few hundred watts to about a kilowatt. It warms coolant that rises through the engine by convection. The engine does not reach full running temperature, but it gets well above the outside air. After about two hours the warming slows, because heat leaks out as fast as it goes in. Energy used is just:

kWh = watts / 1000 x hours.

So the saving from a timer is the hours you do not run, times the power, times your electricity price.

Whether to plug in at all depends on how cold it is. Many drivers use a rule of around -15 degrees C (5 degrees F) or colder; the tool lets you set your own. It does not matter for electric cars, which have no engine block.

## How to use it

1. Type tomorrow's low where the car is parked.
2. Set the time you leave.
3. Set your timer to the plug-in time shown.
4. Enter the heater's watts from its label and your price per kWh.
5. Look at the saving against a night of plugging in.

## A worked example

At -22 degrees C, leaving at 07:30, with a 600 W heater and 0.15 per kWh: the tool says plug in at 05:30 for 2 hours, using 0.6 x 2 = 1.2 kWh (0.18). A full 10 hour night uses 6 kWh (0.90), so you save 4.8 kWh (0.72) in a morning, or 192 kWh (28.80) over 40 cold mornings.

## Checked with the tools

The example was run through `heater()` in `src/lib/everyday/block-heater-timer.ts`: plug-in 05:30, 1.2 kWh, 0.18, saving 4.8 kWh and 192 kWh a season. The chart shows the energy used for different heater sizes and hours.

<!-- fig:kwh -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 600 W heater uses 1.2 kWh in 2 hours and 6 kWh in 10 hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Power used in one morning by hours plugged in</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Power used in one morning by hours plugged in</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209.9" y2="209.9" style="stroke:var(--line)"/><text x="52" y="213.9" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Hours plugged in</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">kWh</text><path d="M58 252L98.7 245.3L139.3 238.5L180 231.8L220.7 225.1L261.3 218.3L302 211.6L342.7 204.9L383.3 198.1L424 191.4L464.7 184.7L505.3 177.9L546 171.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 241.9L139.3 231.8L180 221.7L220.7 211.6L261.3 201.5L302 191.4L342.7 181.3L383.3 171.2L424 161.1L464.7 151L505.3 140.9L546 130.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L98.7 235.2L139.3 218.3L180 201.5L220.7 184.7L261.3 167.8L302 151L342.7 134.2L383.3 117.3L424 100.5L464.7 83.7L505.3 66.8L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">400 W</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">600 W</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">1000 W</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From heater() in the block heater timer at -22 degrees C. The energy is simply watts times hours, so it is a straight line; the 2 hour and 10 hour points are the timer and all-night cases. The heater wattages are examples; read yours on its label.</figcaption></figure>
<!-- /fig:kwh -->

Why not simply plug in every night? Because warmth stops building once the engine loses heat as fast as the element adds it. The first two hours do most of the work; hours three to ten just keep the coolant at the same temperature while the meter runs. At 0.15 per kWh a 600 W heater costs 9 cents an hour, so a whole night is about 0.90 and a short morning boost is 0.18. Across a long winter that gap pays for a plug-in timer within a couple of months. The thresholds are yours to change: an older engine, a diesel or a very exposed parking spot may want an earlier start, and a car kept in a garage may need none.

## Where it is used

- **Prairie and northern towns** where parking lots have outlet posts.
- **Fleet owners** who put a timer on every outlet.
- **Anyone with a driveway outlet** and an old diesel.
- **Cabin and farm vehicles** that sit for days.

## Common mistakes

- **Plugging in at the last minute.** Half an hour does little.
- **Using a thin indoor extension cord.** Use an outdoor-rated, correctly sized cord and check it is not damaged.
- **Leaving it on all night, every night.** It wastes power; a timer fixes this.
- **Trusting a rule without checking the manual.** Heaters and engines differ.

## Questions people ask

**Does it also heat the cabin?** No. It only warms the engine. Remote starters and cabin heaters are separate.

**Can it run on a timer?** Yes, a simple outdoor plug-in timer is enough.

**What about very hot climates?** Not needed; the tool says so when it is warmer than your cut-off.
