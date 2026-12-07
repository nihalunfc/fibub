---
name: Minimal surfaces
num: 3439
shelf: science
code: T1372
section: geometry-and-topology
title: "Minimal surfaces: catenoid, helicoid, Enneper, Scherk and soap films in 3D (free)"
summary: "Turn a catenoid into a helicoid, explore Enneper and Scherk surfaces, type your own Weierstrass data, and relax a soap film over a wire, with the mean curvature checked to be zero and the broken cases shown."
seoTitle: "Minimal surfaces visualiser: catenoid, helicoid, soap films"
status: live
ads: false
order: 3439
icon: curve
works: offline
updated: 2026-12-07
related: [surface-plotter, vector-lab-3d, riemann-surfaces, curved-space-plotter, four-d-viewer, complex-plotter, calculus-of-variations, conformal-maps]
sources:
  - "Weierstrass-Enneper representation: X = Re of the integral of (f(1-g^2)/2, i f(1+g^2)/2, f g) dz (standard; see Osserman, A Survey of Minimal Surfaces, Dover 1986)."
  - "Catenoid-helicoid associate family and the isometry E = G = cosh^2 v, F = 0 (Wikipedia: Catenoid; Helicoid; do Carmo, Differential Geometry of Curves and Surfaces, section 3-5). Scherk's surfaces: z = ln(cos y / cos x) and sin z = sinh x sinh y."
  - "Soap-film relaxation: the iteration with cotangent weights of Pinkall and Polthier (1993), Computing discrete minimal surfaces and their conjugates. Catenoid existence limit h/R = 0.6627 from maximising s / cosh s."
  - "Checked in tests/eqviz2/minimal-surfaces.mjs: mean curvature below 1e-5 on the catenoid, Enneper and every member of the helicoid family, Scherk's Weierstrass data on z = ln(cos y / cos x), and the relaxed film over two rings within 0.2% of the exact catenoid area."
flow:
  - { icon: sliders, label: "Pick" }
  - { icon: curve, label: "Turn it" }
  - { icon: check, label: "Check H = 0" }
  - { icon: target, label: "Break it" }
---

## What it does

A minimal surface is a surface whose mean curvature is zero at every point: at each place it bends up in one direction exactly as much as it bends down in the other. A soap film stretched over a wire is the everyday example, because surface tension pulls the film to the smallest area it can have. This tool draws these surfaces in 3D so you can turn them with your finger, and it measures the mean curvature H on the surface you see, so the claim "H = 0" is a number you can read and not just a word.

You can morph a catenoid (a soap-film neck between two rings) into a helicoid (a spiral ramp) with one slider; the sheet bends without stretching, so lengths, angles and areas never change. You can look at Enneper's surface and Scherk's two surfaces, type your own complex functions f(z) and g(z) into the Weierstrass-Enneper formula, and watch a soap film relax over a wire: two rings, a saddle, a wavy ring, or an outline you draw. Several examples are marked broken: rings too far apart for any catenoid, a knotted wire, a surface that crosses itself, data whose integral escapes to infinity, and a sphere that is not minimal at all. To plot ordinary surfaces z = f(x, y) use the [[surface-plotter]]; for the curved-space side of geometry see the [[curved-space-plotter]] and the [[riemann-surfaces]] tool.

## How to use it

1. Choose an example from the list. The line under it says what to look for.
2. Drag the 3D picture to turn it, scroll or pinch to zoom, press Spin to let it turn by itself, and tap a point to read its position, mean curvature and Gaussian curvature.
3. Move the sliders (bend, size, ring distance, radii). Soap films keep relaxing while you move them; Pause stops, Restart begins again.
4. Open the numbers card: it says in words whether the surface is minimal and lists the largest |H|, the range of Gaussian curvature K and the area.
5. Download a PNG of the picture, or an OBJ file you can open in Blender or send to a 3D printer.

## What each setting does

- **Bend by** (catenoid to helicoid): 90° is the catenoid, 0° the helicoid, anything between is a surface that is neither, and still has H = 0.
- **Size, reach, radius**: how much of the surface is drawn. Enneper's surface crosses itself once the patch is wide.
- **Turn f by**: multiplies the Weierstrass function f by e^{iθ}, which gives the whole family of surfaces with the same lengths (the associate family). For Scherk's data, 90° turns the doubly periodic surface into the tower.
- **Inner and outer radius**: the ring of the complex plane that is turned into a surface. Keep it away from points where f or g is not finite.
- **Rings apart** (soap film): half the distance between two rings of radius 1. A catenoid exists only up to 0.6627.
- **Colour**: two-sided shading, or colour by Gaussian curvature K (never positive on a minimal surface) or by |H|.

## Worked example

Choose the soap film between two rings and keep Rings apart at 0.5. The exact catenoid is found from a·cosh(0.5/a) = 1, which gives a waist radius a = 0.8483 and an area of 5.9918. After the film relaxes the page shows an area of about 5.990 and a waist near 0.843, within 0.2% and 1% of the exact values (the small difference is the grid of triangles). Now push Rings apart to 0.85: the equation has no solution, the neck collapses to nothing, and the page says the film would break into two flat discs of area 2π = 6.283.

## FAQs

**What does the mean curvature number mean?** It is the average of the two principal curvatures. For the catenoid the two curvatures are equal and opposite at every point, so the average is 0. A sphere of radius R has H = 1/R, so a bubble is not minimal.

**Why are there two surfaces labelled Scherk?** One is a graph z = ln(cos y / cos x) over a square, the other is a tower that repeats along its axis. They share the same Weierstrass data apart from a turn of f by 90°.

**Is the film simulation exact?** No: it moves a mesh by the cotangent-weight iteration, so the area is a little low and the result depends on the mesh. The checks compare it with exact answers (the catenoid area within 0.2%).

**What is left out?** Costa's surface (it needs elliptic functions), films that join into several pieces or change shape topologically, and gravity or pressure. Nothing leaves your browser.
