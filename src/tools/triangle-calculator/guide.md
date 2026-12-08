---
name: Triangle calculator
num: 4174
shelf: everyday
code: T1874
section: maths-calcs
status: live
ads: false
order: 4174
works: offline
updated: 2026-12-08
related: [coord-triangle, scientific-calculator, similar-triangles, trig-ratios, slope-calculator]
title: "Triangle calculator: solve any triangle from three known parts"
summary: "Find every side, angle, the area and perimeter from any three known parts (SSS, SAS, ASA, AAS or SSA), with the working and a drawing to scale."
seoTitle: "Triangle calculator: sides, angles, area, steps"
icon: compass
sources:
  - "Standard geometry: law of sines, law of cosines, angle sum 180 degrees, area = 1/2 ab sin C. No outside rates; checked against the 3-4-5 triangle and hand sums 2026-12-08. Drawings are fibub's own."
flow:
  - { icon: pencil, label: "Enter 3" }
  - { icon: compass, label: "Solve" }
  - { icon: ruler, label: "Drawing" }
  - { icon: check, label: "Steps" }
---

## What it does

Fill in any three of the six boxes (sides a, b, c and angles A, B, C), with at least one side, and the calculator finds the other three, plus the area, perimeter, height on each side, inradius and circumradius. It tells you whether the triangle is equilateral, isosceles or scalene, and whether it is acute, right or obtuse. A drawing to scale appears with every side and angle labelled, and "Show the working" gives each formula with your numbers in it.

It handles all five cases: three sides (SSS), two sides and the angle between them (SAS), two angles and a side (ASA and AAS), and two sides with an angle not between them (SSA), where two different triangles can fit. If you have corner points rather than lengths, use [[coord-triangle]]. For sines and cosines on their own try [[trig-ratios]], and for scaled copies see [[similar-triangles]].

## How to use it

1. Type three values in the boxes. Side a is opposite angle A, side b opposite B, side c opposite C. Angles are in degrees.
2. Read the solved sides, angles and facts, and look at the drawing.
3. Open the working to see which law was used.
4. Use Clear all to start again, and Decimals to change the rounding of the display.

## What each case does

- **SSS**: the law of cosines gives each angle. The two shorter sides must add to more than the longest.
- **SAS**: the law of cosines gives the third side, then the angles.
- **ASA / AAS**: the third angle is 180° minus the other two, and the law of sines gives the sides.
- **SSA**: the law of sines gives a second angle. If the angle is sharp or blunt there can be two answers, no answer or one right-angled answer; every valid triangle is shown.

## Worked example

Side a = 10, angle A = 30° and side b = 15. Then sin B = 15 × sin 30° ÷ 10 = 0.75, so B is 48.59° or 131.41°. Both fit: triangle 1 has C = 101.41° and c = 19.605 (area 73.518); triangle 2 has C = 18.59° and c = 6.376 (area 23.91). A 3-4-5 triangle gives angles 36.87°, 53.13° and 90°, area 6, and is marked right.

## FAQs

**Why can SSA give two triangles?** The side opposite the known angle can swing to meet the base in two places when it is shorter than the other known side.

**Why does it say "No triangle"?** The numbers cannot close up: for example, the sides are too short, or the angles add to 180° or more.

**Can I enter three angles?** Three angles only fix the shape, not the size, so one side is needed.

**Degrees or radians?** Degrees only.

**Is anything uploaded?** No. It runs in your browser and works offline once loaded.
