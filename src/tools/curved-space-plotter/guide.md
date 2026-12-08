---
name: Curved space
num: 3357
shelf: science
code: T1334
section: geometry-and-topology
title: "Curved space plotter: geodesics on a sphere, hyperbolic plane, torus and round a black hole (free)"
summary: "Draw equations and straight lines on a sphere, the hyperbolic plane and a flat torus, compare triangles and circles in each, and trace light rays and orbits round a Schwarzschild black hole. Great-circle distances, hyperbolic distance and the photon sphere, checked. Runs in your browser."
status: live
ads: false
order: 3357
icon: compass
works: offline
updated: 2026-12-07
related: [poincare-disk, complex-plotter, surface-plotter, vector-lab-3d, function-grapher, equation-atlas, four-d-viewer, riemann-surfaces, ricci-flow, roulette-curves, spherical-trigonometry]
sources:
  - "Sphere: great-circle distance by the haversine formula with Earth mean radius 6371.0088 km (IUGG); London to New York about 5570 km (checked). Spherical triangle angle excess = area (Girard)."
  - "Hyperbolic plane: Poincare disk, distance arcosh(1 + 2|a-b|^2 / ((1-|a|^2)(1-|b|^2))), triangle area = pi - angle sum (Lambert, Gauss); Klein model for lines (Cannon, Floyd, Kenyon and Parry, Hyperbolic Geometry, MSRI 1997)."
  - "Schwarzschild: Misner, Thorne and Wheeler, Gravitation (1973), chapter 25: photon sphere 3GM/c^2 = 1.5 r_s, innermost stable circular orbit 6GM/c^2 = 3 r_s, critical impact parameter 3 sqrt(3) GM/c^2 = 2.598 r_s, light bending 4GM/(c^2 b). The orbit equations are integrated by fourth-order Runge-Kutta and tested against these values."
flow:
  - { icon: compass, label: "Pick a space" }
  - { icon: pencil, label: "Type f" }
  - { icon: pointer, label: "Drag points" }
  - { icon: download, label: "PNG" }
---

## What it does

A flat sheet of paper is only one kind of space. On a sphere, the shortest path between two cities is a great circle and the angles of a triangle add up to more than 180 degrees. In the hyperbolic plane, space grows exponentially, triangles are thin and the angles add up to less. On a flat torus (the screen of Pac-Man, where leaving one edge brings you back on the opposite one) everything is flat but lines can wrap round and meet themselves. This tool puts all three side by side, together with the curved space round a black hole.

For each space you can colour the surface by your own formula, drag the points to see geodesics (the straightest lines the space allows), and read the distance, triangle angles and the circumference of a circle. The fourth space, **Black hole**, traces beams of light and orbits in the Schwarzschild geometry from the exact equations. The sphere compares the round globe with a flat map, the hyperbolic disk is the Poincaré model (see also [[poincare-disk]]), and complex functions on the plane are in [[complex-plotter]]. For graphs of equations in ordinary 3D, use [[surface-plotter]].

## How to use it

1. Choose a space with the four buttons and pick an example. A note says what to look for.
2. **Sphere**: type latitudes and longitudes for A and B (degrees), turn the globe by dragging, add a third point C for a triangle, or set a circle radius.
3. **Hyperbolic**: drag A, B and C inside the disk. Tick Triangle, a circle radius, or "Lines through C that miss line AB".
4. **Flat torus**: drag A and B, and choose the direction p : q of a straight line and its length.
5. **Black hole**: choose Beam of light, One ray (move the impact parameter b) or Orbit (angular momentum h and start distance).
6. Type a formula in the f box to colour the surface (the names allowed are shown beside f).

## What each setting does

- **Colour by f**: paints the space with your formula, using a colour-blind-safe scale. On the sphere f(lat, lon) is in radians; in the hyperbolic disk f(r, a) uses the distance from the centre and the angle; on the torus f(u, v) runs from 0 to 1.
- **Impact parameter b**: how far a ray would pass from the centre if gravity were switched off, in Schwarzschild radii.
- **h**: angular momentum of an orbiting particle. Below √3 there is no stable orbit.
- **Length** on the torus: how far the line runs; it closes up when the length reaches √(p² + q²).

## Worked example

London (51.5074, −0.1278) to New York (40.7128, −74.0060): the tool gives 0.8743 radians, which on Earth's mean radius 6371 km is about 5570 km, with the route peaking near 52 degrees north. Now pick the three-right-angles triangle on the sphere: the angles are 90°, 90° and 90°, the sum is 270°, and the excess of 90° (π/2) equals the triangle's area on a unit sphere, one eighth of the sphere's 4π. In the black hole, the photon sphere is at r = 1.5 r_s and the innermost stable orbit at 3 r_s: set h to √3 ≈ 1.732 in Orbit mode and start at 6 r_s to watch the orbit become unstable.

## FAQs

**What are the broken examples?** Antipodal points on a sphere have infinitely many shortest routes. f = lon has a seam and no value at the poles. Near the edge of the hyperbolic disk the picture hides large distances. The parallel postulate fails: many lines through C miss AB. An irrational slope on the torus never closes. A light ray below the critical impact parameter is captured, and a particle below the ISCO plunges.

**Is the horizon a real singularity?** No. r = r_s is a coordinate singularity of Schwarzschild coordinates; an infalling observer notices nothing special there. The true singularity is at r = 0.

**What can it not do?** It does not draw the 3D geometry of a black hole (only the equatorial plane), spinning (Kerr) holes, general metrics typed in as equations, or hyperbolic tilings. The black-hole panel uses units where the horizon radius is 1, and the Earth is treated as a perfect sphere (real distances differ by up to 0.5 per cent because Earth is slightly flattened).
