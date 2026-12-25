---
title: "How much salt does a driveway really need, and when does it stop working?"
seoTitle: "How much salt a driveway needs and when it stops working"
summary: "Why a thin layer of salt beats a thick one, how pavement temperature changes the amount, and what to use when rock salt gives up near 15 F."
tools: [ice-melt-calculator, roof-snow-load, wind-chill-heat-index, heating-btu-calculator]
updated: 2026-12-08
sources:
  - "Salt amounts by pavement temperature: Minnesota Pollution Control Agency, Winter Parking Lot and Sidewalk Maintenance Factsheet (dry-salt column), checked 2026-12-08. Lowest practical temperatures and the homeowner limit of 4 lb per 1,000 sq ft: University of Minnesota SmartWinterSalt, checked 2026-12-08. Calcium chloride (70% of the salt amount), magnesium chloride (80%) and sand (200 lb per 1,000 sq ft) are fibub estimates. Check the product label and the official source."
---

Most of us put salt down by the handful and hope. The result is a crunchy white driveway, a bag gone in one storm, and dead grass in spring. This guide explains why a small, even amount does the job, how the right amount changes with the temperature of the pavement, and what to switch to when the cold beats plain salt. You can run your own numbers in [[ice-melt-calculator]]; [[roof-snow-load]] covers what a heavy snowfall does above your head, and [[wind-chill-heat-index]] tells you how cold it feels while you shovel.

## What it is

De-icer does not melt ice by heat. It dissolves into the thin film of water that always sits on ice and lowers the freezing point of that water, so the ice turns to slush. This only works while the mixture stays liquid. Every product has a lowest practical temperature: rock salt about 15 F (-9 C), magnesium chloride about -10 F (-23 C) and calcium chloride about -20 F (-29 C). Below that, rock salt just sits there. The temperature that counts is the pavement, which can be several degrees colder than the air in shade or at night.

Sand is different. It melts nothing, but it makes the surface grippy at any temperature.

## How to use it

1. Shovel or scrape first. De-icer is for the thin layer that is left, not for deep snow.
2. Measure the area: length times width, in feet or metres.
3. Check the pavement temperature, not just the air.
4. Decide whether it is snow or ice. Ice and freezing rain need more.
5. Pick a product that works at that temperature, then spread it so granules sit 2 to 3 inches apart, with bare pavement between them.

## A worked example

A driveway is 20 ft by 24 ft, which is 480 sq ft. The pavement is 22 F and a light snow is falling. The salt table gives 2.5 lb per 1,000 sq ft, so 480 ÷ 1,000 × 2.5 = 1.2 lb, about two coffee mugs. For ice the rate is 3 lb per 1,000 sq ft, so 1.4 lb. The homeowner rule of thumb of 1 lb per 250 sq ft gives 1.9 lb for the same area, and the upper limit of 4 lb per 1,000 sq ft gives 1.9 lb as well. So a single 50 lb bag is plenty for dozens of storms. At 5 F the same rock salt does nothing; calcium chloride at 2.1 lb per 1,000 sq ft needs about 1 lb.

## Checked with the tools

Every number above came from `iceMelt()` and `saltRate()` in `src/lib/everyday/ice-melt-calculator.ts`, the code the tool runs. The chart plots `saltRate()` from -5 to 40 F. The need climbs as it gets colder, and rock salt is shown for snow and for ice next to calcium chloride for ice.

<!-- fig:rate -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Rock salt for snow rises from 0.75 lb at 40 F to 4.5 lb at -5 F; for ice 1.5 to 4.5 lb." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Salt per 1,000 sq ft by pavement temperature</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Salt per 1,000 sq ft by pavement temperature</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5</text><line x1="112.2" x2="112.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="112.2" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="329.1" x2="329.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="329.1" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="437.6" x2="437.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="437.6" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Pavement temperature (F)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pounds per 1,000 sq ft</text><path d="M58 70.2L112.2 130.8L166.4 130.8L220.7 130.8L274.9 130.8L329.1 130.8L383.3 130.8L437.6 171.2L491.8 191.4L546 191.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 70.2L112.2 130.8L166.4 130.8L220.7 130.8L274.9 130.8L329.1 140.9L383.3 151L437.6 191.4L491.8 221.7L546 221.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 124.7L112.2 167.2L166.4 167.2L220.7 167.2L274.9 167.2L329.1 167.2L383.3 167.2L437.6 195.4L491.8 209.6L546 209.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Rock salt, ice</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Rock salt, snow</text><line x1="318.8" x2="330.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="334.8" y="40" style="fill:var(--muted)">Calcium chloride, ice</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Pounds per 1,000 sq ft from saltRate() in the ice melt calculator. The need rises about sixfold between a mild 35 F and a bitter -5 F, and below 15 F rock salt stops working at all, so the right-hand part of the curve is where product choice matters.</figcaption></figure>
<!-- /fig:rate -->

## Where it is used

- **Driveways and front walks** after a storm or a freezing night.
- **Steps and ramps**, where one slip is costly and sand adds grip.
- **Small shops and rental properties** that want to budget bags for the season.
- **Neighbourhood groups** that share a bag and want to know how far it goes.

## Common mistakes

- **Using far too much.** More salt does not melt faster once the ice is wet; it only flows into drains and soil.
- **Spreading salt at very low temperatures.** Below about 15 F rock salt barely works. Use calcium or magnesium chloride, or sand.
- **Skipping the shovel.** Salt cannot work through thick snow.
- **Salting new concrete.** Young concrete is easily damaged by salt and freezing; use sand in the first year.
- **Forgetting pets and plants.** Wipe paws, wear gloves with calcium chloride and sweep up leftovers.

Amounts here are a guide. Bag sizes and prices in the tool are examples, so change them, and check the product label and the official source for your area.
