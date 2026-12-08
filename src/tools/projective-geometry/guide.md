---
name: Projective geometry
num: 4204
shelf: science
code: T1904
section: geometry-and-topology
title: "Projective geometry: Pascal, Desargues, cross ratio and homographies you can drag (free)"
summary: "Drag points and watch the famous theorems of projective geometry hold: Pascal and Brianchon, Desargues, Pappus, the cross ratio, parallel rails meeting at the horizon, a 3×3 homography that straightens a tilted picture, and points and lines swapping roles. Runs in your browser."
seoTitle: "Projective geometry demos: Pascal, Desargues, homography"
status: live
ads: false
order: 4204
icon: compass
works: offline
updated: 2026-12-08
related: [geometry-construction, circle-inversion, poincare-disk, matrix-transform, conformal-maps, algebraic-curves, triangle-centres, equation-atlas]
sources:
  - "Pascal's theorem (1639), Brianchon's theorem (1806), Desargues's theorem and Pappus's hexagon theorem are classical results; see Coxeter, Projective Geometry (2nd ed., 1987) or Hartley and Zisserman, Multiple View Geometry in Computer Vision (2nd ed., 2003) for homographies and the direct linear transform."
  - "Cross ratio invariance and poles and polars: Coxeter, Introduction to Geometry. The drawings are fibub's own."
flow:
  - { icon: pointer, label: "Pick a demo" }
  - { icon: compass, label: "Drag dots" }
  - { icon: check, label: "Read result" }
  - { icon: download, label: "PNG" }
---

## What it does

In the plane we learn at school, two lines usually meet in a point, except when they are parallel, and every theorem comes with exceptions. **Projective geometry** removes them by adding a "point at infinity" for every direction. Then any two lines always meet, and a point and a line can swap roles, so every theorem comes with a mirror-image twin. This page has eight draggable demos.

**Pascal**: six points on an ellipse form a hexagon; the three pairs of opposite sides meet in three points on one line. **Brianchon** is the twin: six tangent lines make a hexagon whose three long diagonals meet in one point. **Desargues**: two triangles seen from a point have their matching sides meeting on a line. **Pappus**: the same for six points on two lines. The **cross ratio** of four points on a line is unchanged by projection. The **horizon** demo shows parallel rails meeting at a point at infinity. The **homography** demo uses a 3×3 matrix to straighten a tilted picture. **Duality** shows pole and polar. To see the circles and conics behind some of this, try [[circle-inversion]] and [[algebraic-curves]]; for the matrices, [[matrix-transform]].

## How to use it

1. Choose a demo with the buttons, then an example from the list. The sentence under the list says what to look at.
2. Drag the numbered or lettered dots. The result under the picture is recomputed as you move and shows how close to exact it is (an error near 1e-16 means exact up to computer rounding).
3. Pick the examples marked "Broken" to see where each statement stops making sense.
4. Download the picture as a PNG (in the homography demo, the corrected picture).

## What each demo shows

- **Pascal and Brianchon**: lines are coloured in pairs, and the thick line goes through the three meeting points. Drag the dots in any order; the hexagon may cross itself.
- **Desargues**: drag O, the corners, or slide A', B', C' along their rays.
- **Cross ratio**: the value is shown for the bottom line, the tilted line and the angles at O, and all three agree.
- **Horizon**: sliders for camera height, how far it looks down, and how far the rails turn. The dot on the dashed line is the vanishing point, the picture of the point at infinity (dx : 0 : dz : 0).
- **Homography**: drag the four corners on the left and the four on the right. The matrix is shown with its last entry scaled to 1.
- **Duality**: the polar of a point P about the circle is the line of points X with P · X equal to the radius squared.

## Worked example

Take the four points 0, 4, 3, 6 on a line. Their cross ratio (A,B;C,D) = (AC · BD) / (BC · AD) = (−3 · −2) / (1 · −6) = −1, a harmonic range. Project them from any centre onto any other line and the new distances differ, but the value stays exactly −1. For a homography, send the unit square's corners (0,0), (1,0), (1,1), (0,1) to (0,0), (4,0), (3,2), (0,2). The matrix has rows (4, 0, 0), (0, 8/3, 0), (0, 1/3, 1). The square's centre (0.5, 0.5) becomes (2, 4/3) divided by 1 + 1/6, which is (12/7, 8/7), about (1.714, 1.143).

## Where it breaks

- **Coincident points**: if two points of a Pascal hexagon coincide, the side between them is not a line; the cross ratio may have a zero denominator.
- **Same line twice**: in Desargues, if O sits on a side line, the two matching sides are the same line and meet everywhere.
- **Singular matrix**: with three of the four corners on one line, no homography exists (determinant 0).
- **Twisted corners**: corners in a crossed order give a folded, mirrored result.
- **Horizon**: rails across the view, or a camera pointing straight down, have no finite vanishing point.
- **Duality**: the circle's centre has the line at infinity as its polar, so there is nothing to draw.

## FAQs

**What is a point at infinity?** The shared meeting point of a set of parallel lines. In homogeneous coordinates a point is written (x : y : w) and w = 0 means "at infinity"; the point (x/w, y/w) is the ordinary one.

**Why a 3×3 matrix with 8 numbers?** The nine entries are only defined up to scale, so eight numbers remain, and four point pairs give exactly eight equations.

**Does this work for photographs?** The idea is the one behind document scanning and sports-field overlays: pick four corners and flatten the plane. This page uses a drawn board so nothing leaves your device.

**Is Pascal's theorem only for ellipses?** It holds for every conic, including a circle, a parabola, a hyperbola and a pair of lines (which gives Pappus).
