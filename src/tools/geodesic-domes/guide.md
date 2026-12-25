---
name: Geodesic domes
num: 4205
shelf: science
code: T1905
section: geometry-and-topology
title: "Geodesic domes: strut lengths, hubs and cut list for any frequency (free)"
summary: "Subdivide an icosahedron or octahedron at frequency 1 to 8, push the points onto a sphere and cut a dome. See it in 3D, get strut types with counts and lengths for your radius, hub counts, panel areas, the Goldberg dual and a CSV cut list. Runs in your browser."
seoTitle: "Geodesic dome calculator: struts, hubs and cut list"
status: live
ads: false
order: 4205
icon: compass
works: offline
updated: 2026-12-08
related: [polyhedron-viewer, geometry-construction, spherical-trigonometry, rotations-3d, triangle-centres, voronoi-delaunay, equation-atlas]
sources:
  - "Chord factors are computed here from the geometry and agree with the values in Buckminster Fuller's patents and the standard tables (for example 2V: 0.54653 and 0.61803; 3V: 0.34862, 0.40355 and 0.41241 of the radius)."
  - "Class I subdivision, Goldberg polyhedra GP(m,n): M. Goldberg, A class of multi-symmetric polyhedra, Tohoku Math. J. 43 (1937); Euler's formula V - E + F = 2."
flow:
  - { icon: sliders, label: "Choose V" }
  - { icon: compass, label: "Cut dome" }
  - { icon: table, label: "Cut list" }
  - { icon: download, label: "CSV, PNG" }
---

## What it does

A geodesic dome is built from straight struts that meet at hubs. Start with an icosahedron (20 triangles) or an octahedron (8 triangles), cut every edge into **v** equal pieces, join the points to make smaller triangles, then push every point out to the same distance from the centre. The number v is the **frequency**: "3V" means each original edge was cut in three. More frequency means smaller triangles, a rounder shape and more different strut lengths. This page does the subdivision for frequencies 1 to 8, shows it in 3D, and cuts off a dome: the whole sphere, 3/8, 1/2 or 5/8 of its height.

For a typed radius you get every strut type with its count and length, the number of hubs by type, the flat area of each kind of triangular panel, the longest-to-shortest strut ratio and Euler's check V − E + F = 2. A CSV download gives the cut list. The **Goldberg dual** swaps hubs for faces and gives hexagons plus exactly 12 pentagons; the **soccer ball** is an icosahedron with its corners cut off at one third. To explore the flat-shape side of this, try [[polyhedron-viewer]], or the geometry of sphere triangles in [[spherical-trigonometry]].

## How to use it

1. Pick an example or choose the base solid, the frequency and which part points up (a corner is the usual choice for dome building).
2. Choose the dome cut. Type your radius and unit. If you build with hubs that take up some length, type that allowance; it is taken off both ends of every strut.
3. Read the strut table: that is your cut list. Colours in the picture match the colours in the table. Drag the picture to turn the dome.
4. Download the CSV for your shopping list or a PNG of the view.

## What each setting does

- **Frequency**: how many pieces each original edge is cut into.
- **Which part is up**: the dome's cut plane is horizontal, so this decides which struts lie in it.
- **Dome cut**: the fraction of the sphere's height you keep. Only whole struts above the plane are kept.
- **Snap to a flat level**: moves the cut to the nearest horizontal plane that no strut crosses, if one exists.
- **Radius**: the sphere's radius; lengths are the chord factor times it. **Take off each strut end**: the hub allowance.

## Worked example

A 2V icosahedron with a corner up and a radius of 3 m has two strut types: A with chord factor 0.54653 (length 1.640 m) and B with 0.61803 (length 1.854 m). The half sphere uses 30 A struts and 35 B struts, 26 hubs and 40 triangles: 26 − 65 + 40 = 1, which is one bowl-shaped piece. Its base is a flat ring of 10 hubs. The whole sphere would have 42 hubs, 120 struts and 80 triangles, and 42 − 120 + 80 = 2.

## Where it breaks

- **Odd frequencies do not cut flat at the equator**: with a corner up, only even frequencies (2, 4, 6) have struts along the equator. At 3V the half-sphere plane slices through struts and the base is a zigzag.
- **The 12 five-way hubs never go away**: at any frequency the icosahedron-based sphere has exactly 12 hubs with five struts and all the rest have six (an octahedron: six four-way hubs).
- **Strut types explode**: 1, 2, 3, 6, 9, 9, 16 and 20 types for 1V to 8V. Builders often choose a lower frequency because of this.
- **Flat panels lie inside the sphere**: the panel area is always a bit under the true spherical area.

## FAQs

**What does "chord factor" mean?** The straight length of a strut divided by the sphere's radius. Multiply by your radius.

**Why is the soccer ball here?** It is the truncated icosahedron, the Goldberg polyhedron GP(1,1), which has 60 corners like a C60 molecule. The Goldberg dual of a geodesic dome is its sibling: hexagons and 12 pentagons.

**Is this a structural design?** No. It gives geometry and lengths only; loads, hub design and permits are your responsibility.

**Can I trust the lengths?** Strut lengths are exact for the ideal sphere. Real hubs, bolts and cutting add error, which is why the allowance box exists.
