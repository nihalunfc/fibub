---
name: Circle inversion
num: 3934
shelf: science
code: T1610
section: geometry-and-topology
title: "Circle inversion: see lines turn into circles, Apollonian gaskets, Steiner chains and Ford circles (free)"
summary: "Drag a shape and see its image under inversion in a circle: lines and circles swap, angles are kept. Also Apollonian gaskets from Descartes' theorem, Steiner chains that close or fail to, Pappus chains and Ford circles."
seoTitle: "Circle inversion: lines to circles, gaskets and chains"
status: live
ads: false
order: 3934
icon: orbit
works: offline
updated: 2026-12-08
related: [poincare-disk, conformal-maps, complex-plotter, equation-atlas, function-grapher, continued-fractions, projective-geometry, geodesic-domes]
sources:
  - "Inversion in a circle: H. S. M. Coxeter, Introduction to Geometry (2nd ed., 1969), chapter 6; D. Pedoe, Geometry: A Comprehensive Course (1970)."
  - "Descartes' circle theorem: R. Descartes' letter to Princess Elisabeth of Bohemia (1643); F. Soddy, The Kiss Precise, Nature 137 (1936); complex form: J. C. Lagarias, C. L. Mallows and A. R. Wilks, Beyond the Descartes circle theorem, American Mathematical Monthly 109 (2002). Integer gaskets: R. L. Graham et al., Apollonian circle packings, J. Number Theory 100 (2003). Dimension of the gasket, about 1.3057: C. T. McMullen, Hausdorff dimension and conformal dynamics III, Comm. Math. Phys. 1998."
  - "Steiner's porism: J. Steiner (1826); Pappus chain: Pappus of Alexandria, Collection, book IV (about 300 AD); Ford circles: L. R. Ford, Fractions, American Mathematical Monthly 45 (1938)."
  - "Checked in tests/eqviz2/circle-inversion.mjs: |OP| x |OP'| = r squared, a line to a circle through O, the inversive distance of two circles is kept, curvatures (-1, 2, 2, 3) then 3, 6, 6, 15, all gasket circles touch their parents, six circles close in a ring when R/r = 3, the Pappus centre of circle n lies n diameters above the line, and Ford circles of Farey neighbours touch."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: pointer, label: "Drag" }
  - { icon: curve, label: "See image" }
  - { icon: target, label: "Break it" }
---

## What it does

Circle inversion is a way of turning the plane inside out. Pick a circle with centre O and radius r. A point P at distance d from O goes to the point P′ on the same ray from O at distance r²/d. Points inside the circle go outside and the other way round, and points on the circle stay where they are. The rule is simple, but the pictures are not: a straight line that misses O becomes a circle through O, a circle through O becomes a straight line, and any other circle becomes another circle. Angles are kept, so two curves that cross at 90° still cross at 90° after inversion.

This tool lets you drag a circle, a line, a square or a grid and see the image straight away, then uses the same idea for four famous pictures: the Apollonian gasket (circles squeezed into every gap, each radius from Descartes' circle theorem), Steiner chains (a ring of circles between two circles that closes only for special positions), the Pappus chain in an arbelos, and Ford circles standing on the fractions. Tap any circle to read its curvature or fraction. For the same idea in the complex plane see the [[conformal-maps]], and for a world where every line is a circle see the [[poincare-disk]].

## How to use it

1. Choose an example from the list. The line under it says what to look for.
2. In the inversion examples, drag on the picture. "Move the shape" slides your shape, "Move the circle" slides the dashed inversion circle, "Pan" moves the view. Use the sliders for sizes. Scroll, pinch or use + and − to zoom.
3. Hover or tap to read the numbers: for a point you see P, its image P′ and the product |OP| × |OP′|, which is always r². For a gasket circle you see its curvature and centre.
4. Read "What the numbers say" under the picture. It says in words what happened and why.
5. Download a PNG, or a CSV of the circles (curvature, centre and radius) for the packings and chains.

## What each setting does

- **Inversion radius**: the r in the rule. A bigger r pushes the image further from O.
- **Circle radius, half-width, spacing**: the size of your shape.
- **Line direction**: turns the line.
- **Levels** (gasket): how many times the gaps are filled again. Each level adds three times as many circles as the one before.
- **Circles, inner radius, inner offset** (Steiner chain): the number of circles in the ring, the size of the inner circle and how far its centre is moved from the centre of the outer one. "Snap to a closing offset" finds an offset where the chain closes. "Spin the chain" turns the first circle round; if the chain closes for one start it closes for all of them.
- **Split point** (Pappus): where C divides the diameter AB. "After inversion at A" shows the column of equal circles.
- **Largest denominator** (Ford circles): the circles for all fractions up to this denominator.

## Worked example

Take the unit inversion circle and the line x = 1. Its distance from O is 1, so the image is the circle through O with diameter 1/(1) = 1, centre (0.5, 0), radius 0.5. Now take the circle with centre (3, 0) and radius 1. It misses O, so its image is a circle with centre 3/(9 − 1) = 0.375 and radius 1/(9 − 1) = 0.125. The test file checks both.

For the gasket, start with curvatures −1 (the outside circle), 2, 2 and 3. Descartes' theorem gives k4 = k1 + k2 + k3 ± 2√(k1k2 + k2k3 + k3k1) = 3 ± 0 = 3. Filling the four gaps once gives circles of curvature 3, 6, 6 and 15 by the rule k′ = 2(k1 + k2 + k3) − k4, so every circle in this gasket has a whole-number curvature. For a ring of coins: six equal circles round one circle close exactly when the outer radius is 3 times the inner radius; three circles need 13.93 times.

## What it cannot do

This is a picture tool for the plane. It handles one inversion at a time (not whole groups of inversions), and it draws the square as a polyline of 240 points per side, so near the centre O the image runs off the picture. The gasket is cut off where circles are smaller than a fraction of a pixel.

## FAQs

**What happens at the centre O?** It has no image: points near O go very far away, so O goes to the "point at infinity". That is why a circle through O comes back as a line, and why the tool shows "no image" if you point at O.

**Why do lines and circles swap?** A line is a circle of infinite radius. Inversion keeps the family of "circles and lines" together; only the ones through O change type.

**Why does a Steiner chain sometimes fail to close?** The chain closes only if the circles wind round a whole number of times. The tool shows the number of turns; 1.22 turns means the last circle misses the first. Change the offset or the radius and watch it pass through a whole number.

**Is Descartes' theorem only for three touching circles?** Yes. For three real circles that all touch each other, the number k1k2 + k2k3 + k3k1 is never negative. Typing numbers that break this shows the message "no real fourth circle".

**Does it send my drawing anywhere?** No. Everything runs in your browser and works offline once the page has loaded.
