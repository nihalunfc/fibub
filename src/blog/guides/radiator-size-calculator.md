---
title: "Why radiators give less heat on low water temperature"
seoTitle: "Why radiators give less heat on low water temperature"
summary: "Why a 1,000 W radiator rarely gives 1,000 W, how room heat loss is estimated and how a cooler boiler or heat pump changes how many radiators you need."
tools: [radiator-size-calculator, heating-btu-calculator, hvac-room-load, ac-size-calculator]
updated: 2026-12-08
sources:
  - "Heat need per cubic metre (35, 45 and 60 W/m3 at 21 C inside and -1 C outside), outside-wall factors and window U-values (single 4.8, older double 2.8, modern double 1.6, triple 0.8 W/m2K) are common trade rules of thumb NOT re-opened on 2026-12-08; check the official source and ask an installer for a proper heat loss."
  - "Radiator output at other water temperatures uses the EN 442 form: catalogue output at 50 K x (excess / 50) to the power n, n about 1.3 for panel radiators; the standard was NOT re-opened on 2026-12-08, so check the maker's data sheet."
---

You buy a radiator labelled 1,000 W, fit it on a modern low-temperature system, and the room never warms up. The label is not wrong; it is measured under conditions your system does not use. This guide explains where the heat a room needs comes from, why radiator output falls so fast as the water cools, and how to pick a number of radiators that will really do the job. To try your own room, use the [[radiator-size-calculator]]; [[heating-btu-calculator]] gives a quicker single figure, [[hvac-room-load]] a fuller load, and [[ac-size-calculator]] covers cooling.

## What it is

A room keeps its temperature when the heat coming in equals the heat leaking out through walls, windows, roof, floor and draughts. On the coldest day of the year the leak is biggest, so that day sets the size. Quick methods multiply the room's volume by a number of watts per cubic metre, which depends on how well it is insulated, then adjust for the number of outside walls and for windows.

A radiator gives out heat in proportion to how much hotter its water is than the room. The industry rates every radiator at a **Delta-T of 50 K**: water at 75 degrees going in and 65 coming out, in a 20 degree room, so the mean water is 70 and 50 degrees above the room (EN 442). Output at any other condition is:

output = catalogue output x (excess / 50) ^ n

where excess is the mean of flow and return minus the room temperature, and n is about 1.3 for panel radiators. The curve is steeper than a straight line, so a small drop in water temperature costs a lot of heat.

## How to use it

1. Enter the room length, width and height, the insulation level and the outside walls.
2. Add the glass area and type, and the coldest outside day for your area.
3. Pick the water temperature your boiler or heat pump will really run at.
4. Type the catalogue output (at 50 K) of the radiator you like.
5. Read the heat need, the real output of one radiator and how many you need; the list shows what each radiator must be rated if you prefer fewer, bigger ones.

## A worked example

A 3 m by 3 m bedroom, 2.4 m high, has poor insulation (60 W per cubic metre), two outside walls and 3 m2 of older double glazing. The coldest day is -3 degrees and you want 20, so the difference is 23 K. The base is 21.6 m3 x 60 x 23/22 = 1,355 W; two outside walls add 10%, 135 W; the older glass adds 3 m2 x (2.8 - 1.6) x 23 = 83 W. Total: 1,573 W, which is 5,368 BTU/h.

Now use 800 W radiators (rated at 50 K). On 55/45 water the mean is 50 and the excess is 30 K: (30/50)^1.3 = 0.515, so each gives 412 W and you need four. On 70/50 water the excess is 40 K, the factor is 0.748, each gives 599 W and three do the job.

## Checked with the tools

The numbers above come from the tool's own code, `src/lib/everyday/radiator-size-calculator.ts`, run in Node: `heatNeed()` gave 1,573 W, and `correction()` gave 0.515 and 0.748. The chart runs `correction()` over a range of water temperatures for a 21 degree room.

<!-- fig:dt -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="In a 21 degree room a radiator on 75/65 water keeps 97% of its catalogue output, on 70/50 water 72%, on 55/45 water 49% and on 45/35 water 28%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of catalogue output by water temperature</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of catalogue output by water temperature</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="267.1" x2="267.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="267.1" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Mean water temperature above the room (K)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Output (% of catalogue)</text><line x1="532.1" x2="532.1" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="528.1" y="62" text-anchor="end" style="fill:var(--muted)">75/65</text><line x1="392.6" x2="392.6" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="388.6" y="76" text-anchor="end" style="fill:var(--muted)">70/50</text><line x1="253.2" x2="253.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="249.2" y="90" text-anchor="end" style="fill:var(--muted)">55/45</text><line x1="113.8" x2="113.8" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="109.8" y="104" text-anchor="end" style="fill:var(--muted)">45/35</text><path d="M58 225.6L75.4 220.5L92.9 215.3L110.3 210L127.7 204.5L145.1 199L162.6 193.4L180 187.7L197.4 181.8L214.9 175.9L232.3 169.9L249.7 163.9L267.1 157.7L284.6 151.5L302 145.2L319.4 138.8L336.9 132.4L354.3 125.9L371.7 119.3L389.1 112.6L406.6 105.9L424 99.1L441.4 92.3L458.9 85.4L476.3 78.4L493.7 71.4L511.1 64.3L528.6 57.2L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 219.7L75.4 214.4L92.9 209L110.3 203.6L127.7 198.1L145.1 192.5L162.6 186.8L180 181.1L197.4 175.4L214.9 169.5L232.3 163.7L249.7 157.7L267.1 151.7L284.6 145.7L302 139.6L319.4 133.5L336.9 127.3L354.3 121.1L371.7 114.8L389.1 108.5L406.6 102.2L424 95.8L441.4 89.3L458.9 82.9L476.3 76.4L493.7 69.8L511.1 63.3L528.6 56.6L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 230.9L75.4 226L92.9 220.9L110.3 215.8L127.7 210.4L145.1 205L162.6 199.4L180 193.7L197.4 187.9L214.9 181.9L232.3 175.9L249.7 169.7L267.1 163.4L284.6 157L302 150.5L319.4 144L336.9 137.3L354.3 130.5L371.7 123.6L389.1 116.6L406.6 109.6L424 102.4L441.4 95.2L458.9 87.9L476.3 80.4L493.7 73L511.1 65.4L528.6 57.7L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">n = 1.3</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="150.4" y="40" style="fill:var(--muted)">n = 1.2</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="226.8" y="40" style="fill:var(--muted)">n = 1.4</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Output as a share of the catalogue figure (rated at 50 K above the room), from correction() in src/lib/everyday/radiator-size-calculator.ts. The dotted vertical lines are the four water temperature presets in a 21 degree room; the dashed curves show how the answer moves if the radiator has a different exponent n.</figcaption></figure>
<!-- /fig:dt -->

## Where it is used

- **Swapping a boiler for a heat pump.** Flow temperatures fall from 70 or more to 45 or 55, so the old radiators give a half or less of their label; some must be replaced by bigger ones.
- **Condensing boilers.** They save most fuel when the return water is cool, which is why 70/50 or lower is common.
- **Adding a room or loft conversion.** A quick heat need shows if the existing radiator is enough.
- **Choosing between sizes.** A radiator one size up costs little and gives room to turn the water temperature down later.

## Common mistakes

- **Using the label as the real output.** Work out the output at your own water temperature.
- **Forgetting the coldest day.** Sizing for an average winter day leaves the room cold in a freeze.
- **Counting only the floor area.** A tall room, a corner room or one with big old windows needs more.
- **Rounding down.** A radiator slightly too big is easily turned down; one too small cannot catch up.
- **Treating this as a heat-loss survey.** It is a guide; a heat pump needs a proper survey.

## Questions people ask

**Do bigger radiators save energy?** On their own, no. But a larger radiator can keep a room warm with cooler water, which lets a boiler or heat pump work more efficiently.

**Why does n differ between radiators?** Convectors, panels with fins and column radiators lose heat by different mixes of radiation and air movement. The maker's data sheet gives the right value; 1.3 is common for panels.

**Is a towel rail the same?** Not quite. Its output is lower for its size and the figure is often quoted at a different test condition, so check the sheet.
