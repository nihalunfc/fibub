---
title: "Why pool heaters are sized by surface area, and how many Btu a pool needs"
seoTitle: "Why pool heaters are sized by area, and how many Btu"
summary: "The US DOE rule for pool heater size (area x temperature rise x 12), what it means for gas and heat pump sizes, and why a cover saves more than a bigger heater."
tools: [pool-heater-size, pool-calculator, water-heater-size-calculator, electricity-cost]
updated: 2026-12-08
sources:
  - "US Department of Energy, Energy Saver: Heat Pump Swimming Pool Heaters and Swimming Pool Covers (energy.gov/energysaver, opened 2026-12-08). Check the official source. A pool professional should do the final sizing."
  - "Gas efficiency 82% and the 20% heat-up loss allowance are fibub defaults, editable in the tool."
---

People often ask how many gallons a heater can warm. Pool pros ask a different question: how big is the surface? That is the area of water exposed to the air, and it decides how much heat you lose and so how much you must add. This guide explains the rule and what it gives. Start with the [[pool-calculator]] for the size of the pool, use [[pool-heater-size]] for the heater, and see [[water-heater-size-calculator]] and [[electricity-cost]] for the household side.

## What it is

The US Department of Energy gives a formula for the output of a pool heater:

Btu per hour = surface area (sq ft) x temperature rise (F) x 12.

The rise is the wanted water temperature minus the average air temperature of the coldest month you will swim. The formula assumes the pool warms about 1 F an hour in light wind. For a faster rise multiply by 1.5 or 2.

Two heater types show the result differently. A gas heater is sold by input Btu per hour and burns fuel at about 80% efficiency, so you divide the needed output by the efficiency. A heat pump is sold by output Btu, and its coefficient of performance (COP, typically 3 to 7) says how much heat you get per unit of electricity. Heat pumps cost less to run but need warmish air.

The reason area matters more than volume is evaporation. The DOE says it is the largest source of energy loss from a pool: each pound of water that evaporates takes a large amount of heat with it, and the faster the air moves and the drier it is, the more heat leaves. A deep pool and a shallow pool of the same area lose heat at nearly the same rate, but the deep one takes much longer to warm the first time. That is why this guide gives the heater size from area and the first warm-up time from volume. Season matters too: a heater that is fine in June may struggle in October when nights are cold.

## How to use it

1. Find the pool's surface area and average depth.
2. Pick the water temperature you like and the coldest month you want to swim in.
3. Compute the output with the formula, then convert for a gas heater or choose a heat pump of that output.
4. Check the heat-up time from the pool's volume and today's water temperature.

## A worked example

A 32 by 16 ft pool is 512 sq ft and about 19,150 gallons at a 5 ft average depth. At 80 F in a month when the air averages 60 F the rise is 20 F: 512 x 20 x 12 = 122,880 Btu/h. A gas heater at 82% needs 149,854 Btu/h of input: the next size is 150,000. A heat pump size of 125,000 Btu/h output covers it. Warming from 65 to 80 F takes 19,150 x 8.34 x 15 = 2.4 million Btu, about 24 hours with 20% heat loss.

## Checked with the tools

The numbers above came from `outputBtu()`, `gasInput()`, `gallons()` and `heatNeeded()` in `src/lib/everyday/pool-heater-size.ts`: 122,880 and 149,854 Btu/h, 19,150 gallons and 2,395,681 Btu. The chart runs `outputBtu()` over temperature rises for three pool areas.

<!-- fig:rise -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Heater output needed grows in a straight line with the temperature rise and with pool area. A 512 sq ft pool with a 20 F rise needs about 123 thousand Btu per hour." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Heater output needed by temperature rise</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Heater output needed by temperature rise</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Water temperature minus coldest-month air temperature (F)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Output (thousand Btu/h)</text><path d="M74.3 269L90.5 266.8L106.8 263.9L123.1 261.6L139.3 258.7L155.6 255.7L171.9 253.5L188.1 250.5L204.4 248.3L220.7 245.4L236.9 242.4L253.2 240.2L269.5 237.2L285.7 235L302 232L318.3 229.1L334.5 226.9L350.8 223.9L367.1 221.7L383.3 218.7L399.6 215.8L415.9 213.5L432.1 210.6L448.4 208.4L464.7 205.4L480.9 202.4L497.2 200.2L513.5 197.3L529.7 195L546 192.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M74.3 267.6L90.5 263.1L106.8 258.7L123.1 253.5L139.3 249.1L155.6 244.6L171.9 240.2L188.1 235.7L204.4 231.3L220.7 226.9L236.9 221.7L253.2 217.2L269.5 212.8L285.7 208.4L302 203.9L318.3 199.5L334.5 195L350.8 189.9L367.1 185.4L383.3 181L399.6 176.5L415.9 172.1L432.1 167.7L448.4 163.2L464.7 158L480.9 153.6L497.2 149.2L513.5 144.7L529.7 140.3L546 135.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M74.3 264.6L90.5 257.9L106.8 250.5L123.1 243.9L139.3 236.5L155.6 229.1L171.9 222.4L188.1 215L204.4 208.4L220.7 201L236.9 193.6L253.2 186.9L269.5 179.5L285.7 172.8L302 165.4L318.3 158L334.5 151.4L350.8 144L367.1 137.3L383.3 129.9L399.6 122.5L415.9 115.9L432.1 108.5L448.4 101.8L464.7 94.4L480.9 87L497.2 80.3L513.5 72.9L529.7 66.3L546 58.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">300 sq ft</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">512 sq ft</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">800 sq ft</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Output from outputBtu() in src/lib/everyday/pool-heater-size.ts: area x rise x 12, the US DOE rule. Doubling the rise or the area doubles the heater; a gas heater at 82% efficiency needs about 22% more input than this output.</figcaption></figure>
<!-- /fig:rise -->

The lines are straight, so a bigger rise or a bigger pool scales the heater in proportion. A cooler month or a wish for 84 F instead of 80 pushes the size up quickly.

Choosing between the two heater types is mostly a question of climate and use. A gas heater warms the pool quickly in any weather, so it suits a pool used for weekends in cool seasons. A heat pump costs more up front but its running cost per hour is much lower, which suits a pool you keep warm for months in mild air. In both cases, compare the sized output with the maker's rated output, and ask a pool professional to confirm it for your wind, shade and cover.

## Where it is used

- **Backyard pools** deciding between gas and a heat pump.
- **Extending the season** into spring and autumn.
- **Spas and small plunge pools**, with the same rule and a small area.

## Common mistakes

- **Sizing from gallons.** Volume sets the first warm-up time, area sets the size.
- **Using summer air temperature.** Use the coldest month you will swim.
- **Ignoring wind and shade.** Both cost heat; the DOE says to size up in windy or shaded spots.
- **Skipping the cover.** The DOE says a cover on when nobody swims saves 50% to 70% of heating cost, because most heat leaves by evaporation.
- **Comparing a heat pump's output with a gas heater's input.** They are different ratings.

## Questions people ask

**Is a bigger heater always better?** It warms faster, but costs more to buy and can short-cycle. A pool professional should size it.

**Why does my heat pump slow down in cold weather?** Its output falls as the air cools.

**How long to heat a pool?** The tool shows an estimate from volume and temperature; real pools lose heat while heating, so allow extra time.
