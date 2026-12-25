---
title: "Why a leaky house loses more moisture than a big one"
seoTitle: "Why a leaky house needs a bigger humidifier"
summary: "How cold air, leaks and your humidity target decide how much water a home loses each day, and how to read a humidifier's gallons-a-day rating."
tools: [humidifier-size, dehumidifier-size, heating-btu-calculator, air-purifier-size]
updated: 2026-12-08
sources:
  - "Moisture balance by air changes: standard psychrometrics (Magnus formula for saturation vapour pressure, sea-level pressure). The air-change rates for tight, average and loose homes (0.35, 0.6, 1.0 an hour) are rounded rules of thumb NOT re-opened on 2026-12-08: check the official source."
  - "The 30 to 50% indoor humidity range is common public guidance (for example the US EPA); not re-opened on 2026-12-08, check the official source. Humidifier ratings come from the maker's test: read the box."
---

Dry winter air makes skin itch, lips crack, wood floors gap and static zap you at the door, so people buy a humidifier and then wonder what size to get. This guide explains where the water goes, which is the same idea the [[humidifier-size]] tool uses. If your problem is the opposite, the [[dehumidifier-size]] tool works from the same room figures; to see what warming that incoming air costs, use the [[heating-btu-calculator]]; and for dust and smoke the [[air-purifier-size]] tool sizes a purifier.

## What it is

A home does not leak water; it leaks air that is carrying water. Warm indoor air can hold much more moisture than cold outdoor air. When a draught pushes cold air in and warm air out, the house gives up the moisture in the air that leaves and has to wet the new air that arrives.

Engineers describe this with the **humidity ratio**, the grams of water per kilogram of dry air. At 68 °F and 40% relative humidity the ratio is about 5.8 g/kg. Outside at 10 °F and 70% it is only about 1.0 g/kg. Each kilogram of air that swaps in therefore has to gain roughly 4.7 g of water.

The other piece is **air changes per hour (ACH)**: how many times the whole volume of air is replaced in an hour. Tight new houses are around 0.35, average ones about 0.6 and draughty older ones about 1.0 (rounded rules of thumb, not measurements of your home). The water you need to add each day is

litres per day = ACH × volume × air density × (indoor ratio − outdoor ratio) × 24,

with the volume in cubic metres and the density about 1.2 kg per m³. One US gallon is 3.785 litres.

Notice what is not in the list: the size of the rooms matters only through the volume, and leaks matter as much as size. A small drafty cabin can lose more water than a large sealed house.

## How to use it

1. Measure the floor area and ceiling height of the space the humidifier will serve. For a whole-house unit use the heated area.
2. Choose tight, average or loose.
3. Type the indoor temperature and the humidity you want to hold. Thirty to fifty percent is the usual advice; colder weather calls for the low end.
4. Type a cold-day outdoor temperature and its humidity, not the record low.
5. Read the gallons a day, add a margin (20% is the default), and pick the next size up.
6. Buy a cheap hygrometer and check the real number a week later.

## A worked example

A 1,000 sq ft condo with 9 ft ceilings holds about 255 m³. It is kept at 68 °F and 40%, and the outside air is 10 °F and 70%. Run through the tool's code, an average house (0.6 ACH) loses 5.5 US gallons (20.8 litres) a day. A tight one loses 3.2 gallons (12.1 litres) and a loose one 9.2 gallons (34.7 litres). With a 20% margin the three need 3.8, 6.6 and 11.0 gallons, so the sizes to look for are about 5, 8 and 12 gallons a day.

Lowering the target to 30% cuts the average-house figure from 5.5 to 3.8 gallons, a drop of nearly a third, and it also keeps windows dry.

## Checked with the tools

Every number above was run through `need()` in `src/lib/everyday/humidifier-size.ts`, the same code the tool page uses, and the chart below is the same function evaluated over outdoor temperatures. At 40 °F outside the average house needs only 2.5 gallons; at -10 °F it needs 6.2.

<!-- fig:cold -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Water lost to dry air rises as it gets colder outside. At 10 °F an average house at 40% needs 5.5 gallons a day, a tight one 3.2 and a loose one 9.2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Water a 1,000 sq ft home loses, by outdoor cold</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Water a 1,000 sq ft home loses, by outdoor cold</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="217.8" y2="217.8" style="stroke:var(--line)"/><text x="52" y="221.8" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="173.7" y2="173.7" style="stroke:var(--line)"/><text x="52" y="177.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="85.3" y2="85.3" style="stroke:var(--line)"/><text x="52" y="89.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">-10</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Outdoor temperature (°F), 70% humidity</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">US gallons a day</text><path d="M58 197.9L98.7 199.3L139.3 200.9L180 202.8L220.7 205.5L261.3 208.5L302 212.2L342.7 216.6L383.3 222.1L424 228.4L464.7 236.2L505.3 245.4L546 256.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 152.1L98.7 154.4L139.3 157.2L180 160.6L220.7 165L261.3 170.1L302 176.5L342.7 184.3L383.3 193.5L424 204.6L464.7 217.8L505.3 233.7L546 252.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 78.8L98.7 82.5L139.3 87.3L180 93.1L220.7 100.2L261.3 109L302 119.6L342.7 132.3L383.3 147.9L424 166.2L464.7 188.5L505.3 214.8L546 245.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Tight</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">Average</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="212.4" y="40" style="fill:var(--muted)">Loose</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>US gallons a day from need() in src/lib/everyday/humidifier-size.ts for 1,000 sq ft with a 9 ft ceiling, kept at 68 °F and 40% humidity, with outdoor air at 70% humidity. The lines fall to near zero around 50 °F because mild outdoor air already holds nearly as much water as the target.</figcaption></figure>
<!-- /fig:cold -->

The lines are not straight: cold air falls in water content faster than it falls in temperature. The big gap between the tight and loose lines is the point of the whole article. Sealing a draughty house often saves more water than buying a bigger machine.

## Where it is used

- **Homes with forced-air heating**, which are often the driest in winter.
- **Nurseries and bedrooms**, where a single room unit is sized for the room's volume.
- **Wood floors, pianos and guitars**, which need steady humidity to stay in shape.
- **Offices and classrooms**, where dry air shows up as static and sore throats.

## Common mistakes

- **Sizing by floor area alone.** Leakiness and outdoor cold can double the need; use the tightness setting.
- **Trusting the box rating.** Ratings are lab figures; add a margin and keep filters clean.
- **Aiming for 50% in a deep freeze.** Warm moist air meets cold glass and condenses. Drop the target in cold snaps.
- **Never measuring.** A hygrometer costs little and tells you whether the unit keeps up.

## Questions people ask

**How can I tell if my house is tight?** New builds with a house wrap and a heat-recovery ventilator usually are. Draughts around outlets, old windows and a fireplace point to a loose house.

**Does cooking add enough moisture to skip a humidifier?** It helps in a small flat. A family that cooks, showers and breathes adds a few litres a day, so a tight house may need less than the tool shows.

**Is more humidity always better?** No. Above about 50% mould and dust mites do better. Keep to the range and check with a hygrometer.
