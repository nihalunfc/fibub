---
name: Spherical triangles
num: 3979
shelf: science
code: T1679
section: geometry-and-topology
title: "Spherical triangles: sides, angles, excess and great-circle routes on a globe (free)"
summary: "Drag three points on a globe to see great-circle sides, angles, spherical excess and area, the laws of sines and cosines, the polar triangle, and a navigation route with bearings, waypoint and rhumb line."
seoTitle: "Spherical triangle calculator and globe, online"
status: live
ads: false
order: 3979
icon: compass
works: offline
updated: 2026-12-08
related: [curved-space-plotter,four-d-viewer,vector-lab-3d,matrix-transform,equation-atlas]
sources:
  - "Formulas: the spherical laws of sines and cosines (sides and angles), Girard’s theorem (excess = area / R squared), L’Huilier’s theorem, polar triangles, and the standard great-circle bearing and distance formulas, as in Todhunter, Spherical Trigonometry, and Wolfram MathWorld, Spherical Trigonometry."
  - "Rhumb line: the Mercator (isometric latitude) method. Earth radius 6371.0088 km is the IUGG mean radius. Checked in tests/eqviz2/spherical-trigonometry.mjs against closed forms: the octant triangle (three right angles, area one eighth of the sphere), a pole plus two equator points 60 degrees apart (excess 60 degrees), the Clairaut relation, and 1 degree = 111.195 km. Distances use a sphere, not the real shape of the Earth, and can be off by up to about 0.5 percent."
flow:
  - { icon: sliders, label: "Place points" }
  - { icon: curve, label: "Read angles" }
  - { icon: compass, label: "Route" }
  - { icon: check, label: "Check laws" }
---
## What it does

A spherical triangle is three points on a sphere joined by arcs of great circles: the straight lines of a curved surface. This tool puts a globe on the page and lets you drag the three corners A, B and C (or type their latitude and longitude). It shows the three sides as arc lengths, the three corner angles, and the spherical excess: the amount by which the angles add up to more than the 180 degrees of a flat triangle. The excess times R squared is the area, which is Girard's theorem. It also checks the law of sines and both laws of cosines, draws the polar triangle, and, for any two of the points, gives navigation numbers: great-circle distance, initial and final bearing, a waypoint at any fraction of the way, and the longer constant-bearing rhumb line for comparison.

A flat map below the globe shows the same triangle with the rhumb line dashed, so you can see why the shortest route looks curved on a map. Three examples are marked "Broken": nearly opposite points (the great circle is not unique), three points on one great circle (a flat triangle with no area) and numbers that cannot form a triangle at all. To go from the sphere to other curved spaces, see the [[curved-space-plotter]]; to turn objects in 3D see [[vector-lab-3d]] and [[matrix-transform]].

## How to use it

1. Pick an example, or type a latitude and longitude for A, B and C. Latitude is north-positive, longitude is east-positive.
2. Drag the lettered dots on the globe or the map. Drag empty globe to turn it; "Centre on triangle" brings it to the front.
3. Read the sides, angles, excess and area in the table. Tick the polar triangle to see its dashed outline.
4. In the navigation card choose which two points are the start and the end, and slide the waypoint.
5. To solve a triangle from three numbers, use the solver at the bottom, then press "Draw it on the globe".

## What each setting does

- **Sphere radius R**: turns arc lengths into distances. The default is the Earth's mean radius, 6371.0088 km. Set R = 1 to see everything in radians.
- **Show the polar triangle**: draws the triangle whose corners are the poles of the three sides. Its sides are 180 degrees minus the angles of the original.
- **From / To / Waypoint**: choose the two points for the route and how far along it to place a marker (a square on the globe and map).
- **Three sides / three angles**: the solver. Three sides give the angles (law of cosines for sides). Three angles give the sides (the polar form), which a flat triangle cannot do: on a sphere the angles fix the size.

## Worked example

Take London (51.5074 N, 0.1278 W), Paris (48.8566 N, 2.3522 E) and Berlin (52.5200 N, 13.4050 E). The sides come out at 7.891, 8.378 and 3.090 degrees of arc, the angles at 70.358, 88.156 and 21.700 degrees, so the angle sum is 180.213 degrees and the excess is 0.213 degrees. With R = 6371.0088 km, the area is the excess in radians (0.00372) times R squared, about 150,900 square kilometres. For a second example, Toronto to London is 5712.5 km along the great circle, leaving on a bearing of 51.5 degrees and arriving on 114.5 degrees, while the constant-bearing rhumb line is 5992.9 km: the great circle saves about 280 km. Its midpoint is near 54.8 N, 43.3 W, well north of the straight line on a flat map.

## FAQs

**Why do the angles add up to more than 180 degrees?** Great circles bend away from a flat plane. The more of the sphere the triangle covers, the larger the excess: one eighth of a sphere has three right angles, 270 degrees in all.

**What is the polar triangle?** Each side of a triangle lies on a great circle with two poles. Choose the pole on the same side as the opposite corner for each side. The three poles form the polar triangle. Its sides are 180 degrees minus the original angles, and its angles are 180 degrees minus the original sides.

**Why does the great circle bend on a flat map?** A flat map stretches the sphere. The shortest route is straight only on the globe. A rhumb line keeps one compass bearing and is straight on a Mercator map, but it is longer unless you travel along the equator or a meridian.

**What goes wrong with opposite points?** If two points are exactly opposite (antipodes), every great circle through one passes through the other. The shortest route, the bearing and the angle at those corners are then not defined, and the tool says so.

**How accurate are the distances?** They treat the Earth as a perfect sphere. Real distances on the ellipsoid differ by up to about half a percent. Check the official source for any route that matters, such as flight or sailing plans.
