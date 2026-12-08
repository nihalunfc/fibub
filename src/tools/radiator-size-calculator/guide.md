---
name: Radiator size calculator
num: 4166
shelf: everyday
code: T1866
section: heating-cooling
title: "Radiator size calculator: how many watts and radiators a room needs"
seoTitle: "Radiator size calculator: watts, BTU and how many"
seoDescription: "Work out the heat a room needs in watts and BTU/h, then how many radiators you need at your real boiler or heat pump water temperature. No sign-up."
summary: "Find the heat a room needs in watts and BTU/h from its size, insulation and windows, then how many radiators you need at your real water temperature."
status: live
ads: false
order: 4166
icon: sliders
works: offline
updated: 2026-12-08
related: [heating-btu-calculator, hvac-room-load, ac-size-calculator, unit-converter]
sources:
  - "Heat need per cubic metre (35, 45 and 60 W/m3 at 21 C inside and -1 C outside), the outside-wall factors and the window U-values (single 4.8, older double 2.8, modern double 1.6, triple 0.8 W/m2K) are common trade rules of thumb NOT re-opened on 2026-12-08; check the official source and ask an installer for a proper room-by-room heat loss."
  - "Radiator output at other water temperatures uses the EN 442 form: output = catalogue output at 50 K x (mean water temperature minus room temperature, divided by 50) to the power n, with n about 1.3 for panel radiators (EN 442-2 test condition 75/65/20 C). The standard was NOT re-opened on 2026-12-08; check your radiator maker's data sheet for its own n."
flow:
  - { icon: ruler, label: "Room" }
  - { icon: calculator, label: "Heat need" }
  - { icon: sliders, label: "Water temp" }
  - { icon: check, label: "Radiators" }
---

## What it does

A radiator must replace the heat a room loses on the coldest day. This calculator estimates that heat from the room's volume, how well it is insulated, how many walls face outside and the size and type of its windows. It gives the answer in watts and in BTU/h.

Then it adjusts the radiators for the real water temperature. Catalogue outputs are measured with water at 75/65 degrees Celsius, but many boilers and nearly all heat pumps run cooler, and a cooler radiator gives out much less. Type the catalogue output and the page tells you what you really get and how many you need. It is a rule-of-thumb estimate, not a heat-loss survey. For a simpler whole-room figure see [[heating-btu-calculator]]; [[hvac-room-load]] gives a fuller load, and [[ac-size-calculator]] sizes cooling for the same room.

## How to use it

1. Type the room length, width and ceiling height (metres or feet).
2. Choose the insulation level, the number of outside walls, and the glass area and type.
3. Under More options set the room temperature you want and the coldest outside day.
4. Pick the water temperature (flow and return) your system runs at, or type your own.
5. Type the catalogue output of the radiator you like (watts at 50 K, or Delta-T 50). Read how many you need and the output each would need if you pick fewer, bigger ones.

## What each setting does

- **Insulation**: the starting heat need per cubic metre: 35 W (well insulated), 45 W (average) or 60 W (poor).
- **Outside walls**: a corner room loses more than a room in the middle of the house, so the need goes up by 10% for two outside walls and 20% for three.
- **Glass**: windows better than a modern double-glazed one cut the need, and worse ones add to it, in proportion to their area.
- **Warm-up margin**: extra percent for rooms heated only a few hours a day.
- **Flow / return**: the temperatures of the water going into and coming back from the radiator. The mean of the two, minus the room temperature, is the "excess" that drives the heat.
- **Exponent n**: how fast output falls as the excess falls. About 1.3 for panel radiators; check the data sheet.

## Worked example

A 4 m by 3.5 m living room, 2.4 m high, average insulation, one outside wall and 2 m2 of modern double glazing: 33.6 m3 x 45 W = 1,512 W, which is 5,159 BTU/h.

With 75/65 water in a 21 degree room the excess is 49 K, so a radiator keeps (49/50)^1.3 = 97.4% of its catalogue figure: a 1,000 W radiator gives 974 W and two are enough. With 55/45 water the excess is only 29 K, the factor falls to 49.3%, a 1,000 W radiator gives 493 W and you need four. A heat pump at 45/35 gives just 28% of the catalogue figure, so heat pump homes often need bigger radiators.

## FAQs

**Is this a full heat-loss calculation?** No. A proper survey adds up every wall, floor, roof and air change. This is a quick guide for choosing radiator sizes; ask an installer for heat pumps or whole houses.

**Why does my radiator say 1,000 W but feel weaker?** The catalogue figure is for very hot water, 50 K above the room. At a lower water temperature the real output is lower.

**Should I round up or down?** Up. A radiator slightly too big can be turned down with a thermostatic valve; one too small never reaches the room temperature on a cold day.

**What is BTU/h?** A unit of heat per hour used on US and many online catalogues. 1 W is 3.412 BTU/h.
