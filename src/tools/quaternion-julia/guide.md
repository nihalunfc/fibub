---
name: Quaternion fractals
num: 3355
shelf: science
code: T1332
section: geometry-and-topology
title: "Quaternion fractals: 4D Julia sets, the Mandelbulb and a quaternion calculator (free)"
summary: "See 3D slices of four-dimensional quaternion Julia sets and the Mandelbulb, drawn by ray marching in your browser. Change c with four sliders, cut the fractal open, and try a quaternion calculator that shows why p times q is not q times p."
status: live
ads: false
order: 3355
icon: sigma
works: offline
updated: 2026-12-07
related: [fractal-explorer, complex-plotter, chaos-explorer, vector-lab-3d, matrix-transform, equation-atlas, four-d-viewer, riemann-surfaces, hopf-fibration, rotations-3d]
sources:
  - "Quaternion Julia sets: J. Hart, D. Sandin and L. Kauffman, Ray tracing deterministic 3-D fractals (SIGGRAPH 1989). Distance estimate 0.5 |q| ln|q| / |q'| from Hubbard and Douady."
  - "Mandelbulb: D. White and P. Nylander, Mandelbulb power formula (2009); distance estimator from I. Quilez. Quaternion rules: W. R. Hamilton (1843). The identities are checked in the tool's test file (i^2 = j^2 = k^2 = ijk = -1, |pq| = |p||q|). Pictures are fibub's own."
flow:
  - { icon: pointer, label: "Pick one" }
  - { icon: sliders, label: "Change c" }
  - { icon: eye, label: "Turn it" }
  - { icon: download, label: "PNG" }
---

## What it does

The famous Mandelbrot and Julia pictures come from one rule: take a complex number q, square it, add a constant c, and repeat. Points that never run away to infinity belong to the set. Complex numbers have two parts, so the picture is flat. **Quaternions** have four parts (a + b i + c j + d k), so the same rule q → q² + c makes a four-dimensional set. Four dimensions cannot be drawn, so the tool shows a **3D slice**: the first number is held fixed (the Slice slider) and the other three are x, y and z in the picture. A ray is fired from the camera for every pixel and walks forward by a safe distance until it touches the set. That method, ray marching with a distance estimate, is how these shapes are drawn in research and film.

The same page draws the **Mandelbulb**, a famous 3D fractal found in 2009 by repeating a triple-angle version of z^n. It looks like a 3D Mandelbrot set, but the last example explains why it cannot be one. A small **quaternion calculator** at the bottom multiplies two quaternions and shows that p·q and q·p differ. For the flat original see [[fractal-explorer]] and [[complex-plotter]]; for chaos from iterated rules in general, [[chaos-explorer]].

## How to use it

1. Pick an example, or choose Quaternion Julia, Mandelbulb or Quaternion Mandelbrot with the three buttons.
2. Watch the picture sharpen: a 40-pixel preview, then 96, then up to 320 pixels. Dragging redraws a rough preview at once and the sharp one a moment later, so the page stays smooth on a phone.
3. Drag to turn it, use + and − (or pinch) to zoom, and untick **Cut it open** to see the outside instead of the inside.
4. Move the sliders. In Julia mode the four **c** sliders reshape the set; a tiny change can alter everything.

## What each setting does

- **c real, i, j, k**: the constant added each step. c = 0 gives a smooth ball, and c inside the quaternion Mandelbrot set gives a connected shape.
- **Slice (real part)**: which 3D slab of the 4D set you see. Move it and the solid grows, shrinks or vanishes.
- **Power** (Mandelbulb): the n in z^n. More power means more lobes.
- **Iterations**: how many times the rule is applied before deciding "never escapes". Too few gives a fake, swollen shape; too many costs time.
- **Cut it open**: removes the half with x < 0 so you can see the inside structure.

## Worked example

Take c = −1 and the quaternion 0 (the origin). Step 1: 0² + (−1) = −1. Step 2: (−1)² + (−1) = 0. It is back where it started, so 0 never runs away and belongs to the set; the tool's test confirms it. Now take c = 0 and start at 2: 2, 4, 16, 256, ... it explodes. The distance estimate there is ln 2 ≈ 0.693, which is less than the true distance 1 to the unit sphere, so the ray marcher never steps through the surface. In the quaternion calculator, p = 1 + 2i and q = 3j + k: since i·j = k and i·k = −j, p·q = 3j + k + 6k − 2j = j + 7k, while q·p = 3j + k + 6(j·i) + 2(k·i) = 3j + k − 6k + 2j = 5j − 5k. Same two numbers, different answers, and both have the same size (|p||q| = √5 · √10).

## FAQs

**What are the broken examples?** Fatou dust: for c far from the Mandelbrot set the Julia set is infinitely many separate points, which a picture of pixels cannot show. Too few iterations gives a blobby shape that is simply wrong. A slice that misses the set draws nothing. And the Mandelbulb is not a true 3D Mandelbrot: there is no 3D number system where you can multiply and divide like complex numbers.

**Why quaternions?** They are the extension of complex numbers that still allows division, which is why they are used to rotate things in 3D in games, aircraft and robots. Multiplication stops being commutative.

**What can it not do?** It draws one slice at a time, not the whole 4D set, and only the squaring rule q² + c (plus the Mandelbulb powers). It uses the CPU in a background worker, so a final 320-pixel picture may take a few seconds on an old phone. Thin dust-like parts can be missed.
