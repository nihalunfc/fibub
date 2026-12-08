---
name: Triangle centres
num: 4203
shelf: science
code: T1903
section: geometry-and-topology
title: "Triangle centres: Euler line, nine-point circle, Fermat point and Morley's triangle (free)"
summary: "Drag the corners of a triangle and watch its centroid, circumcentre, incentre, orthocentre and many more centres move, with the Euler line, nine-point circle, Fermat point, Morley and Napoleon triangles drawn and every centre's coordinates listed. Runs in your browser."
seoTitle: "Triangle centres calculator: Euler line and more"
status: live
ads: false
order: 4203
icon: compass
works: offline
updated: 2026-12-08
related: [geometry-construction, circle-inversion, spherical-trigonometry, wallpaper-symmetry, voronoi-delaunay, equation-atlas]
sources:
  - "Centre numbers X(n) follow Clark Kimberling's Encyclopedia of Triangle Centers (faculty.evansville.edu/ck6/encyclopedia)."
  - "Euler's formula OI^2 = R(R - 2r) (1765), Feuerbach's theorem (1822), Morley's theorem (1899) and Napoleon's theorem are classical results found in Coxeter and Greitzer, Geometry Revisited. The drawings are fibub's own."
flow:
  - { icon: pointer, label: "Drag corners" }
  - { icon: compass, label: "See centres" }
  - { icon: table, label: "Read table" }
  - { icon: download, label: "PNG or CSV" }
---

## What it does

A triangle has no single "middle". Instead it has hundreds of them, each defined by a different rule: where the medians meet (the **centroid**, the balance point), where the angle bisectors meet (the **incentre**, centre of the biggest circle that fits inside), where the perpendicular bisectors of the sides meet (the **circumcentre**, centre of the circle through all three corners) and where the altitudes meet (the **orthocentre**). This page lets you drag the three corners and watch them all move at once.

Three of them always lie on one straight line, the **Euler line**, with the centroid exactly one third of the way from the circumcentre to the orthocentre. The midpoint of the circumcentre and orthocentre is the centre of the **nine-point circle**, which passes through the three side midpoints, the three altitude feet and the three midpoints between the orthocentre and each corner. Feuerbach showed that this circle touches the incircle from inside and the three excircles from outside. Add the **Fermat point** (smallest total distance to the corners), the symmedian, Gergonne, Nagel and Spieker points, and the equilateral triangles of Morley and Napoleon. Next steps: draw the construction in [[geometry-construction]], or push the circles around with [[circle-inversion]].

## How to use it

1. Pick an example or drag a corner (A, B or C) in the picture. You can also open "Type the corners" and enter exact coordinates.
2. Tick the layers you want: the Euler line, the nine-point circle, the incircle and excircles with the Feuerbach points, the Fermat point, the cevian points, Morley's trisectors or the Napoleon triangle.
3. Read the triangle facts and the table. Tap a row to highlight that centre and read what it is.
4. Download a PNG of the picture or a CSV of every centre's coordinates and barycentric coordinates.

## What each setting does

- **Euler line**: the line through the circumcentre O and orthocentre H, with G (centroid) and I (incentre) marked.
- **Nine-point circle**: the circle of radius R/2 about N, with the grey circumcircle for comparison.
- **Incircle, excircles, Feuerbach**: shows the touching points of the nine-point circle with all four circles.
- **Fermat point**: lines from the corners to the point where each pair of corners is seen at 120 degrees.
- **Symmedian, Gergonne, Nagel, Spieker**: cevians (lines from a corner) to the touch points of the incircle and excircles.
- **Morley trisectors**: the angle trisectors and the equilateral triangle they cut out.
- **Napoleon triangle**: equilateral triangles built outward on each side; their centres form an equilateral triangle centred on the centroid.

## Worked example

Take the 3-4-5 right triangle with corners A (−2, −1.5), B (2, −1.5), C (−2, 1.5). Its circumradius is R = 2.5 and its inradius r = 1. The orthocentre is the right-angle corner A, the circumcentre O is the midpoint of the hypotenuse BC at (0, 0), the centroid is (−2/3, −1/2) and the incentre is (−1, −1/2). Check Euler: OI² = 1 + 1/4 = 1.25 and R(R − 2r) = 2.5 × 0.5 = 1.25. The nine-point centre is (−1, −0.75), distance 0.25 from the incentre, which equals R/2 − r = 1.25 − 1.

## Where it breaks

- **Obtuse triangles**: once an angle passes 90 degrees, the circumcentre and orthocentre leave the triangle, and the table shows a negative barycentric coordinate. Incentre, centroid, Nagel and Spieker points always stay inside.
- **120 degrees**: the Fermat point is where the corners are seen at 120 degrees, but that is only possible while every angle is below 120. At 120 or more it is stuck on the wide corner.
- **Equilateral**: the five main centres coincide, so there is no Euler line (and no Feuerbach point, because the incircle and nine-point circle share a centre).
- **Nearly flat or collinear**: the circumradius grows without limit, then the triangle disappears and the page says so instead of showing numbers.

## FAQs

**What is a barycentric coordinate?** Weights (u, v, w) at the corners that add up to 1; the point is where the triangle would balance. A negative weight means the point is outside the triangle.

**What are the X(n) numbers?** The index of the centre in the Encyclopedia of Triangle Centers, which lists tens of thousands. This page shows 14 of the best known.

**Is Morley's theorem really true for every triangle?** Yes, for every triangle: the three points where adjacent angle trisectors meet always form an equilateral triangle with side 8R sin(A/3) sin(B/3) sin(C/3). The page checks it live.

**Why does the Fermat point matter?** It is the best place for a hub that must connect three towns with the least total road.
