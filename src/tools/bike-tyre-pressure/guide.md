---
name: Bike tyre pressure
num: 4325
shelf: everyday
code: T2025
section: swim-cycle
title: "Bike tyre pressure calculator: psi and bar for road, gravel and mountain bikes"
summary: "Get a starting front and rear bike tyre pressure in psi and bar from rider weight, tyre width, surface and tubeless or tube. An estimate."
status: live
ads: false
order: 4325
icon: sliders
works: offline
updated: 2026-12-08
related: [bike-size-calculator, bike-gear-calculator, tyre-pressure]
sources:
  - "Idea: aim for a steady, small tyre squash; chart weights are per wheel; wider tyres, rough ground and supple tubeless casings run lower. Rene Herse Cycles, 'Tire pressure take-home' (renehersecycles.com, checked 2026-12-08), describing Frank Berto's chart (about 15% tyre drop)."
  - "The formula is fibub's own simple fit (psi = 230 x wheel weight in kg / width in mm to the power 1.5, times 0.85 gravel or 0.8 mountain bike, times 0.9 tubeless). It is not the Berto, SILCA or Rene Herse calculator and has not been compared with them; the 230 constant and the factors are fibub's choice. The maximum on your tyre and rim and your tyre maker's advice come first: check the official source. Drawings are fibub's own."
flow:
  - { icon: scale, label: "Weight" }
  - { icon: ruler, label: "Width" }
  - { icon: calculator, label: "Pressure" }
  - { icon: check, label: "Pump" }
---

## What it does

The right bike tyre pressure carries your weight without squashing so far that the rim bangs the ground, and stays soft enough to soak up bumps. Heavier riders need more air; wider tyres need less; rough ground and tubeless tyres can go lower. This page turns those into a starting pressure for the front and the rear tyre, in psi and bar.

The rear wheel carries more of the weight, so it gets more pressure than the front. You can change the split. Choose your frame size with [[bike-size-calculator]], pick gearing with [[bike-gear-calculator]], and see [[tyre-pressure]] for how air pressure moves with temperature.

## How to use it

1. Type your weight, the bike's weight and what you carry. Pick kg or lb.
2. Type the tyre width, in mm (road, gravel) or inches (mountain bike).
3. Pick the surface and whether you run tubes or tubeless.
4. Adjust the rear weight percent if you sit far back or forward.
5. Read front and rear pressure. Pump to that, ride, then change by 3 to 5 psi to suit.

## What each setting does

- **Surface**: gravel lowers the answer by 15% and mountain bike trails by 20%, to help grip and comfort.
- **Tubeless**: no tube to pinch, so the answer is 10% lower. Do not use a tube-style number on tubeless if you can help it.
- **Rear weight %**: how much of the total load sits on the rear wheel.

## Worked example

A 75 kg rider on a 9 kg bike with 2 kg of kit (86 kg), 28 mm road tyres with tubes, 55% on the rear: front 60.1 psi (4.14 bar), rear 73.4 psi (5.06 bar). On 40 mm gravel tyres, tubeless: front 26.9, rear 32.9 psi. On 58 mm mountain bike tyres, tubeless, with a 14 kg bike: front 15.4, rear 18.8 psi.

## FAQs

**Is this exact?** No. It is an estimate; riders differ in taste. Start here and adjust.

**What about rim width and casing?** They change the feel. Wide rims allow lower pressure; stiff casings need less.

**Can I go above the tyre's maximum?** Never. The maximum on the sidewall or rim is a limit, not a target.
