---
name: Magnetic pendulum
num: 3927
shelf: science
code: T1603
section: applied-mathematics
title: "Magnetic pendulum: basins of attraction and chaos over three magnets (free)"
summary: "Let a pendulum go over three or more magnets with friction and colour every start by the magnet it settles on. See the braided fractal borders, follow one path, test how a tiny change flips the result, and measure the border's dimension."
seoTitle: "Magnetic pendulum fractal simulator"
status: live
ads: false
order: 3927
icon: orbit
works: offline
updated: 2026-12-08
related: [chaos-explorer, ode-solver, fractal-explorer, pendulum-lab, equation-atlas]
sources:
  - "Model: the pendulum over magnets with friction in the form used in H.-O. Peitgen, H. Juergens and D. Saupe, Chaos and Fractals: New Frontiers of Science (Springer, 1992), chapter 13: x'' = -w2 x - r x' + sum (c_i - x) / (|c_i - x|^2 + h^2)^(3/2). Defaults: pull w2 = 0.5, friction r = 0.2, height h = 0.3, magnets on a circle of radius 1."
  - "Boundary dimension by the uncertainty exponent: C. Grebogi, S. W. McDonald, E. Ott and J. A. Yorke, Final state sensitivity, Physics Letters A 99 (1983) 415-420. Wada basins: Kennedy and Yorke, Basins of Wada, Physica D 51 (1991)."
  - "Computed in your browser with fourth-order Runge-Kutta, step 0.05 for the picture and 0.02 for the paths; a bob has settled when it is within 0.1 of a magnet and slower than 0.08."
flow:
  - { icon: sliders, label: "Set magnets" }
  - { icon: pointer, label: "Tap a start" }
  - { icon: curve, label: "See basins" }
  - { icon: check, label: "Measure" }
---

## What it does

Hang a pendulum bob over three magnets. Let go of it at rest and it wanders, is tugged towards each magnet in turn, loses energy to friction and finally stops over one of them. Which one? This tool answers that for every starting point on the plane at once: each pixel is coloured by the magnet a bob let go there ends on. Close to the middle the colours form a smooth pattern, but towards the edges the three colours braid into thin interleaved arms. Near a border you cannot predict the winner: a bob let go a hair's width away can end on a different magnet. That is the picture of chaos as sensitivity to the start, and the borders are fractal curves.

The equation of motion is a pull towards the middle, friction, and a force from each magnet that is softened by the height of the bob above them. Tap anywhere and the tool follows that bob, and a second bob started a tiny distance away, so you can watch their paths part. For other pictures of the same kind of sensitivity see [[chaos-explorer]], and for the differential equation solvers behind it, [[ode-solver]]. Basins with fractal borders also appear in the escape pictures of [[fractal-explorer]].

## How to use it

1. Pick an example, or choose the number of magnets (1 to 7) or type positions as `x,y; x,y; ...`.
2. Move the **Friction** and **Height** sliders. The picture redraws in a moment, coarse first and then finer.
3. Tap the picture to let a bob go. The path is drawn in black and white, and a message says which magnet it reached and how long it took.
4. Tick **Second bob, a hair away** and choose the gap to see whether a tiny change flips the result.
5. Use **Zoom in here** after a tap to magnify around that point: the braids repeat at every scale.
6. Press **Measure the border** for its fractal dimension.

## What each setting does

- **Friction**: how fast energy is lost. High friction gives fat, simple basins; low friction gives thin braids and long waits.
- **Height of the bob**: how close the bob hangs above the magnets. A low bob feels sharp spikes of force, a high bob a gentle pull.
- **Magnets and positions**: where the magnets sit. The first magnet is orange, then blue, green, pink and so on.
- **Gap**: how far apart the two bobs start (0.01, 0.0001 or 0.000001).
- **Border dimension**: 2 minus the exponent a, where the share of starts whose winner changes grows like (distance moved) to the power a. A smooth border gives 1, and the more tangled it is, the nearer 2.

## Worked example

Take three magnets, friction 0.2, height 0.3, and tap the start (1.2, 0.3): the bob settles on the green magnet after about 17 time units. In the tool's check, rotating any start by 120 degrees moves the winner by exactly one magnet, which is the symmetry of the setup. Now lower friction to 0.02: after 150 time units at least a quarter of the starts have still not stopped, and they turn grey. The picture is then noise, not a basin map, because the pendulum has not finished moving.

## FAQs

**Why is the border called Wada?** With three or more magnets the border of one basin can also be the border of all the others: every point on the border touches all the colours. This is the Wada property, and the fine braids are its sign.

**Why does low friction break the picture?** With almost no friction the bob keeps swinging for a very long time, and any time limit cuts the run off before it has chosen. The grey pixels are starts that did not settle within 150 time units.

**Can the bob balance between magnets?** Only exactly: with two exactly mirrored magnets, a bob started on the middle line never picks one, and the "knife edge" example shows it. A hair off the line it does.

**Is it exact?** It is a numerical solution with a fixed step; very close to a border the numerical errors can flip a result, as they would in nature with real noise. The step check in the tool's tests agrees on nearly all random starts when the step is cut by four.
