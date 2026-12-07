---
title: "How much heat does a house need? BTU per square foot and design temperature explained"
seoTitle: "How much heat does a house need? BTU explained"
summary: "What BTU/h means, why the coldest normal night sets furnace size, how two quick sizing methods compare, and why a bigger furnace is not better."
tools: [heating-btu-calculator, hvac-room-load, insulation-calculator, electricity-cost]
updated: 2026-12-07
sources:
  - "BTU per square foot by climate zone (30 for zone 1 up to 55 for zone 6) are rounded mid-points of the ranges published in common US and Canadian heating-sizing guides; there is no single official table, so treat them as a starting point. Check the official source: US Department of Energy, Furnaces and Boilers (energy.gov, checked 2026-12-05), which says to have a contractor do a proper load calculation (ACCA Manual J) rather than size by rule of thumb."
  - "The design-temperature method (volume x temperature difference x 0.05, 0.07 or 0.10 BTU/h per cubic foot per degree F for good, average and poor insulation) is fibub's own simplified heat-loss rule, chosen to land in the same range as the zone bands. Insulation factors 0.85 and 1.25 and the height scaling above 8 ft are also fibub's."
  - "Unit sizes: furnaces are sold by input BTU/h (40,000 to 140,000 in steps), efficiency is the AFUE on the label, 1 ton of heat pump capacity = 12,000 BTU/h, and 1 W = 3.41214 BTU/h."
---

When a furnace or heat pump quote arrives, it is full of numbers: 60,000 BTU, 96% AFUE, 4 tons. They all describe one thing, how fast the system can put heat back into a house that is losing it to the cold outside. This guide explains where that heat-loss number comes from, why the coldest normal night of the year sets it, and how two quick methods compare on the same home. The heating BTU calculator does these estimates in feet or metres. It is a planning check, not a replacement for a contractor's room-by-room load calculation. For that level of detail start with [[hvac-room-load]]; to see how better insulation would cut the number, use the [[insulation-calculator]]; and to price the heat once you know it, [[electricity-cost]].

## What it is

A house loses heat through its walls, roof, windows and gaps all the time. The colder it is outside, the faster it goes. The heating system has to match that loss on a cold night, or the house cools.

**BTU/h** (British thermal units per hour) is the rate of heat. One watt is 3.412 BTU/h, so 1 kW is about 3,412 BTU/h. Heat pumps are sold in **tons**: 1 ton = 12,000 BTU/h.

The **design temperature** is the coldest night you expect in a normal winter, not the record low. Systems are sized for it, because sizing for a once-a-decade cold snap would leave the unit oversized the rest of the time.

The calculator offers two quick methods:

- **By climate zone**: area × BTU/h per square foot, from 30 in the mildest zone to 55 in the coldest, times 0.85 for good insulation or 1.25 for poor. Ceilings above 8 ft scale it up by height ÷ 8.
- **By temperature difference**: volume (ft³) × (indoor − outdoor temperature, °F) × a leakiness factor of 0.05, 0.07 or 0.10 BTU/h per ft³ per °F for good, average or poor insulation.

A gas furnace is labelled by **input**. Its **AFUE** is the share of fuel that becomes heat, so input = heat needed ÷ AFUE.

## How to use it

1. Choose feet or metres, type the ceiling height and pick the insulation level.
2. Choose a climate zone, or switch to typing your own design temperature and the indoor temperature you want.
3. Type the floor area as one "Whole home" row, or add a row per room to see each room's share.
4. Read the heat needed in BTU/h, kW and tons, and the next common heat pump size.
5. Type your furnace's AFUE to see the input it should have and the next common furnace size.

## A worked example

A 110 m² bungalow with 2.7 m ceilings and average insulation, in a town where the coldest normal night is −20 °C. The family keeps it at 21 °C.

- Floor area: 110 × 10.7639 = 1,184 sq ft. Height: 2.7 m = 8.86 ft. Volume: about 10,488 ft³.
- Temperature difference: 41 °C, which is 73.8 °F.
- Heat needed: 10,488 × 73.8 × 0.07 ≈ **54,183 BTU/h**, which is **15.88 kW** or **4.52 tons**.
- A 96% AFUE furnace needs 54,183 ÷ 0.96 = **56,441 BTU/h** of input, so the next common size is **60,000 BTU/h**. A heat pump would be the next size up from 4.52, which is **5 tons**.

The zone method for the same house, using the coldest zone (55 BTU/h per sq ft) and the 8.86 ÷ 8 = 1.107 height factor, gives **72,108 BTU/h**. That is a third higher than the temperature method, which is why the tool shows its method and why a proper load calculation matters. With good insulation the temperature method drops to 38,702 BTU/h; with poor insulation it rises to 77,405.

## Checked with the tools

These numbers came from the calculator's own `heatNeed()`, `furnaceInput()`, `nextUp()` and `toKw()` (`src/lib/everyday/heatbtu.ts`), run with Node: temperature mode with average insulation gave 54,183 BTU/h (15.88 kW, 4.52 tons), furnace input 56,441 rounding up to 60,000, and a 5-ton heat pump; zone 6 gave 72,108 BTU/h; good and poor insulation gave 38,702 and 77,405 BTU/h.

The chart keeps the same house and moves only the design temperature, for all three insulation levels.

<!-- fig:design -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Kept at 21 °C, the house needs 54,183 BTU/h at −20 °C with average insulation, 38,702 with good and 77,405 with poor; at −40 °C average insulation needs 80,614." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Heat a 110 m² bungalow needs on the coldest normal night</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Heat a 110 m² bungalow needs on the coldest normal night</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="202" y2="202" style="stroke:var(--line)"/><text x="52" y="206" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="162" y2="162" style="stroke:var(--line)"/><text x="52" y="166" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="82" y2="82" style="stroke:var(--line)"/><text x="52" y="86" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">-40</text><line x1="166.4" x2="166.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="166.4" y="259" text-anchor="middle" style="fill:var(--muted)">-30</text><line x1="274.9" x2="274.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="274.9" y="259" text-anchor="middle" style="fill:var(--muted)">-20</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">-10</text><line x1="491.8" x2="491.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="491.8" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Outdoor design temperature (°C)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Heat needed (thousand BTU/h)</text><line x1="274.9" x2="274.9" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="278.9" y="62" text-anchor="start" style="fill:var(--muted)">−20 °C</text><path d="M58 57.7L68.8 60.8L79.7 63.8L90.5 66.8L101.4 69.8L112.2 72.8L123.1 75.9L133.9 78.9L144.8 81.9L155.6 84.9L166.4 88L177.3 91L188.1 94L199 97L209.8 100L220.7 103.1L231.5 106.1L242.4 109.1L253.2 112.1L264 115.1L274.9 118.1L285.7 121.2L296.6 124.2L307.4 127.2L318.3 130.2L329.1 133.2L340 136.3L350.8 139.3L361.6 142.3L372.5 145.3L383.3 148.4L394.2 151.4L405 154.4L415.9 157.4L426.7 160.4L437.6 163.5L448.4 166.5L459.2 169.5L470.1 172.5L480.9 175.6L491.8 178.6L502.6 181.6L513.5 184.6L524.3 187.6L535.2 190.7L546 193.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 113L68.8 115.1L79.7 117.2L90.5 119.4L101.4 121.5L112.2 123.6L123.1 125.7L133.9 127.8L144.8 129.9L155.6 132L166.4 134.2L177.3 136.3L188.1 138.4L199 140.5L209.8 142.6L220.7 144.7L231.5 146.8L242.4 149L253.2 151.1L264 153.2L274.9 155.3L285.7 157.4L296.6 159.5L307.4 161.6L318.3 163.8L329.1 165.9L340 168L350.8 170.1L361.6 172.2L372.5 174.3L383.3 176.4L394.2 178.6L405 180.7L415.9 182.8L426.7 184.9L437.6 187L448.4 189.1L459.2 191.2L470.1 193.4L480.9 195.5L491.8 197.6L502.6 199.7L513.5 201.8L524.3 203.9L535.2 206L546 208.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 149.9L68.8 151.4L79.7 152.9L90.5 154.4L101.4 155.9L112.2 157.4L123.1 158.9L133.9 160.4L144.8 162L155.6 163.5L166.4 165L177.3 166.5L188.1 168L199 169.5L209.8 171L220.7 172.5L231.5 174L242.4 175.6L253.2 177.1L264 178.6L274.9 180.1L285.7 181.6L296.6 183.1L307.4 184.6L318.3 186.1L329.1 187.6L340 189.1L350.8 190.7L361.6 192.2L372.5 193.7L383.3 195.2L394.2 196.7L405 198.2L415.9 199.7L426.7 201.2L437.6 202.7L448.4 204.2L459.2 205.7L470.1 207.3L480.9 208.8L491.8 210.3L502.6 211.8L513.5 213.3L524.3 214.8L535.2 216.3L546 217.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:2 3"/><text x="74" y="40" style="fill:var(--muted)">Poor insulation</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">Average</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text x="284.4" y="40" style="fill:var(--muted)">Good</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The worked-example bungalow (110 m², 2.7 m ceilings, kept at 21 °C) through the tool's heatNeed() in temperature mode, for design temperatures from −40 to +5 °C. The heat needed rises in a straight line with the gap between inside and outside. A rule of thumb, not a Manual J load calculation.</figcaption></figure>
<!-- /fig:design -->

## Where it is used

- **Replacing a furnace.** Checking whether the old unit was oversized before buying the same size again.
- **Switching to a heat pump.** Seeing roughly what capacity you need at your design temperature, then asking for the maker's cold-weather output.
- **Basement and extension work.** Estimating the extra heat a finished room adds.
- **Energy upgrades.** Comparing the heat needed before and after insulating.
- **Teaching building science.** The temperature-difference method shows heat loss growing in a straight line with the gap between inside and out.

## Common mistakes

- **Sizing for the record cold.** Use the coldest normal night; backup heat covers rare extremes.
- **Mixing output and input.** Heat needed is output; furnaces are sold by input. Divide by AFUE.
- **Trusting one rule of thumb.** The two methods can differ by a third. Use them to check a quote, not to replace a load calculation.
- **Ignoring ceiling height.** A room with 3 m ceilings holds about a quarter more air than one with 2.44 m ceilings.
- **Assuming bigger is safer.** An oversized unit runs in short bursts, which is less comfortable and wears it faster.

## Questions people ask

**How many watts per square metre is that?** In the example, 15,880 W ÷ 110 m² is about 144 W per m² at the design temperature.

**Does a heat pump give its rated tons when it is very cold?** Usually less. Check the maker's table at your design temperature.

**Why does insulation change the answer so much?** It changes how fast heat escapes for every degree of difference, which multiplies through the whole sum.
