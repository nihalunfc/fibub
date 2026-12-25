---
name: Dehumidifier size
num: 4087
shelf: everyday
code: T1787
section: heating-cooling
title: "Dehumidifier size calculator: how many pints a day do I need?"
seoTitle: "Dehumidifier size calculator: pints a day for your room"
seoDescription: "Find the dehumidifier size in pints or litres a day from your room area, ceiling height and how damp it is. Editable chart, no sign-up, nothing uploaded."
summary: "Work out the dehumidifier size in pints or litres a day from the floor area, ceiling height and how damp the room is, using an AHAM-style sizing chart you can edit."
status: live
ads: false
order: 4087
icon: sliders
works: offline
updated: 2026-12-08
related: [ac-size-calculator, hvac-room-load, square-footage-calculator, heating-btu-calculator, humidifier-size]
sources:
  - "Sizing chart in the style of the AHAM and ENERGY STAR dehumidifier tables (pints per day by floor area and dampness, for an 8 ft ceiling). The numbers are fibub's editable defaults and were NOT re-opened on 2026-12-08: check the official source (energystar.gov, ahamdir.com)."
  - "The US test for the pints-per-day label changed in 2019 from 80 F to 65 F; boxes rated on the newer test show smaller numbers. The 0.7 share is a rough rule fibub uses (50 pints on the old test is about 35 on the new one); it is editable and not confirmed."
  - "Ceiling scaling (height / 8 ft), the laundry extra and the common box sizes are fibub's own rules of thumb. 1 US pint = 0.4732 litre."
flow:
  - { icon: ruler, label: "Room" }
  - { icon: sliders, label: "Dampness" }
  - { icon: calculator, label: "Pints a day" }
  - { icon: check, label: "Box size" }
---

## What it does

This calculator estimates how much water a dehumidifier must remove each day to dry a room, in US pints and litres. You give the floor area, the ceiling height and how damp the room feels, and it reads a sizing chart in the style of the AHAM and ENERGY STAR tables. Every number in the chart can be edited, and it shows the next common box size.

It is an estimate for one room, not a moisture survey. Nothing you type leaves your browser. For the cooling side of the same room, try [[ac-size-calculator]]; to find the floor area first, use [[square-footage-calculator]]; for a fuller picture of how a room gains and loses heat, see [[hvac-room-load]].

## How to use it

1. Choose feet or metres, then type the floor area and ceiling height.
2. Pick how damp the room is, from "moderately damp" (musty only on humid days) to "extremely wet" (standing water or running condensation).
3. Read the pints a day (and litres a day), then the next common box size.
4. Under More options, add extra pints for drying laundry or a shower in the room, or switch to the newer 65 degree F label if your box shows that rating.

## What each setting does

- **Floor area**: picks the row of the chart; sizes in between are worked out in a straight line between rows.
- **Ceiling height**: the chart assumes about 8 ft. Above that the figure is scaled up by height / 8 ft.
- **How damp**: picks the column. Wetter rooms need more pints because moisture keeps coming in.
- **Extra pints**: laundry hung to dry, an unvented dryer or a bathroom without a fan add moisture the chart does not know about.
- **Label test**: older boxes were rated at 80 F, newer US boxes at 65 F. The newer number is smaller for the same machine.
- **The chart**: edit any number to match a chart you trust.

## Worked example

A 1,000 sq ft basement with an 8 ft ceiling that always smells musty and has damp patches falls in the "very damp" column. The chart gives 17 pints a day, which is 8.0 litres a day. The next common size is a 20-pint box. If the ceiling were 9 ft, 17 x 9 / 8 = 19 pints. A 1,500 sq ft "wet" basement gives 26 pints, plus 5 for a laundry corner is 31, so a 35-pint box.

## FAQs

**Is bigger always better?** A box a size up is fine because it cycles off sooner, but one far too small runs all day and never gets the room dry. Fix leaks and drainage first.

**What humidity should I aim for?** Most guidance says to keep indoor air between about 30% and 50%, and below 60% to stop mould. Check the official source.

**Do I need a pump or a drain hose?** Not for sizing, but a hose or pump saves emptying a bucket every day.
