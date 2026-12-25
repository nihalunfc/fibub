---
name: Ray optics paths
num: 3620
shelf: science
code: T1396
section: applied-mathematics
title: "Ray optics paths: trace light rays and wavefronts through any refractive index n(x, y) (free)"
summary: "Type a refractive index n(x, y) and watch rays bend by the ray equation, wavefronts from the eikonal equation, and test Fermat's principle by dragging a trial path. Mirage, GRIN lens, fibre, Luneburg lens and fish-eye included."
status: live
ads: false
order: 3620
icon: target
works: offline
updated: 2026-12-07
related: [pde-explorer, calculus-of-variations, vector-field-plotter, slope-field, snell-law, lens-ray-tracer]
sources:
  - "Ray equation d/ds(n dr/ds) = ∇n and the eikonal equation |∇S| = n: Born and Wolf, Principles of Optics (7th ed., 1999), chapter 3. Fermat's principle: the same book, section 3.3."
  - "Fast marching method for the eikonal equation: Sethian, PNAS 93 (1996) 1591. Luneburg lens (1944) and Maxwell fish-eye (1854) profiles are standard textbook examples."
  - "Checked in tests/eqviz2/eikonal-optics.mjs: Snell's law at a steep interface, the exact ray y = y0 cos(x/√(1−y0²)) in a parabolic profile, perfect imaging by the fish-eye (optical length π from (0.5, 0) to (−2, 0)), the Luneburg focus, T = 2 arctan r for the fish-eye wavefront, and conservation of |n dr/ds| = n."
flow:
  - { icon: pencil, label: "Type n" }
  - { icon: curve, label: "Trace" }
  - { icon: target, label: "Fermat" }
  - { icon: check, label: "Check" }
---

## What it does

Light in a glass, in warm air or in a lens whose material changes from place to place does not travel in straight lines. Where the refractive index n is larger, light is slower, and rays bend toward the higher index. The tool takes any n(x, y) you type and traces rays through it by the ray equation, d/ds (n dr/ds) = ∇n, one of the basic equations of geometrical optics. A ray is followed with a fourth-order Runge–Kutta solver that keeps the quantity |n dr/ds| equal to n, and the worst drift is shown as a check.

Three pictures come from the same n. Rays (from a point source or a parallel beam) show where the light goes. Wavefronts, drawn on request, solve the eikonal equation |∇S| = n by fast marching: they are the surfaces of equal optical distance from the source, and they cross the rays at right angles. The Fermat test lets you drag a trial path between two points A and B and compares its optical length (the integral of n along it) with the true ray, which is the path that makes that length stationary. For the equation behind the wavefronts as a general PDE, see the [[pde-explorer]]; for another "least time" problem solved by calculus, try the [[calculus-of-variations]] tool.

## How to use it

1. Pick an example or type your own n using x and y, for example `1.5 - 0.2*y` (a linear gradient) or `2/(1+x^2+y^2)`.
2. Choose a point source (drag A) or a parallel beam; set the direction, the fan angle and the number of rays.
3. Tick Wavefronts to see the equal-distance curves, and tap the picture away from a handle to read n there.
4. Tick Fermat test, drag B and the two orange handles, and watch the optical length of your path against the true ray.

## What each setting does

- **Shade by n**: darker blue means higher n; grey blocks mark places where n is undefined or not above zero.
- **Mark crossings**: red dots where neighbouring rays cross, the start of a caustic (the ray model says infinite brightness there).
- **Wavefronts**: fast marching on a 141 × 141 grid. It keeps only the first arrival of the light, so it cannot draw a folded wavefront behind a caustic. The checked difference between |∇S| and n is shown.
- **Fermat test**: scans all launch angles from A, refines each ray that passes B, and lists their optical lengths. "Put the trial path on the true ray" shows that the length is then stationary.

## Worked example

Take the Maxwell fish-eye, n = 2/(1 + x² + y²). Put the source at (0.5, 0): every ray is a circle, and all of them pass through the mirror point (−0.5/0.25, 0) = (−2, 0). Tick Fermat test with B at (−2, 0): the true ray has optical length π = 3.1416, and so does every other ray you launch, which is why the fish-eye is a "perfect" lens. Check the wavefront too: from the centre, the optical distance to radius r is ∫ 2/(1 + r²) dr = 2 arctan r, which equals 2.214 at r = 2.

## FAQs

**Where does it fail?** Three cases are in the examples. A glass ball produces a caustic: rays cross, the wavefront folds, and fast marching shows only the first arrival. The black-hole-like index 1/(1 − 1/r) grows without limit near r = 1, so rays that come close are swallowed, and a negative n has no meaning for light at all. The ray model also ignores diffraction and polarisation.

**Is the black-hole example real general relativity?** No. It is only an optical analogy with that formula; real light bending near a black hole needs the full geometry, which this tool does not do.

**Why two rays in the mirage?** The direct ray and the one that dips toward the hot ground and curves back up both join the same two points, so the viewer sees two images, one upside down. The size of the effect is exaggerated here.

**Is anything uploaded?** No. Everything is computed in your browser.
