---
title: "How dehumidifier ratings work, and why a damp basement needs more"
seoTitle: "How dehumidifier ratings work: pints a day explained"
summary: "What a dehumidifier's pints-a-day rating means, why dampness matters more than floor area alone, and how the 2019 test change shrank the numbers."
tools: [dehumidifier-size, ac-size-calculator, square-footage-calculator, hvac-room-load]
updated: 2026-12-08
sources:
  - "Sizing chart in the style of the AHAM and ENERGY STAR dehumidifier tables, fibub's editable defaults, NOT re-opened on 2026-12-08: check the official source (energystar.gov, AHAM)."
  - "The 2019 change of the US test from 80 F to 65 F is described from general knowledge; the 0.7 share is a rough rule of fibub's, not confirmed. 1 US pint = 0.4732 litre."
---

A dehumidifier box says something like "35 pints a day", and most people buy by that number without knowing what it means. This guide explains the rating, why a wet basement needs a bigger machine than a dry bedroom of the same size, and what changed when the test was redone. When you want to put numbers on a particular room, the [[dehumidifier-size]] tool does the sum; the [[square-footage-calculator]] finds the area first, and [[ac-size-calculator]] sizes the cooling side of the same room.

## What it is

A dehumidifier pulls air over a cold coil, the water in the air turns to droplets and drips into a bucket or a hose. The **pints a day** rating is the amount of water the machine removes in 24 hours under test conditions: a fixed temperature and a fixed relative humidity (60 percent). A US pint is 0.473 litre, so 35 pints is about 16.6 litres.

Floor area is only part of the story. Two rooms of 1,000 sq ft can need very different machines: a dry living room only needs to keep the air at a healthy level, while a basement with damp walls has moisture coming in all the time, from the ground, from leaks and from air that gets in. Sizing charts therefore have a column for **how damp** the room is. They also assume an ordinary 8 ft ceiling, so a tall room has more air to dry and needs a little more.

## How to use it

1. Measure the room's length and width and multiply for the floor area. Include open doorways to the next space if the air flows freely.
2. Choose the words that fit: musty only on humid days (moderately damp), always musty with damp patches (very damp), wet floor or walls (wet), or standing water (extremely wet).
3. Type the area and ceiling height. If you hang laundry to dry in the room, add some extra pints.
4. Read the pints a day and the next box size above it.
5. Check which test your box uses, 80 F (older) or 65 F (newer), and compare like with like.

## A worked example

A 1,000 sq ft basement with an 8 ft ceiling that always smells musty and has a few damp patches is "very damp". The chart gives **17 pints a day**, which is 8.0 litres. The next common size is a **20-pint** box.

If the ceiling is 9 ft, the figure scales by 9 / 8: 17 x 1.125 = **19 pints**. A 1,500 sq ft "wet" basement starts at 26 pints, and with a laundry corner that dries clothes you add about 5, for **31 pints**, so a 35-pint box.

On the newer 65 F test the same 17 pints of old-label work is about 12 pints, because the cooler test air holds less water. So a box that says 22 pints on the new test is not smaller than a 30-pint box from a few years ago.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/dehumidifier-size.ts`) in Node: `size()` gave 17 pints, 8.0 litres and a 20-pint box for the basement, 19 pints at 9 ft, 31 pints and a 35-pint box for the wet one, and 12 pints with the 0.7 newer-test share. The chart below asks `size()` for rooms from 500 to 2,500 sq ft at each dampness level.

<!-- fig:pints -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Pints a day from the tool's chart for an 8 ft ceiling: a 1,000 sq ft room needs 13.2 to 21.6 pints depending on dampness; 2,500 sq ft needs 26 to 44." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pints a day by floor area and dampness</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pints a day by floor area and dampness</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">2.5e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Floor area (sq ft)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pints a day</text><path d="M58 227.6L106.8 220.5L155.6 213.4L204.4 206.3L253.2 199.2L302 192.1L350.8 185L399.6 177.9L448.4 170.8L497.2 163.7L546 156.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 218.7L106.8 209.8L155.6 201L204.4 192.1L253.2 183.2L302 174.3L350.8 165.4L399.6 156.6L448.4 147.7L497.2 138.8L546 129.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 209.8L106.8 199.2L155.6 188.5L204.4 177.9L253.2 167.2L302 156.6L350.8 145.9L399.6 135.2L448.4 124.6L497.2 113.9L546 103.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 201L106.8 188.5L155.6 176.1L204.4 163.7L253.2 151.2L302 138.8L350.8 126.4L399.6 113.9L448.4 101.5L497.2 89.1L546 76.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Moderately damp</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">Very damp</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">Wet</text><line x1="330.4" x2="342.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="346.4" y="40" style="fill:var(--muted)">Extremely wet</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Pints a day the tool gives for 500 to 2,500 sq ft at an 8 ft ceiling, for each dampness level, from size() in src/lib/everyday/dehumidifier-size.ts. The lines are straight between the chart rows, so a room that sits between rows gets a figure in between. A wetter room needs about 60 to 70 percent more water removed than a moderately damp one of the same size.</figcaption></figure>
<!-- /fig:pints -->

The chart is the tool's default table, which is only a starting point: the tool lets you edit every number.

## Where it is used

- **Basements and crawl spaces.** The main use; keep the humidity under about 50 to 60 percent to stop mould.
- **Laundry rooms and bathrooms.** A small unit takes the water that dryers and showers put into the air.
- **Boats, caravans and holiday homes.** Closed spaces left empty collect moisture over weeks.
- **Drying out after a flood.** Large units run alongside fans while the building dries.

## Common mistakes

- **Buying by area only.** A damp 600 sq ft room can need as much as a dry 1,200 sq ft one. Always pick the dampness.
- **Comparing an old label with a new one.** The 65 F numbers are smaller for the same machine.
- **Putting it in a room with the door open to the rest of the house.** It then works on the whole house; close the door or measure the whole space.
- **Ignoring leaks.** A machine cannot keep up with water coming in through the wall; fix the source.
- **Forgetting the drain.** A bucket fills several times a day in a wet basement; use a hose.

## Questions people ask

**Is a bigger machine more expensive to run?** It uses more power when it runs, but it runs for fewer hours. A box that is too small runs non-stop and still fails.

**What humidity should it hold?** Many sources suggest 30 to 50 percent for comfort and below 60 percent to prevent mould. Check the official source.

**Does it work in a cold room?** Compressor units lose most of their capacity below about 15 C (60 F); in a cold basement a desiccant model works better.
