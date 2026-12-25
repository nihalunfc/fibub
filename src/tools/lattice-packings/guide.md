---
name: Lattice packings
num: 3932
shelf: science
code: T1608
section: geometry-and-topology
title: "Lattice packings: how densely circles and spheres fit, from oranges to the E8 lattice (free)"
summary: "Compare square and hexagonal packing of circles, random packing, and cubic, BCC, FCC and stacked-layer packings of spheres. Type your own lattice basis to get its density, Voronoi cell and kissing number, and see E8 and the Leech lattice."
seoTitle: "Lattice packings: circle and sphere packing densities"
status: live
ads: false
order: 3932
icon: orbit
works: offline
updated: 2026-12-08
related: [group-explorer, point-group-finder, brillouin-zone, voronoi-delaunay, equation-atlas, aperiodic-tilings]
sources:
  - "Circle packing in the plane: A. Thue (1890, 1910); L. Fejes Toth (1940), Uber einen geometrischen Satz, Math. Z. 46. Random sequential adsorption of discs, limit 0.5472: J. Feder (1980), Random sequential adsorption, J. Theor. Biol. 87."
  - "Kepler conjecture, density pi/sqrt(18): T. C. Hales (2005), A proof of the Kepler conjecture, Annals of Math. 162; T. Hales et al. (2017), A formal proof of the Kepler conjecture, Forum of Math, Pi 5. Stacking of layers (Barlow packings) and the Hagg code: standard crystallography."
  - "Higher dimensions: J. H. Conway and N. J. A. Sloane, Sphere Packings, Lattices and Groups (3rd ed., 1999); M. Viazovska (2017), The sphere packing problem in dimension 8, Annals of Math. 185; H. Cohn, A. Kumar, S. Miller, D. Radchenko and M. Viazovska (2017), The sphere packing problem in dimension 24, Annals of Math. 185; O. Musin (2008), The kissing number in four dimensions, Annals of Math. 168."
  - "Checked in tests/eqviz2/lattice-packings.mjs: pi/4 and pi/sqrt(12), a basis (1,0),(37,1) reduces to a square lattice with the same density, Voronoi cell area equals cell area, 0.5236, 0.6802 and 0.7405 for SC, BCC and FCC from the points, ABAB, ABCABC and ABAC all give 0.7405 while AAAA gives 0.6046, the roots of A2, A3, D4, D5, E6, E7 and E8 number 6, 12, 24, 40, 72, 126 and 240, and the densities pi^4/384 and pi^12/12!."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Look" }
  - { icon: check, label: "Density" }
  - { icon: target, label: "Break it" }
---

## What it does

How much of space can you fill with equal balls? Pack coins in a tray and the answer for circles is 90.7% when each coin touches six others (the hexagonal arrangement) and only 78.5% when they sit in a square grid. For spheres, the fruit seller's pile of oranges fills 74.05%, the face-centred cubic (FCC) packing. Kepler said in 1611 that nothing does better; it took until 2005 (with a computer-checked proof in 2017) for Thomas Hales to prove it.

This tool works out the density, the number of touching neighbours (the kissing number) and the shape of the Voronoi cell from the lattice itself, so you can try your own. Type two basis vectors for a plane lattice, or three for a 3D lattice, and the tool finds the shortest vector, makes the balls as big as they can be without overlapping, and reports the density. You can also drop circles at random and see that chance gets stuck near 53%, turn simple cubic, body-centred cubic and FCC cells round in 3D, tap layers to build HCP, FCC and mixed stackings, and read a table of the best known packings up to 24 dimensions. For the symmetries behind these lattices see the [[group-explorer]] and the [[point-group-finder]]; for the reciprocal lattice of a crystal see the [[brillouin-zone]].

## How to use it

1. Choose an example. The line under it says what to look for.
2. In the plane examples, edit the four numbers to change the lattice. The orange arrows (when shown) are the reduced basis: the same lattice described by its shortest vectors.
3. In the cube examples, drag to turn the cell and use "Sphere size" to look inside; the numbers always use touching spheres.
4. In the stacking example, tap a letter to change a layer from A to B to C and back. The side view shows the rows; the numbers show the density and the stacking name.
5. Tap or hover on the picture to read a point. Download a PNG or the points as CSV.

## What each setting does

- **Basis vectors a1, a2 (and a3)**: the lattice is every whole-number mix of them, such as 2 a1 − 3 a2.
- **Circle radius, Tries** (random packing): the size of the discs and how many random places are tried. More tries get closer to the jamming limit 0.5472 (in a finite box a little under it, about 0.53).
- **Sphere size**: shrinks the drawn spheres so you can see inside the cube; it does not change the numbers.
- **+ layer, − layer**: adds or removes a layer in the stacking picture (3 to 10 layers).

## Worked example

Take the hexagonal lattice with a1 = (1, 0) and a2 = (0.5, 0.866). The cell area is 0.866 and the shortest vector has length 1, so the circles have radius 0.5 and the density is π × 0.25 / 0.866 = 0.9069, which equals π/√12. Six neighbours are at distance 1. Now type a1 = (1, 0) and a2 = (37, 1). The cell looks like a thin sliver, but its area is still 1 and the tool reduces the basis to (1, 0), (0, 1): the same square lattice with density π/4 = 0.7854. For 3D, the FCC lattice with basis (0.5, 0.5, 0), (0.5, 0, 0.5), (0, 0.5, 0.5) gives 0.7405 and 12 neighbours, matching the cube picture.

## Four and five vectors, and what lies just above the shortest

Pick "A lattice from four vectors" or "five vectors" to type a basis in 4 or 5 dimensions (one row per vector, 16 or 25 boxes; the engine handles up to 5 dimensions). Nothing is drawn, but the density, kissing number and reduced basis are worked out exactly. Every lattice also shows the **next shell up**: how many vectors sit at the next length above the shortest, and how much longer that is. This matters because the kissing number counts only the very shortest vectors. D4 plus a perpendicular line of length 1 has kissing number 2 (just the line), yet 24 more vectors, the 24 roots of D4, sit at 1.414 times that length, so the next shell is 24 vectors at 41.4% longer. The row "counts by squared length" is the start of the theta series: for that lattice 1: 2, 2: 24, 3: 48, 4: 26; for D4 itself 2: 24, 4: 24, 6: 96, 8: 24; for D5 2: 40, 4: 90, 6: 240, 8: 200 (all checked against a brute-force count in numpy). The shells are exact up to twice the shortest length, so the fourth one can be cut short for some lattices.

For code users: `roots(C)` expects a Cartan matrix, because the reflection it uses is a true reflection only when every generator has squared length 2. A Gram matrix with another diagonal entry now throws a clear error instead of returning nonsense.

## What it cannot do

It shows lattice packings, where every ball has the same surroundings. Non-lattice packings can be as dense (HCP is not a lattice) and the tool only treats those through the layer stacking picture. It does not search for best packings itself: the higher-dimension table is worked out from known root lattices, and the Leech lattice is quoted from its formula. Kissing numbers for dimensions 5, 6 and 7 are lattice values; the true maxima there are not known.

## FAQs

**Why do HCP and FCC have the same density?** Both stack the same hexagonal layers with the same spacing; they only differ in which hollows the third layer uses. Every stacking of A, B and C with no letter repeated has density 0.7405. That is why there are infinitely many equally dense packings.

**What is the kissing number?** The number of balls that can touch one ball of the same size: 6 in the plane, 12 in 3D, 24 in 4D, 240 in 8D and 196,560 in 24D.

**What is a reduced basis?** A basis of short, nearly perpendicular vectors for the same lattice. Different bases can describe one lattice, and only a reduced one shows the packing at a glance.

**Does it use my data?** No. All of it runs in your browser and works offline once loaded.
