---
name: Optimiser paths
num: 3919
shelf: science
code: T1632
section: applied-mathematics
title: "Optimiser paths: gradient descent, momentum, Adam and Newton racing on a function of x and y (free)"
summary: "Watch gradient descent, momentum, Nesterov, AdaGrad, RMSprop, Adam and Newton race down a contour map of any f(x, y): loss curves, step-size slider, condition number and the cases where each one fails."
seoTitle: "Gradient descent visualiser: Adam, momentum, Newton"
status: live
ads: false
order: 3919
icon: sliders
works: offline
updated: 2026-12-08
related: [optimisation-solver, neural-network-toys, lagrange-multipliers, surface-plotter, numerical-methods, eigen-visualiser, equation-atlas, travelling-salesman, genetic-algorithms, reinforcement-learning, swarm-intelligence, automatic-differentiation]
sources:
  - "Update rules: Polyak (1964) heavy ball; Nesterov (1983) accelerated gradient; Duchi, Hazan and Singer (2011) AdaGrad; Tieleman and Hinton (2012) RMSprop; Kingma and Ba (2015) Adam, with their default constants (momentum 0.9, beta1 0.9, beta2 0.999, epsilon 1e-8); Newton's method as in Nocedal and Wright, Numerical Optimization (2nd ed., 2006)."
  - "Test functions: Rosenbrock (1960), Beale, Himmelblau and Rastrigin, as listed in the Virtual Library of Simulation Experiments (sfu.ca/~ssurjano) with their known minima, which tests/eqviz2/optimiser-paths.mjs checks. Rates for quadratics: gradient descent shrinks the error by (kappa - 1)/(kappa + 1) per step at the best step size 2/(L + mu) (Nesterov, Introductory Lectures on Convex Optimization, 2004)."
flow:
  - { icon: pencil, label: "Pick f(x,y)" }
  - { icon: sliders, label: "Step size" }
  - { icon: curve, label: "Race" }
  - { icon: target, label: "Break it" }
---

## What it does

An optimiser looks for the lowest point of a function by taking steps downhill. This tool draws a function of two variables as a contour map (dark is low, light is high) and lets seven classic methods start from the same spot and race: plain gradient descent, momentum, Nesterov momentum, AdaGrad, RMSprop, Adam and Newton's method. Each leaves a coloured path on the map, a loss curve underneath shows how fast it is closing in, and the results list says in words what happened to each one: reached a minimum, still moving, stopped on a saddle, or flew off to infinity.

Pick a ready-made landscape (the Rosenbrock banana valley, Beale's canyon, Himmelblau's four bowls, a saddle, a stretched bowl, the dimpled Rastrigin field) or type your own formula in x and y. The slope and curvature are worked out for you. Press Play to watch the paths grow step by step, or tap the map to move the start point. A card at the bottom shows how the number of steps grows with the condition number of a bowl, the one number that explains most of the difference between these methods. Use it alongside [[optimisation-solver]] for constrained problems, [[lagrange-multipliers]] when there is a constraint, and [[neural-network-toys]] to see the same methods train a network.

## How to use it

1. Choose an example, or type f(x, y) using x, y, + - * / ^, sin, cos, exp, ln, sqrt, abs and pi.
2. Tick the methods that should race. Fewer lines are easier to read.
3. Set the step sizes. Gradient descent, momentum and Nesterov share one; AdaGrad, RMSprop and Adam share another because they work on a different scale.
4. Press Play, or drag the step slider. Tap the map to move the start. Tap the loss graph to read every method's loss at that step.
5. Download the map as a PNG or all the paths as a CSV file.

## What each setting does

- **Step size.** How far a method moves per unit of slope. Too small and it crawls. Too big and it overshoots, and past 2/L (L is the steepest curvature) plain gradient descent diverges.
- **Momentum** keeps 90 % of the previous step, so it builds speed along a steady slope and smooths out zig-zags.
- **Nesterov** measures the slope where the momentum is about to carry it, which damps the overshoot.
- **AdaGrad, RMSprop and Adam** divide each direction's step by the size of its recent slopes, so steep and shallow directions move at similar speeds.
- **Newton** uses the Hessian (second derivatives) to jump to the bottom of the best-fitting bowl. The share-of-step slider damps it.
- **Steps (at most)** caps the run. A method stops early when the slope falls below one millionth.
- **Window** sets the part of the plane shown.

## Worked example

Take the bowl f = (x² + 50y²)/2 from (2, 1) with gradient descent at step size 0.01. The bowl is 50 times steeper in y than in x (condition number κ = 50). Each step multiplies y by 1 − 0.01 × 50 = 0.5, but x only by 1 − 0.01 = 0.99. After 100 steps y is about 8 × 10⁻³¹ but x is still 0.732, so f is 0.268: the method is stuck crawling along the shallow direction. Newton solves the same bowl in one step. On Rosenbrock from (−1.2, 1), Newton arrives in 6 steps, momentum at step size 0.001 reaches 1.5 × 10⁻¹² after 3000 steps, and plain gradient descent is still at f = 0.025.

## FAQs

**Which optimiser is best?** None, on every landscape. Adam is forgiving about step size, momentum is excellent on smooth valleys, and Newton is unbeatable on bowls but needs second derivatives and misbehaves away from a minimum. The "Broken" examples show each failing.

**What do the broken examples show?** A step size past 2/L (gradient descent diverges), Newton landing on a saddle point, Newton on a dome-shaped region, and a plateau where the slope is so small that gradient descent stops without being at a minimum.

**Why do all methods end in a dimple on Rastrigin?** Going downhill only finds a local minimum. Finding the global one needs restarts or other global methods.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline.
