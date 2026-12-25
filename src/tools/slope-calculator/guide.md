---
name: Slope calculator
num: 4227
shelf: everyday
code: T1927
section: maths-calcs
title: "Slope calculator: slope, grade, angle and line equation from two points"
summary: "Type two points to get the slope, rise and run, grade percent, angle, line equation, distance and midpoint, with every step shown and a picture of the line."
status: live
ads: false
order: 4227
icon: sliders
works: offline
updated: 2026-12-08
related: [triangle-calculator, ratio-calculator, two-variable-line, drain-pipe-slope, ramp-calculator]
sources:
  - "Standard coordinate geometry (slope = rise ÷ run, point-slope form, distance and midpoint formulas). No outside rates or rules. The picture is fibub's own."
flow:
  - { icon: pencil, label: "2 points" }
  - { icon: calculator, label: "Slope" }
  - { icon: check, label: "Steps" }
---

## What it does

Type two points and the calculator gives the slope of the line through them: the rise, the run, the slope m (rise ÷ run), the grade as a percent, the angle in degrees, the ratio as "1 in N", the line equation y = mx + b, the distance between the points and their midpoint. It draws the line so you can see whether the answer looks right, and it shows every step of the working.

The same idea works for school graphs, a road or ramp, a roof or a drain: any time two heights and two distances are known. A vertical line has no slope (you cannot divide by a run of 0), and the tool says so instead of showing an error. For the triangle behind the angle, use the [[triangle-calculator]]; to scale a rise and run up or down, the [[ratio-calculator]]; and for more on the line itself, the [[two-variable-line]] tool.

## How to use it

1. Type x1 and y1 for the first point and x2 and y2 for the second. Negative numbers and decimals are fine.
2. Read the slope at the top. Positive means the line goes up to the right, negative means down.
3. Open **Show the working** to see each line of arithmetic, ready to copy into homework.
4. Press **Copy result** to paste a one-line summary. **Swap points** shows the slope does not change when you swap them.
5. Open **Convert a grade, angle or ratio** to change one form into the others: type 8.333 in the grade box, or 12 in the "1 in N" box.

## What each result means

- **Slope m**: rise ÷ run = (y2 - y1) ÷ (x2 - x1).
- **Grade**: slope × 100, the way roads and ramps are signed. A 100% grade is a 45 degree angle, not a wall.
- **Angle**: arctan of the slope, measured from flat.
- **Ratio "1 in N"**: how far across the line goes for each 1 it rises, handy for drains and ramps. 1 in 12 is a grade of 8.33%.
- **Line equation**: y = mx + b, where b is where the line crosses the y axis. A flat line is written y = c and a vertical one x = c.
- **Distance and midpoint**: the length of the straight segment between the points, and the point halfway along it.

## Worked example

Points (1, 2) and (5, 10). Rise = 10 - 2 = 8 and run = 5 - 1 = 4, so m = 8 ÷ 4 = 2. The grade is 200%, the angle is arctan(2) = 63.43°, and the ratio is 1 in 0.5. The intercept is b = 2 - 2 × 1 = 0, so the line is y = 2x. The distance is √(4² + 8²) = 8.9443 and the midpoint is (3, 6).

A wheelchair ramp at 1 in 12 is a slope of 0.0833: a grade of 8.33% and an angle of 4.76°.

## FAQs

**Why is a vertical line's slope "undefined"?** Its run is 0 and dividing by 0 has no answer. The line is still perfectly good: its equation is x = a number.

**Does the order of the points matter?** No. Swapping them flips both the rise and the run, so the slope stays the same.

**What is the difference between slope and grade?** They are the same thing written two ways: grade is the slope as a percent.

**Is 45 degrees a 45% grade?** No. 45 degrees has a slope of 1, which is a 100% grade. A 45% grade is about 24 degrees.

**Is anything sent anywhere?** No. The sums run in your browser.
