---
name: Flooring calculator
num: 3138
shelf: everyday
code: T1119
section: walls-floors
title: "Flooring calculator: how much laminate, hardwood, vinyl plank or carpet?"
summary: "Work out how many boxes of laminate, hardwood or vinyl plank, or how many metres of carpet from a roll, you need for one or more rooms, including L-shapes, a waste allowance, underlay and cost."
status: live
ads: false
order: 3138
icon: ruler
works: offline
updated: 2026-12-05
related: [tile-calculator, paint-calculator, wallpaper-calculator, drywall-calculator, rug-size-calculator, countertop-calculator, renovation-budget-planner]
sources:
  - "Area is length x width for each rectangle; an L-shape is two rectangles added together. This is plain geometry."
  - "Waste allowances (5 to 10% for straight lay, 15% or more for diagonal or herringbone, extra for small or awkward rooms) are common retailer and manufacturer guidance, rounded by fibub; defaults are 10% for planks and 5% for carpet. Always follow your flooring maker's instructions and check the official source for your product."
  - "Underlay is sold in rolls, commonly 100 sq ft (about 9.3 m²); box coverage and roll width are printed on the packaging and are yours to type. 1 m = 3.28084 ft; 1 m² = 10.7639 sq ft."
flow:
  - { icon: ruler, label: "Rooms" }
  - { icon: sliders, label: "Flooring" }
  - { icon: calculator, label: "Boxes" }
  - { icon: coin, label: "Cost" }
---

## What it does

This flooring calculator adds up the floor area of one or more rooms, adds a waste allowance for cuts and mistakes, and tells you how many boxes of laminate, hardwood or vinyl plank to buy. For carpet it works out how much to order from a roll of a given width, because carpet is cut in whole strips and the roll width changes the answer.

Rooms that are not plain rectangles, such as an L-shape or a room with a bay, are entered as extra parts that are added together. It also adds underlay and, if you type prices, the cost. Nothing you type leaves your browser. For floor tiles use [[tile-calculator]]; for the walls above, [[paint-calculator]] and [[wallpaper-calculator]] help.

## How to use it

1. Choose feet or metres and the type of flooring. The waste allowance fills in for you and you can change it.
2. For boxed flooring, type the coverage printed on one box. For carpet, type the roll width.
3. Type each room's length and width. Press "Add a part" for an L-shape, or "Add a room" for another room.
4. Tick Add underlay if you need it, and type prices to see the cost. Copy the result or download a CSV for your shopping list.

## What each setting does

- **Waste allowance**: extra material for cuts, bad boards and layout. Diagonal or herringbone patterns need more.
- **Coverage per box**: boxes cover a fixed area, so the count is always rounded up to a whole box.
- **Roll width**: carpet is cut from a roll 12 ft (3.66 m) or 15 ft (4.57 m) wide. Each rectangle is fitted along whichever direction uses less roll.
- **Price**: for boxed flooring you pay for every full box, so the cost uses the area you actually buy.
- **Underlay**: area plus waste, shown as 100 sq ft rolls.

## Worked example

A 15 ft by 12 ft living room in laminate with 10% waste: 15 x 12 = 180 sq ft, plus 10% = 198 sq ft. With 20 sq ft in a box, 198 / 20 = 9.9, so buy 10 boxes (200 sq ft, 2 sq ft spare). Add underlay: 198 sq ft is 2 rolls of 100 sq ft. In carpet, 12 ft wide: the room fits in one strip 15 ft long, plus 5% is 15.75 ft, which is 189 sq ft of carpet for 180 sq ft of floor.

## FAQs

**How much extra should I buy?** About 10% for planks laid straight, more for diagonal layouts. Keep a spare box for repairs.

**Do I measure walls or the floor?** The floor, wall to wall. Measure at the longest and widest points.

**Why does carpet need more than the floor area?** It comes in a fixed width, so leftover strips are wasted.
