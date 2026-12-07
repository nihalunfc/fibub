---
name: 3D surfaces
num: 3298
shelf: science
code: T1279
section: geometry-and-topology
title: "3D surfaces: plot parametric and implicit surfaces, space curves and knots, and export for 3D printing"
summary: "Turn and zoom 3D surfaces from formulas: sphere, torus, Möbius strip, Klein bottle, gyroid, trefoil knot and your own. Colour by height or curvature. Download PNG, OBJ or STL."
seoTitle: "3D surface plotter: parametric, implicit, curves"
status: live
ads: true
order: 3298
icon: sliders
works: offline
updated: 2026-12-07
related: [function-grapher, vector-lab-3d, matrix-transform, numerical-methods, complex-plotter, tensor-fields, equation-atlas, minimal-surfaces]
sources:
  - "Standard methods: marching tetrahedra (implicit surfaces), central differences for Gaussian curvature, the divergence theorem for volume, Euler characteristic V - E + F for the mesh topology."
  - "Checked against closed forms: sphere area 4πr² and volume 4πr³/3, torus area 4π²Rr and volume 2π²Rr², sphere curvature 1/r², helicoid curvature -c²/(c²+v²)². Surface formulas: Apéry's parametrisation of Boy's surface and the standard figure-8 Klein bottle immersion. Drawings are fibub's own."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: sliders, label: "Slide" }
  - { icon: curve, label: "Turn" }
  - { icon: download, label: "Export" }
---

## What it does

This tool draws shapes in three dimensions from the formulas that describe them, and lets you turn and zoom them with your finger or mouse. It covers four kinds of formula, picked with the buttons at the top:

- **Parametric surface**: three formulas x(u, v), y(u, v), z(u, v), each running over a range of u and v. This is how a sphere, a torus, a Möbius strip or a Klein bottle is usually written.
- **Implicit surface**: one equation F(x, y, z) = 0 inside a box, such as x² + y² + z² = 4 or the gyroid. The tool finds every place where F changes sign by marching tetrahedra over a grid.
- **Space curve**: three formulas x(t), y(t), z(t), drawn as a tube or a thin line (knots, helices).
- **Graph z = f(x, y)**: a height above a flat plane, with a z window that cuts off values that shoot to infinity.

Every other single letter in a formula becomes a slider (a, R, c ...), so you can watch a torus fatten or a Boy's surface fall apart. Colour by height, by Gaussian curvature (blue where the surface curves like a saddle, orange where it curves like a dome) or in one colour, and switch on a wireframe. Tap any point to read its x, y, z (and u, v and curvature).

It does not draw surfaces with holes cut by inequalities, and it does not detect or repair self-crossings. When a shape crosses itself, as the Klein bottle must in 3D, you see the crossing, and the numbers below the drawing explain what the mesh found. For flat curves and graphs with more tools for reading values, use [[function-grapher]]; for arrows in space use [[vector-lab-3d]], and for linear maps of shapes try [[matrix-transform]].

## How to use it

1. Pick an example from the list, or press a button and type your own formulas.
2. Drag to turn the shape, pinch or scroll to zoom, or use the Turn and Tilt sliders. Arrow keys work when the picture is selected.
3. Move any slider to change a parameter. Choose Detail for a finer mesh (slower on a phone).
4. Choose how to colour it, and tick Wireframe to see the mesh.
5. Download a PNG picture, an OBJ mesh (for Blender and others) or an STL file for a 3D printer. Set the print size in millimetres first.

## What each setting does

- **Detail**: how many grid steps per side. Fine is smoother but has more triangles to draw.
- **Colour by Gaussian curvature**: K is the product of the two principal curvatures. It is positive on domes, zero on cylinders and flat sheets, and negative on saddles. Colours are scaled to the typical size of K, so a few spikes do not wash everything out.
- **Curve as**: a thin line, or a tube of a few thicknesses. Tubes can be 3D printed.
- **z from, z to** (graphs): heights outside this window are left out, which is how the pole of 1/(x² + y²) is cut off.
- **Box** (implicit): the region searched. A bigger box finds more of a surface that goes on forever.

## Worked example

Choose the sphere example and set r = 2. The surface area shown is 50.27 (4π × 2²) and the volume 33.51 (4π × 2³ / 3), and every point has curvature 0.25 (1 / r²). Now choose the torus with R = 2 and r = 0.5: area 39.48 (4π² × 2 × 0.5), volume 9.87 (2π² × 2 × 0.25). Colour by curvature and you see orange on the outside rim, grey on the top and bottom circles, and blue round the inside of the hole. The Möbius strip is different: the shape check says it is one-sided, so it has no volume to report.

## Open it with a formula from a link
`?eq=sin(x)*cos(y)` (or `?eq=z%3Dsin(x)*cos(y)`) opens the z = f(x, y) mode with that surface. Only the formula text is used and it goes through the same safe parser as typing; it is cut at 500 characters. Links from [[function-grapher]] and [[equation-atlas]] use this.

## FAQs

**Why is the Klein bottle marked as broken?** A Klein bottle has no inside, and needs four dimensions to exist without passing through itself. Any 3D picture, including this figure-8 version, must cross itself. The same is true of Boy's surface and the Whitney umbrella, which also pinches to a point.

**What does "one-sided" mean here?** The tool welds the mesh and checks whether every edge can be walked in opposite directions by its two neighbouring triangles. If that is impossible, the surface has no consistent inside and outside, like a Möbius strip.

**Can I print these?** Closed shapes such as the sphere, torus and heart print as solids. Open surfaces are paper-thin; ask your slicer to thicken them. Tubes print well.

**Why does my formula say a name is not known?** Write functions with brackets, such as sin(u), and put a space or * between letters (a*u). Use u and v in parametric formulas, x, y, z in implicit ones, and t in curves.

**Is anything sent anywhere?** No. All of it runs in your browser, and it works offline once the page has loaded.
