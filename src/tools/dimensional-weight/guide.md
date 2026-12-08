---
name: Dimensional weight
num: 3528
shelf: money
code: T1428
section: shopping
title: "Dimensional weight calculator: volumetric and chargeable weight for parcels"
summary: "Work out the volumetric weight and the chargeable weight of one or more boxes from their size and real weight, with an editable divisor, cm or inches, kg or pounds."
status: live
ads: false
order: 3528
icon: scale
works: offline
updated: 2026-12-07
related: [moving-box-calculator, luggage-size-checker, pallet-planner]
sources:
  - "Volumetric weight = length x width x height / divisor; chargeable weight is the greater of that and the actual weight. The divisors 5000 and 6000 cm³ per kg and 139 and 166 in³ per lb are common published examples (for instance in courier and airline cargo guides); every carrier sets its own and changes it, so check the official source of your carrier. Checked 2026-12-07."
flow:
  - { icon: ruler, label: "Box size" }
  - { icon: scale, label: "Weight" }
  - { icon: calculator, label: "Divisor" }
  - { icon: coin, label: "Charged" }
---

## What it does

Couriers and airlines charge for the space a parcel takes up, not only for how heavy it is. A big, light box of cushions can cost more to send than a small, heavy one. The carrier works out a volumetric weight from the box size and charges the larger of that and the real weight. This tool does the sum for one box or several.

You choose centimetres or inches, kilograms or pounds, and a divisor. The divisors in the list are only common examples, and carriers differ, so type in the number your carrier publishes. You can then see which boxes are charged by size and which by weight, and whether a smaller box would save money. For packing, see [[moving-box-calculator]], for bags [[luggage-size-checker]], and for big loads [[pallet-planner]].

## How to use it

1. Pick the units for sizes and weights.
2. Choose a common divisor or type your carrier's.
3. Enter length, width, height, real weight and the number of identical boxes. Add a row for each different box.
4. Read the chargeable weight per box and in total. Copy results to paste into a quote.

## What each setting does

- **Divisor**: how many cubic centimetres (or cubic inches) count as one kilogram (or pound). A smaller divisor makes the same box heavier to charge.
- **Round up**: many carriers round each parcel up to the next half kilo or whole unit. Pick the step your carrier uses.
- **Boxes**: how many identical boxes. Each is charged on its own.

## Worked example

A box measures 50 x 40 x 30 cm and weighs 8 kg. Volume = 60,000 cm³. With a divisor of 5,000 the volumetric weight is 12 kg. That is more than 8 kg, so the carrier charges 12 kg. With a divisor of 6,000 it is 10 kg. If the same box held 20 kg of books, the real weight would win and you would pay for 20 kg.

## FAQs

**Which divisor should I use?** The one your carrier publishes in its rate guide or terms. The ones in the list are examples only.

**Do I measure inside or outside the box?** Outside, at the longest point of each side, including any bulge.

**Can I mix units?** Yes. Sizes in centimetres work with an inches-per-pound divisor, and the tool converts.

**Why is my quote different?** Carriers may add rounding, minimum charges or fuel surcharges. Check the official source before you ship.
