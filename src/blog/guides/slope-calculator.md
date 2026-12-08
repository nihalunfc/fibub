---
title: "Slope, grade and angle: what they mean and how they convert"
summary: "Slope, grade percent, angle and 1 in N all describe steepness. See how they relate, why 45 degrees is a 100% grade and how two points give a line."
tools: [slope-calculator, triangle-calculator, ratio-calculator, two-variable-line]
updated: 2026-12-08
sources:
  - "Standard coordinate geometry (slope = rise ÷ run, point-slope form, distance and midpoint formulas), no outside rates or rules."
---

Steepness is described in four different ways depending on who you ask: a maths teacher says slope, a road sign says grade, a surveyor says degrees and a plumber says "1 in 50". They are all the same number wearing different clothes. This article explains how they connect, and the slope calculator on fibub does the arithmetic from two points. If you want the triangle behind an angle, try the [[triangle-calculator]]; to scale a rise and run to a new size, the [[ratio-calculator]]; and to explore the line's equation, the [[two-variable-line]] tool.

## What it is

Pick any two points on a straight line. Going from the first to the second you move across by a **run** and up by a **rise** (down is a negative rise). The **slope** is

m = rise ÷ run = (y2 - y1) ÷ (x2 - x1)

and it is the same for any two points on that line, which is exactly what makes it a straight line. The other forms are conversions of m:

- **Grade (%)** = m × 100. A road with a 6% grade climbs 6 units for every 100 across.
- **Angle** = arctan(m), the angle from flat. m = 1 is 45 degrees.
- **1 in N** = 1 ÷ m. A drain falling 1 in 50 drops 1 unit every 50.
- **Line equation** y = mx + b, where b = y1 - m × x1 is where the line crosses the y axis.

Two special lines: a flat line has m = 0, and a vertical line has a run of 0, so its slope is undefined (you cannot divide by zero). Its equation is just x = a number.

## How to use it

1. Type the two points as x1, y1 and x2, y2.
2. Read m, the grade, the angle and the ratio.
3. Open the working to see each step and copy the one-line summary.
4. Use the converter box when you already know a grade, an angle or a "1 in N" and want the others.
5. Swap the points if you like: the answer must not change.

## A worked example

Points (-2, 7) and (4, 1). Rise = 1 - 7 = -6 and run = 4 - (-2) = 6, so m = -1: the line falls at 45 degrees, a grade of -100%. The intercept is b = 7 - (-1)(-2) = 5, so y = -x + 5. The distance is √(6² + 6²) = 8.485 and the midpoint is (1, 4).

A road example: it rises 3.2 m over 80 m of horizontal distance. m = 0.04, so the grade is 4% (1 in 25) and the angle is 2.29 degrees.

## Checked with the tools

The chart is made by the same maths as the calculator (`fromAngle()` in `src/lib/everyday/slope-calculator.ts`). The code gives 8.75% at 5 degrees, 17.63% at 10 degrees, 57.74% at 30 degrees and exactly 100% at 45 degrees; 1 in 12 is 8.33% and 4.76 degrees. The grey line shows what you would get if grade simply equalled angle: it is close below about 10 degrees and then quickly wrong.

<!-- fig:grade -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Grade is 17.63% at 10 degrees, 57.74% at 30 degrees and 100% at 45 degrees; the two lines agree only for gentle slopes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Grade (%) for each angle</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Grade (%) for each angle</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0°</text><line x1="166.4" x2="166.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="166.4" y="269" text-anchor="middle" style="fill:var(--muted)">10°</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">20°</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">30°</text><line x1="491.8" x2="491.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="491.8" y="269" text-anchor="middle" style="fill:var(--muted)">40°</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Angle (degrees)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Grade (%)</text><path d="M58 252L112.2 234.3L166.4 216.4L220.7 197.9L274.9 178.5L329.1 157.8L383.3 135.4L437.6 110.6L491.8 82.5L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L112.2 241.9L166.4 231.8L220.7 221.7L274.9 211.6L329.1 201.5L383.3 191.4L437.6 181.3L491.8 171.2L546 161.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Real grade = 100 × tan(angle)</text><line x1="292.8" x2="304.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="308.8" y="40" style="fill:var(--muted)">If grade equalled angle</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From slope() and fromAngle() in the slope calculator code. For gentle slopes grade and angle look alike (5 degrees is 8.75%) but they drift apart fast: 30 degrees is 57.74%, and 45 degrees is a 100% grade.</figcaption></figure>
<!-- /fig:grade -->

## Where it is used

- **Maths and science classes**: gradient of a graph, rate of change, speed from a distance-time line.
- **Roads and paths**: signs show grade; a 10% grade is steep for lorries.
- **Roofs and drains**: roof pitch such as 6 in 12 is a 50% slope; drains are often 1 in 50 (2%).
- **Ramps and stairs**: access ramps use 1 in 12 (see the [[ramp-calculator]]).
- **Skiing and cycling**: hill climbs quote grade, trails quote degrees.

## Common mistakes

- **Mixing up rise and run.** Rise is vertical, run is horizontal, and the slope is rise over run, never the reverse.
- **Subtracting in different orders.** Take both differences in the same order (point 2 minus point 1 for both).
- **Treating percent as degrees.** A 45% grade is about 24 degrees; 45 degrees is 100%.
- **Dividing by a zero run.** Two points with the same x give a vertical line with no slope.
- **Dropping the sign.** A negative slope means the line falls to the right.

## Questions people ask

**Can a slope be more than 100%?** Yes. Steeper than 45 degrees is more than 100%, and a vertical line is infinite.

**How do I get the angle on a calculator?** Take arctan (tan with a minus 1) of the slope.

**Is gradient the same as slope?** Yes, it is the same number.
