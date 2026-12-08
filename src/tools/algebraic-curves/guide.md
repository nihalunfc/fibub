---
name: Algebraic curves
num: 3928
shelf: science
code: T1604
section: pure-mathematics
title: "Algebraic curves: singular points, genus and Bezout for any polynomial F(x, y) = 0 (free)"
summary: "Type a polynomial equation in x and y and see its curve, its singular points (nodes, cusps, tacnodes, isolated points, also the complex ones and those at infinity), delta and genus, the Newton polygon and Puiseux terms, and Bezout's count against a second curve."
seoTitle: "Algebraic curve singular points and genus calculator"
status: live
ads: false
order: 3928
icon: curve
works: offline
updated: 2026-12-08
related: [function-grapher, elliptic-curves, polynomial-zeros, surface-plotter, equation-atlas]
sources:
  - "Genus formula g = (d-1)(d-2)/2 minus the sum of the delta invariants, Bezout's theorem and the Newton-Puiseux algorithm: W. Fulton, Algebraic Curves (1969, free online from the author), chapters 3, 5 and 7; E. Brieskorn and H. Knoerrer, Plane Algebraic Curves (Birkhaeuser 1986)."
  - "The delta of a singular point is found from 2 delta = (order of the discriminant of the small roots) - (multiplicity) + (number of branches), which follows from Teissier's lemma, mu = I(F, dF/dy) - I(F, x) + 1 and Milnor's formula 2 delta = mu + r - 1."
  - "Checked against known genera: smooth curves (d-1)(d-2)/2, and the rational curves folium of Descartes, lemniscate of Bernoulli, cardioid, astroid, trifolium, cissoid, strophoid, limacon and Tschirnhausen cubic, all genus 0. Numerical, in double precision: deltas that are not safely whole numbers are marked approximate."
flow:
  - { icon: pencil, label: "Type F(x, y)" }
  - { icon: curve, label: "See curve" }
  - { icon: search, label: "Singular points" }
  - { icon: check, label: "Genus" }
---

## What it does

A plane algebraic curve is everything that solves one polynomial equation F(x, y) = 0: circles, the folium of Descartes, the lemniscate, the astroid and the elliptic curves behind modern cryptography. This tool draws the real curve and then does what a drawing cannot: it looks for the **singular points**, where the curve crosses itself, has a sharp cusp or has an isolated dot, and it looks for them over the complex numbers and at infinity as well, because those hidden points change the geometry. Each point gets a name (node, cusp, tacnode, isolated point, higher singularity), its **delta** (how much it lowers the genus), its tangent cone and number of branches. The genus then follows from the formula (d − 1)(d − 2)/2 − Σδ.

Near any singular point the tool shows the **Newton polygon** of the equation and the leading **Puiseux** terms of its branches, such as y ≈ x^(3/2) for a cusp. A second equation turns on **Bezout**: two curves of degrees m and n meet in m·n points counted with multiplicity, and the tool lists them and shows how many you can actually see. Use [[function-grapher]] when you only need a picture, [[elliptic-curves]] for the smooth cubic case and [[polynomial-zeros]] for one-variable roots.

## How to use it

1. Pick an example or type F(x, y). An equation with = is moved to one side. Powers must be whole numbers; division only by numbers.
2. Drag to move, pinch or scroll to zoom, tap the curve to read a point and the tangent slope there.
3. Read the facts: degree, sum of deltas, genus. The table lists every singular point; orange squares on the plot mark the real, finite ones.
4. Choose a singular point under "Near one singular point" to see its Newton polygon, tangents and Puiseux terms.
5. To meet a second curve, type it in the G box. Green diamonds are the real intersections you can see.

## What each part shows

- **Kind**: node (two branches with different tangents), cusp (one branch, tangent doubled), tacnode (two branches touching), isolated point (a real point cut off, complex tangents), ordinary triple point, or A_k for higher ones.
- **Mult.**: the lowest degree of the equation at the point. **δ**: its contribution to the genus. **Branches**: separate arcs through the point.
- **Genus**: for a curve in one piece, the number of handles of its complex surface. A negative number means the curve falls into pieces.
- **Newton polygon**: dots at the powers that appear, the orange lower edge giving the exponents of the Puiseux terms.

## Worked example

Choose the **lemniscate of Bernoulli**, (x² + y²)² = 2(x² − y²). Degree 4, so (d − 1)(d − 2)/2 = 3. The tool finds three singular points: a real node at the origin and two complex nodes at the circular points at infinity, each with δ = 1. So the genus is 3 − 3 = 0: the lemniscate can be drawn with one parameter. Now choose **two concentric circles**, x² + y² = 1 and x² + y² = 4: Bezout says 2 × 2 = 4 intersections, you see none, and the tool lists them as the two circular points at infinity with multiplicity 2 each.

## FAQs

**Why are there points you cannot see?** Complex points have non-real coordinates, and points at infinity lie on the line you cannot reach. Both are real parts of the curve as a mathematical object and both count in the formulas.

**Why is the genus negative?** The formula gives sum of genera minus (pieces − 1), so two touching circles give −1. A repeated factor such as (x − y)² has no genus at all and the tool says so.

**How exact is it?** The singular points and deltas are found numerically. Common cases are exact, but for degree 7 or 8 with high-order singularities a delta can be marked approximate. The tool never invents a point: if the curve has more singular points than a curve of that degree can have, it reports a repeated factor.

**What does it not do?** It does not factor the polynomial, test irreducibility, or handle powers that are not whole numbers; degree is limited to 8.
