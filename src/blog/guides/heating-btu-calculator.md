---
title: "How much heat does a house need? BTU per square foot and design temperature explained"
seoTitle: "How much heat does a house need? BTU explained"
summary: "What BTU/h means, why the coldest normal night sets furnace size, how two quick sizing methods compare, and why a bigger furnace is not better."
tools: [heating-btu-calculator, hvac-room-load, insulation-calculator, electricity-cost]
updated: 2026-12-05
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
