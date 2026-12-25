---
name: Neural fields
num: 3358
shelf: science
code: T1335
section: applied-mathematics
title: "Neural fields and Turing patterns: Gray-Scott, Lenia and Amari simulator (free)"
summary: "Watch Turing spots and stripes grow on a flat torus, a donut and a sphere, drift Lenia creatures around and poke an Amari neural field, with the broken settings (dying, flooding, blow-ups) one tap away."
status: live
ads: false
order: 3358
icon: sliders
works: offline
updated: 2026-12-07
related: [pde-explorer, ode-solver, chaos-explorer, fractal-explorer, equation-atlas, eigen-visualiser, sde-simulator, physics-informed-nets]
sources:
  - "Gray-Scott reaction-diffusion: Gray and Scott (1984); feed and kill families named by Pearson (1993), Science 261, 189. Laplacian on the donut: finite-volume Laplace-Beltrami operator for the metric of a torus of radii R and r; on the sphere: nearest-neighbour graph Laplacian on Fibonacci points, calibrated to the l = 1 spherical harmonic."
  - "Lenia: Bert Chan (2019), Lenia: Biology of Artificial Life, Complex Systems 28(3); kernel core exp(4 - 1/(r(1-r))) and growth 2 exp(-(u-mu)^2/(2 sigma^2)) - 1, convolution by FFT."
  - "Neural field: Amari (1977), Dynamics of pattern formation in lateral-inhibition type neural fields, Biological Cybernetics 27, 77; bump-width equation W(a) = -h checked against the simulation in tests/eqviz2/neural-fields.mjs."
flow:
  - { icon: sliders, label: "Pick" }
  - { icon: pointer, label: "Poke" }
  - { icon: curve, label: "Watch" }
  - { icon: target, label: "Break it" }
---

## What it does

This tool runs three famous "fields" of numbers that update themselves, and draws them live. **Spots and stripes** is the Gray-Scott reaction-diffusion system: two chemicals, u and v, spread through a dish while v feeds on u. Alan Turing showed in 1952 that this kind of competition can turn a smooth, boring mixture into spots, stripes and mazes, and the same maths is used to explain animal coats and fingerprints. Here it runs on a wrap-around square (a flat torus), on the surface of a donut, and on a sphere, so you can see a pattern curve round a shape instead of stopping at an edge. **Lenia** is a continuous version of the Game of Life: every cell holds a number between 0 and 1, each cell looks at a smooth ring of neighbours, and a bell-shaped "growth rule" decides whether it grows or shrinks. With the right settings, soft creatures that hold their shape and drift appear. **Neural field** is Amari's 1977 model of a sheet of neurons where nearby neurons excite each other and distant ones inhibit each other; it makes a bump of activity that can hold a memory, or rows of bumps.

Every model has examples marked "Broken": spots that die, a pattern that dissolves because both chemicals spread equally, a time step that is too big and blows up, a Lenia creature that starves or blurs, a neural field that forgets or runs away. Each one says in one line why. Nothing is uploaded; it all runs on your device. These are the "learned and emergent" cousins of the equations in the [[pde-explorer]]; for the plain heat and wave equations start there, and for one-variable dynamics see the [[ode-solver]] or the [[chaos-explorer]].

## How to use it

1. Pick a model at the top and an example from the list. It starts running at once.
2. Tap or click the picture to poke it: a tap adds a drop of the chemical, some Lenia noise, or a push of activity. On the donut and sphere, drag to turn the shape.
3. Move a slider to change the rules while it runs. The sliders that change the size of the world or the kernel restart it.
4. Read the status under "Numbers": Pattern, Died, Flat, Alive, Flooded, Runaway or Blew up, with the numbers behind it.
5. Download a PNG of what you see or a CSV of every cell.

## What each setting does

- **Feed rate F**: how fast fresh u is added everywhere. Too much washes the spots out.
- **Kill rate k**: how fast v is removed. Too much and v dies. Only a narrow band of (F, k) makes patterns.
- **u spreads at / v spreads at**: how fast each chemical diffuses. Turing patterns need u to spread faster than v; make them equal and the pattern fades.
- **Time step**: the size of each update. Above the safe limit the explicit method blows up (tick the box to try).
- **Growth centre μ and width σ (Lenia)**: the neighbourhood fullness that makes a cell grow, and how forgiving that is.
- **Kernel radius and rings (Lenia)**: how far each cell looks, and whether it looks at one ring or several.
- **Excitation and inhibition (neural field)**: strength and reach of the push for and against firing; **Resting level h** is where neurons sit when left alone; **Sharpness** 0 means a neuron is simply on or off.

## Worked example

Choose "Mitosis" with F = 0.0367 and k = 0.0649. The empty state (u = 1, v = 0) is always steady, and here there is no uniform reacting state at all, because the test 4(F + k)² = 0.0413 is bigger than F = 0.0367. So v can only survive in spots held up by diffusion, and each spot that grows too big pinches in two: the "Spots and stripes" count under Numbers climbs from 4 seeds to 16 after 3,500 time units on a 96 by 96 grid. Now set F = 0.04, k = 0.06: 4(F + k)² = 0.04 = F exactly, and the reacting state sits at u = 0.5, v = 0.2, the point where the two uniform states merge and vanish. For the neural field, the "bump that remembers" example has a stable bump of width 2.97 from Amari's equation; the simulation settles within about 0.1 of that.

## FAQs

**Is this a real simulation or an animation?** Real: the Gray-Scott and neural field equations are stepped on a grid, and Lenia is computed with a fast Fourier transform. The checks in the repository compare it with exact results such as the sphere's Laplacian of a spherical harmonic.

**Why do my Lenia creatures die?** Most settings do. Lenia lives in a thin band of μ and σ; the examples are tuned, and the Broken ones show how it fails.

**Is the sphere exact?** It is a neighbourhood-graph approximation tuned to the first spherical harmonic: within about 3% for the next two. The donut uses an exact finite-volume form of the surface Laplacian.

**What can it not do?** It does not fit real animal patterns to photos, and the grid sizes are kept small so a phone can run it.
