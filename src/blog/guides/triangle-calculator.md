---
title: "How to solve a triangle: law of sines, law of cosines and the ambiguous case"
seoTitle: "Solve a triangle: sines, cosines, ambiguous case"
summary: "How to find every side and angle from three known parts, which law to use for SSS, SAS, ASA, AAS and SSA, and why SSA sometimes gives two triangles."
tools: [triangle-calculator, coord-triangle, trig-ratios, similar-triangles]
updated: 2026-12-08
sources:
  - "Standard geometry: law of sines, law of cosines, angle sum 180 degrees, area = 1/2 ab sin C. No outside rates or rules."
---

A triangle has six measurements, three sides and three angles, and knowing any three (with at least one side) usually fixes the other three. Surveyors, builders, students and navigators all need this. The method depends on which three you know. If your triangle is given by corner points, start with [[coord-triangle]]; for what sine, cosine and tangent mean, see [[trig-ratios]]; and to scale a solved triangle up or down use [[similar-triangles]].

## What it is

Label the corners A, B and C, and call the side opposite each corner a, b and c. Three facts do almost all the work.

- **Angle sum**: A + B + C = 180°.
- **Law of sines**: a ÷ sin A = b ÷ sin B = c ÷ sin C. Use it when you know a side and the angle opposite it.
- **Law of cosines**: c² = a² + b² − 2ab cos C. Use it when you know two sides and the angle between them, or all three sides.

The five cases are named by what you know. **SSS**: three sides. **SAS**: two sides and the angle between them. **ASA** and **AAS**: two angles and a side. **SSA**: two sides and an angle that is not between them, which is the tricky one. Three angles alone (AAA) only give the shape, never the size, so a triangle cannot be fully solved from them.

Once solved, the area is ½ × a × b × sin C, the perimeter is a + b + c, and the height on a side is twice the area divided by that side.

## How to use it

1. Decide which three parts you know and enter them in the matching boxes (side a is opposite angle A).
2. Read the solved sides and angles, and compare the drawing with what you expected.
3. Check the working: it names the law used and shows your numbers in it.
4. If two triangles appear, decide which fits your problem, for example by whether the angle you want is sharp or blunt.
5. Use the area, perimeter, inradius (the largest circle inside) and circumradius (the circle through all three corners) if you need them.
6. Copy the result for your notes.

## A worked example

Take a = 10, angle A = 30° and b = 15. This is SSA. The law of sines gives sin B = 15 × sin 30° ÷ 10 = 0.75. Two angles have a sine of 0.75: **B = 48.59°** and **B = 131.41°** (180° minus the first).

- **Triangle 1**: C = 180 − 30 − 48.59 = 101.41°, c = 10 × sin 101.41° ÷ sin 30° = **19.605**, area 73.518.
- **Triangle 2**: C = 180 − 30 − 131.41 = 18.59°, c = **6.376**, area 23.91.

Both really exist, because the side b = 15 can swing to meet the base in two places. A simpler check: sides 3, 4 and 5 give cos A = (16 + 25 − 9) ÷ 40 = 0.8, so A = 36.87°, then B = 53.13° and C = 90°, area 6. It is a right triangle.

## Checked with the tools

All numbers above were produced by the calculator's own code (`src/lib/everyday/triangle-calculator.ts`): `solve()` handled the 3-4-5 triangle as SSS and gave both SSA triangles for a = 10, A = 30°, b = 15. The chart fixes a = 10 and A = 30° and tries every b from 2 to 24 in steps of 0.5, plotting the third side c of each triangle that fits.

<!-- fig:ssa -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With a = 10 and A = 30 degrees: b up to 10 gives one triangle (18 of the 45 values tried, including b = 20), b above 10 and below 20 gives two (19 values), and b above 20 gives none (8 values)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Third side c when a = 10 and A = 30 degrees</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Third side c when a = 10 and A = 30 degrees</text><line x1="58" x2="546" y1="246.6" y2="246.6" style="stroke:var(--line)"/><text x="52" y="250.6" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="200.1" y2="200.1" style="stroke:var(--line)"/><text x="52" y="204.1" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="153.7" y2="153.7" style="stroke:var(--line)"/><text x="52" y="157.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="107.2" y2="107.2" style="stroke:var(--line)"/><text x="52" y="111.2" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="60.8" y2="60.8" style="stroke:var(--line)"/><text x="52" y="64.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="410.4" x2="410.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="410.4" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">The other known side b</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Third side c</text><line x1="546" x2="546" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="550" y="62" text-anchor="start" style="fill:var(--muted)">b = 20: one right triangle</text><circle cx="58" cy="138.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="71.6" cy="134.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="85.1" cy="130.6" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="98.7" cy="127" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="112.2" cy="123.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="125.8" cy="119.9" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="116.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="152.9" cy="113" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="166.4" cy="109.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="106.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="193.6" cy="103.2" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="207.1" cy="100.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="220.7" cy="97.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="234.2" cy="94.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="247.8" cy="91.2" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="261.3" cy="88.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="274.9" cy="85.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="288.4" cy="83" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="80.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="315.6" cy="78.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="329.1" cy="75.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="342.7" cy="73.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="356.2" cy="71.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="369.8" cy="69.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="383.3" cy="67.6" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="396.9" cy="65.9" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="410.4" cy="64.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="63.2" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="437.6" cy="62.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="451.1" cy="61.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="60.9" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="478.2" cy="60.8" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="491.8" cy="61.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="62.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="518.9" cy="64.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="532.4" cy="69.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="85.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="288.4" cy="241.2" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="235.7" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="315.6" cy="230.1" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="329.1" cy="224.4" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="342.7" cy="218.5" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="356.2" cy="212.6" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="369.8" cy="206.5" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="383.3" cy="200.3" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="396.9" cy="193.9" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="410.4" cy="187.4" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="424" cy="180.6" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="437.6" cy="173.6" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="451.1" cy="166.3" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="464.7" cy="158.8" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="478.2" cy="150.8" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="491.8" cy="142.3" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="505.3" cy="133" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="518.9" cy="122.7" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="532.4" cy="110.3" r="2.6" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">First triangle</text><circle cx="189.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="200.8" y="40" style="fill:var(--muted)">Second triangle</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>For each b from 2 to 24, solve() finds every triangle that fits. Up to b = 10 there is one dot per b (one triangle); between 10 and 20 there are two dots (the ambiguous case, a sharp and a blunt angle B); at b = 20 the triangle is right-angled; above 20 there are no dots because no triangle closes.</figcaption></figure>
<!-- /fig:ssa -->

With b from 2 to 10 there is a single triangle. From just above 10 up to 19.5 there are two, and the second one has a much shorter c. At b = 20 the two merge into one right triangle (B = 90°), because 20 × sin 30° ÷ 10 = 1. Beyond 20, sin B would exceed 1, so no triangle exists at all. The side opposite the known angle is the "reach" that must be long enough to touch the base.

## Where it is used

- **Surveying.** Distances across rivers or hills come from a measured baseline and two angles (ASA).
- **Building.** Roof pitch, braces and rafters are triangles with known sides.
- **Navigation.** Bearings and distances form triangles, solved with the law of cosines.
- **Design and 3D modelling.** Meshes are made of triangles whose angles and areas matter.
- **School geometry.** Exam questions use all five cases.

## Common mistakes

- **Mixing up which angle is opposite which side.** Side a is opposite A, never next to it.
- **Using the law of sines for SAS.** The known angle is not opposite a known side, so use the law of cosines first.
- **Missing the second SSA answer.** When the known angle is sharp and the opposite side is shorter than the other known side, check for a blunt B.
- **Using radians.** Calculator and page work in degrees; set your own calculator the same way.
- **Rounding mid-way.** Keep extra digits until the last step.

## Questions people ask

**Why can two sides and an angle fail to make a triangle?** If the side opposite the angle is too short to reach the base, the sine you need is above 1, which is impossible.

**Can a triangle have two right angles or two obtuse angles?** No, the three angles add to exactly 180°.

**Are SSA triangles always ambiguous?** No. If the known angle is 90° or more, or the opposite side is at least as long as the other known side, there is at most one triangle.
