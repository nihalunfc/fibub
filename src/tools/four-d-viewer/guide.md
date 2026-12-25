---
name: 4D viewer
num: 3354
shelf: science
code: T1331
section: geometry-and-topology
title: "4D viewer: tesseract, 24-cell, 600-cell, Clifford torus and Klein bottle you can rotate (free)"
summary: "Turn a tesseract, 24-cell or 600-cell in four dimensions, see the Clifford torus and a Klein bottle that does not cross itself, and cut any shape with a hyperplane. Rotate in all six planes, check the counts of corners and edges. Runs in your browser."
status: live
ads: false
order: 3354
icon: orbit
works: offline
updated: 2026-12-07
related: [surface-plotter, vector-lab-3d, matrix-transform, poincare-disk, equation-atlas, quaternion-julia, curved-space-plotter, hopf-fibration, rotations-3d, rigid-body-rotation]
sources:
  - "Regular polytope data (vertex, edge, face and cell counts, Schläfli symbols): H. S. M. Coxeter, Regular Polytopes (Dover); the counts are re-derived by the tool from coordinates and checked: tesseract 16/32/24/8, 24-cell 24/96/96/24, 600-cell 120/720/1200/600."
  - "600-cell corners: the 120 unit quaternions of the binary icosahedral group (even permutations of (φ, 1, 1/φ, 0)/2, the 16 points (±1,±1,±1,±1)/2 and the 8 axis points). Klein bottle embedding in R4 and the Clifford torus: standard parametrisations (Wikipedia, Klein bottle; Clifford torus). Drawings are fibub's own."
flow:
  - { icon: pointer, label: "Pick a shape" }
  - { icon: sliders, label: "Turn in 4D" }
  - { icon: eye, label: "Shadow, cut" }
  - { icon: download, label: "PNG" }
---

## What it does

A tesseract is to a cube what a cube is to a square: slide a cube along a fourth direction and the trail it leaves is a tesseract. Nobody can see four dimensions, so this tool shows you what a four-dimensional shape *casts* into 3D (its shadow) or what it looks like when a flat 3D sheet cuts through it (its slice). Spin the shape in four dimensions and the shadow does things no 3D object can do: the cube inside a tesseract's shadow swells, passes through the outer cube and turns itself inside out.

Five regular shapes are built from their coordinates, not stored as pictures: the tesseract (16 corners, 32 edges, 24 squares, 8 cubes), the 16-cell, the 5-cell, the 24-cell (24 corners, 96 edges, 96 triangles, 24 octahedra: it has no 3D twin) and the 600-cell (120 corners, 720 edges, 1200 triangles, 600 tetrahedra). Two surfaces that live in 4D are included: the Clifford torus, a perfectly flat donut, and a Klein bottle that does not cross itself, which is impossible in 3D. The table at the bottom counts corners, edges, faces and cells for the shape you chose and checks that V − E + F − C = 0, which is true for every 4D polytope. To see the same idea one dimension down, try [[surface-plotter]] and [[vector-lab-3d]]; for a different kind of curved world, [[poincare-disk]].

## How to use it

1. Pick a shape. A one-line note says what to look for.
2. Choose **Shadow (perspective)**, **Shadow (flat)** or **Slice**. Perspective makes things nearer the 4D eye look bigger, the way a 3D photo does.
3. Drag the picture to turn the 3D view, and use the six sliders to turn the shape itself in 4D. XY, XZ and YZ are ordinary 3D turns; **XW, YW and ZW are the new ones**.
4. Tick **Spin** to let the ticked planes turn on their own. Download a PNG when you like what you see.

## What each setting does

- **Eye distance** (perspective only) is how far the 4D eye is from the centre. Close means strong distortion; far means close to the flat shadow.
- **Slice at w** moves the cutting hyperplane through the shape. At w = 0 a tesseract gives a cube; further out the cut gets smaller.
- **Colour** shows the fourth coordinate w, blue for low and orange for high, so you can tell a near edge from a far one.
- **Rotation order** matters: turns in different planes do not commute, so XY then XZ is not the same as XZ then XY. The tool always applies them in the order XY, XZ, XW, YZ, YW, ZW.

## Worked example

Choose the tesseract, perspective view, and set XW to 45 degrees. The 16 corners are the points (±1, ±1, ±1, ±1) scaled so that each is a distance 1 from the centre, so every corner has coordinates (±½, ±½, ±½, ±½). Each corner is joined to the 4 that differ in exactly one sign, which gives 16 × 4 / 2 = 32 edges. Switch to Slice with all angles at 0: the cut w = 0 passes through the 8 edges that run along w, hitting each at its middle, so you see 8 points and 12 edges, a cube. Move the slice to w = 0.3 and you still see the same cube, because every layer of a tesseract between its two end cubes is identical. Reach w = 0.5 and you are on an end cube itself; past that the slice is empty.

## FAQs

**What are the broken examples?** The Klein bottle shadow looks like it passes through itself, but only because dropping w squashes two layers together; in 4D the sheets are apart. Putting the eye too close makes the perspective divide by zero and then by a negative number, so edges behind the eye are hidden. A slice that misses the shape is empty. A rotation in XY alone is just a normal 3D turn, which is the point: only the W planes are new.

**Is the shadow of a 4D shape unique?** No. Different turns give different shadows of the same shape, just as a cube casts a square, a hexagon or a rectangle. Nothing is lost in the shape; it is only in the picture.

**What can it not do?** It draws wireframes, not solid shapes, and does not include the 120-cell or the hypersphere's full structure. The slice of a curved surface is drawn as dots where its lines cross, not as a joined curve. It does not render lighting or hidden-line removal, which have no meaning for a 4D wireframe.
