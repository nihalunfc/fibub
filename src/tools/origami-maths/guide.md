---
name: Origami maths
num: 4206
shelf: science
code: T1906
section: geometry-and-topology
title: "Origami maths: fold axioms, trisect an angle, double the cube (free)"
summary: "Fold a square on screen: the Huzita-Hatori axioms, Abe's angle trisection, the cube root of 2 by one fold, Haga's thirds, and Maekawa and Kawasaki checks for crease vertices and crease grids, including patterns that pass every check but cannot fold."
seoTitle: "Origami maths: fold axioms and angle trisection"
status: live
ads: false
order: 4206
icon: sliders
works: offline
updated: 2026-12-08
related: [geometry-construction, polyhedron-viewer, circle-theorems, equation-atlas, number-patterns, algebraic-curves]
sources:
  - "Huzita-Hatori axioms: Hatori (2001) and Huzita (1989); Lang, 'Origami and geometric constructions' (2003) for the seven axioms and the cubic of axiom 6."
  - "Abe's trisection (1980) and Beloch's fold (1936) as described in Hull, Project Origami (2013); Messer, 'Three classical solutions by paper folding', Mathematics Magazine 1986, for the cube root of 2 with thirds."
  - "Haga's theorems (1978): Haga, Origamics (2008). Maekawa and Kawasaki-Justin theorems: Hull, 'The combinatorics of flat folds' (2003). Bern and Hayes, 'The complexity of flat origami' (SODA 1996), for NP-hardness."
  - "Every number on the page is computed live and the fold lines are checked in the code against the exact answers (for example Abe's fold trisects every angle to within 1e-12 degrees)."
flow:
  - { icon: sliders, label: "Pick a fold" }
  - { icon: curve, label: "See crease" }
  - { icon: check, label: "Check rules" }
---

## What it does

Paper folding is a serious branch of geometry. Seven kinds of single fold (the Huzita-Hatori axioms) are enough to construct everything origami can do, and one of them, folding two points onto two lines at once, solves cubic equations. Ruler and compass cannot, which is why folding can trisect an angle and double a cube while compass and ruler cannot.

This tool draws a unit square and lets you drag points and lines to see each axiom's creases, builds Abe's trisection, the cube root of 2 and Haga's thirds, and tests crease patterns: one vertex against the Maekawa and Kawasaki rules, and small crease grids for a real layer order. Related tools: [[geometry-construction]] for ruler and compass, [[polyhedron-viewer]] and [[circle-theorems]].

## How to use it

1. **Axioms**: pick an axiom, drag the dots, and switch between creases when there are several. Open circles are where points land after the fold.
2. **Constructions**: Abe's trisection (move the angle slider), the cube root of 2, Beloch's fold for other cube roots, and Haga's folds.
3. **One vertex**: type the angles round a vertex and switch creases between mountain and valley. The tool checks Kawasaki, Maekawa and a full crimp test, and counts how many mountain/valley patterns work.
4. **Crease grid**: tap creases of a 2x2 to 4x4 grid to test whether the whole pattern folds flat.
5. **Strips**: the numbers for folding a strip into a regular polygon ring.

## What each setting does

- **Axiom**: which fold to draw; the crease count is the number of ways the fold can be made (axiom 6 can have three).
- **Angle slider**: the angle to trisect, 5 to 89 degrees.
- **Angles, M and V**: a vertex needs angles adding to 360 degrees; M is a mountain crease and V a valley crease.
- **Rows, columns, pattern**: size of the crease grid and a ready-made pattern.

## Worked example

Abe's trisection of 50 degrees: crease the paper at heights h and h/2, then fold so that corner A lands on the lower crease and D = (0, h) lands on the angle line. The line from A to the landed corner makes 16.6667 degrees, one third of 50, with error below 1e-12 degrees. For the cube root of 2, fold the corner onto the top edge so the one-third mark of the bottom edge lands on the crease at two thirds: the corner lands at 1/(1 + cbrt 2) = 0.4425 and the top edge is cut in ratio 1 : 1.25992. Haga's fold of the corner onto the middle of the top edge meets the left edge at 5/8 and gives a 3-4-5 triangle and exact thirds on the right edge.

## What it cannot do

Local rules are not the whole story. At a single flat vertex, Kawasaki (alternate angles add to 180) and Maekawa (mountains minus valleys is plus or minus 2) with the crimp test are enough, but for a whole pattern they are not: the pinwheel examples pass them at every corner and still cannot fold flat, because no stacking order of the layers works. Deciding that in general is NP-hard. The grid test handles up to 4 by 4 squares with 90 degree corners; other patterns, curved creases and 3D folds are not covered.

## FAQs

**Can origami really trisect any angle?** Yes, exactly, because a fold can solve a cubic. Trisecting with only ruler and compass is impossible (Wantzel, 1837).

**What are the seven axioms?** Fold through two points; one point onto another; one line onto another; perpendicular through a point; point onto a line through another point; two points onto two lines; point onto a line with the crease perpendicular to another line.

**Why can a vertex have an odd number of creases?** It cannot fold flat: an odd number never satisfies Kawasaki.

**Why did a pattern with every corner fine fail?** Folding also needs the layers to stack without a layer cutting through a crease; that is a global condition.
