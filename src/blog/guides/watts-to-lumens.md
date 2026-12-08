---
title: "Why watts no longer tell you how bright a bulb is"
summary: "Lumens measure light and watts measure power. See how bulb efficiency changed, what LED matches an old 60 W bulb, how much light a room needs and what it saves."
tools: [watts-to-lumens, electricity-cost, energy-savings, led-resistor-calculator]
updated: 2026-12-08
sources:
  - "Incandescent watts to lumens: the brightness table printed on bulb packs in the US and Canada (40 W = 450 lm, 60 W = 800, 75 W = 1,100, 100 W = 1,600, 150 W = 2,600), in line with US Department of Energy lighting guidance. Not re-opened on 2026-12-08; check the official source."
  - "Halogen 17, CFL 60 and LED 90 lumens per watt are rounded averages; real bulbs vary (LED roughly 70 to 130). The lumens printed on the box beat these figures."
  - "Room light levels in lux are rounded from common lighting guides (EN 12464-1 and IES home recommendations). Guidance, not a legal rule."
---

For a hundred years people bought light by the watt, because a bulb's watts and its brightness went up together. Then LEDs arrived and the number on the box stopped meaning "bright". This article explains the difference between a watt and a lumen, and how to pick the right bulb for a room. The [[watts-to-lumens]] page does the sums; [[electricity-cost]] prices the rest of your appliances, and [[energy-savings]] shows how a swap pays back over the years.

## What it is

A **watt** (W) is how fast a bulb uses electricity. A **lumen** (lm) is how much visible light comes out. The link between them is **efficacy**, in lumens per watt:

lumens = watts x efficacy

An old incandescent bulb turns most of its power into heat and gives only about 13 lumens per watt. Halogen is a little better at about 17, a compact fluorescent (CFL) gives about 60, and a good LED about 90 or more. So the same 800 lumens, the light of the old 60 W bulb, takes 60 W of incandescent but only about 9 W of LED.

A third number matters for rooms: **lux**, which is lumens per square metre of floor (or lumens per square foot divided by 10.76). A hallway is comfortable at about 100 lux, a living room at 200, a kitchen at 400 and a workbench at 500.

## How to use it

1. Pick the bulb type and type its watts to get the lumens and the matching watts of every other type.
2. Choose the room, type the floor area and read the lumens needed.
3. Type the lumens of the bulb you plan to buy to get the number of bulbs.
4. Add your price per kWh and the hours the light is on to read the cost a year of each type.

## A worked example

You are replacing the 60 W bulb in a lamp used 3 hours a day. It gives 800 lm. An LED with the same light needs 800 / 90 = 8.9 W. At 0.15 per kWh the old bulb uses 60 x 3 x 365 / 1000 = 65.7 kWh and costs 9.86 a year; the LED uses 9.73 kWh and costs 1.46, a saving of 8.40 or 85%. For a 200 sq ft (18.6 m2) living room at 200 lux you need 18.6 x 200 = 3,716 lm, which is five 800 lm bulbs, about 41 W of LED or about 214 W of old incandescent.

## Checked with the tools

Every number above was run through the page's own code (`src/lib/everyday/watts-to-lumens.ts`): `lumensFromWatts('incandescent', 60)` gives 800, `wattsForLumens('led', 800)` gives 8.89 W, `yearlyCost()` gives 9.855 and 1.46, and `roomLumens()` gives 3,716 lm for the room. The chart asks `yearlyCost()` for the four bulb types giving 800 lm at 0.15 per kWh and plots the result against hours on per day.

<!-- fig:watts-to-lumens -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Yearly running cost of a bulb giving 800 lumens against hours on per day, for incandescent, halogen, CFL and LED at 0.15 per kWh." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A year of one 800 lumen bulb</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A year of one 800 lumen bulb</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Hours on per day</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost a year (at 0.15 per kWh)</text><path d="M78.3 243.7L98.7 235.4L119 227.1L139.3 218.8L159.7 210.5L180 202.2L200.3 193.9L220.7 185.6L241 177.3L261.3 169.1L281.7 160.8L302 152.5L322.3 144.2L342.7 135.9L363 127.6L383.3 119.3L403.7 111L424 102.7L444.3 94.4L464.7 86.1L485 77.8L505.3 69.5L525.7 61.2L546 52.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M78.3 245.5L98.7 239L119 232.5L139.3 226L159.7 219.5L180 213L200.3 206.5L220.7 200L241 193.4L261.3 186.9L281.7 180.4L302 173.9L322.3 167.4L342.7 160.9L363 154.4L383.3 147.9L403.7 141.4L424 134.9L444.3 128.4L464.7 121.9L485 115.4L505.3 108.9L525.7 102.4L546 95.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M78.3 250.2L98.7 248.3L119 246.5L139.3 244.6L159.7 242.8L180 240.9L200.3 239.1L220.7 237.3L241 235.4L261.3 233.6L281.7 231.7L302 229.9L322.3 228L342.7 226.2L363 224.4L383.3 222.5L403.7 220.7L424 218.8L444.3 217L464.7 215.1L485 213.3L505.3 211.4L525.7 209.6L546 207.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M78.3 250.8L98.7 249.5L119 248.3L139.3 247.1L159.7 245.9L180 244.6L200.3 243.4L220.7 242.2L241 240.9L261.3 239.7L281.7 238.5L302 237.3L322.3 236L342.7 234.8L363 233.6L383.3 232.3L403.7 231.1L424 229.9L444.3 228.7L464.7 227.4L485 226.2L505.3 225L525.7 223.7L546 222.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Incandescent</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="186.4" y="40" style="fill:var(--muted)">Halogen</text><line x1="246.8" x2="258.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="262.8" y="40" style="fill:var(--muted)">CFL</text><line x1="294.4" x2="306.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="310.4" y="40" style="fill:var(--muted)">LED</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yearly running cost of one 800 lumen bulb (60 W incandescent, 47 W halogen, 13.3 W CFL, 8.9 W LED), from the tool's own watts and cost functions at 0.15 per kWh. The gap grows with every hour the light is on.</figcaption></figure>
<!-- /fig:watts-to-lumens -->

## Where it is used

- **Homes.** Choosing the right bulb for each room, and matching the old bulb when a fixture is rated "max 60 W".
- **Landlords and facilities.** Costing a light upgrade across many fittings.
- **Photography and plant growing.** Matching brightness when swapping lamps (colour and spectrum matter too).
- **Workplaces.** Checking that a desk or bench has enough light; check the official source for the workplace standard.

## Common mistakes

- **Comparing LEDs by watts.** Two 9 W LEDs can differ by 30% in light. Read the lumens.
- **Forgetting the fixture limit.** The max watts on a fitting is about heat. An 8 W LED in a "60 W max" lamp is fine.
- **Sizing one bright bulb for a whole room.** Several lamps at different heights light a room more evenly than one ceiling light.
- **Ignoring colour.** 2700 K is warm, 4000 K neutral and 5000 K daylight, and a bad choice feels wrong even when the lumens are right.

## Questions people ask

**Why do LEDs show "60 W equivalent"?** It means about the same lumens as a 60 W incandescent, which is about 800 lm.

**Do dimmers change the maths?** Dimming lowers both lumens and watts; most LEDs keep their efficacy close to constant.

**Is higher lumens always better?** Not in a bedroom or a hallway. Match the lux to the room.
