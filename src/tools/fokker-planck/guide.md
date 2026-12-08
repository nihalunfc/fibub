---
name: Fokker-Planck
num: 4372
shelf: science
code: T2072
section: thermodynamics-and-statistical-physics
title: "Fokker-Planck: solve the equation, find stationary states, Kramers escape and first-passage times online"
summary: "Solve the one-dimensional Fokker-Planck equation for any drift and diffusion you type, with reflecting or absorbing walls, and compare with Boltzmann, Kramers escape rates and mean first-passage times."
seoTitle: "Fokker-Planck equation solver, 1D, free online"
status: live
ads: true
order: 4312
icon: sliders
works: offline
updated: 2026-12-08
related: [sde-simulator, random-walk-diffusion, ode-solver, pde-explorer]
sources:
  - "Scheme: Chang, J. S. and Cooper, G. (1970), A practical difference scheme for Fokker-Planck equations, J. Comput. Phys. 6, 1; the same exponential weights as Scharfetter and Gummel (1969), IEEE Trans. Electron Devices 16, 64."
  - "Equation, stationary states and first-passage times: Risken, H., The Fokker-Planck Equation (Springer, 1989); Gardiner, C., Stochastic Methods (Springer, 4th ed. 2009), chapter 5."
  - "Escape rate: Kramers, H. A. (1940), Brownian motion in a field of force and the diffusion model of chemical reactions, Physica 7, 284; review by Hanggi, Talkner and Borkovec (1990), Rev. Mod. Phys. 62, 251."
  - "Checked in tests/research2/fokker-planck.mjs against closed forms (Ornstein-Uhlenbeck moments, the sine series for diffusion between two walls, the gamma law of the Cox-Ingersoll-Ross process, the barometric law) and against numpy quadrature of the first-passage integral."
flow:
  - { icon: pencil, label: "Forces" }
  - { icon: sliders, label: "Walls" }
  - { icon: curve, label: "Watch" }
  - { icon: check, label: "Compare" }
---

## What it does

The Fokker-Planck equation says how the probability density p(x, t) of a randomly moving particle changes in time: ∂p/∂t = −∂(A p)/∂x + ∂²(D p)/∂x². A(x) is the average push (the drift) and D(x) the strength of the random kicks (the diffusion, D = b²/2 for the stochastic equation dX = A dt + b dW). It is the equation behind Brownian particles in a trap, chemical reactions crossing a barrier, interest-rate models, neurons and population noise.

This tool solves it for you without any random numbers. Type a potential (the page works out A = −U′/γ and D = kT/γ for an overdamped particle) or type A(x) and D(x) directly, choose reflecting or absorbing walls, a starting spike or bump, and watch the density move. It shows the stationary state, the mean and spread against time, the survival probability when a wall absorbs, the mean first-passage time from the backward equation, and for a double well the Kramers escape rate beside the exact one. It is the everyday job people reach for a short NumPy or FiPy script for; it is not affiliated with either. Paths and the same equations from the other side are in [[sde-simulator]]; the unbiased walk behind D is in [[random-walk-diffusion]], and the general partial-differential-equation solver is [[pde-explorer]].

## How to use it

1. Pick an example. The equation, box and start fill in and the result is shown at once.
2. Change anything: the potential, kT, γ, a number such as k = 1.5, the walls, the start, the end time. The result updates as you type.
3. Drag the time slider to see the density at any moment, with the stationary state and the start as dashed lines.
4. Download the density at that time or the whole run as CSV, or the figures and numbers as an image, PDF or Word report.

## What each setting does

- **Potential U(x), kT, γ**: an overdamped particle with friction γ at temperature kT feels the drift −U′(x)/γ and has D = kT/γ (the Einstein relation). Use x and the letters you define in "Your own numbers".
- **Drift A(x) and diffusion D(x)**: use these for noise that depends on position (D must be positive everywhere inside the box).
- **Reflecting wall**: nothing leaves; probability is conserved. **Absorbing wall**: a particle that touches it is gone (a sink); the page counts what has escaped through each wall.
- **Start spread**: 0 starts all the probability in one cell; a small spread starts a Gaussian bump.
- **Grid cells and time steps**: more cells resolve sharper features; more steps follow fast changes more closely. The defaults (800 cells, 600 steps) are fine for most problems.

## How the method works

The box is cut into cells. The flux J = A p − ∂(D p)/∂x through each cell face is written with exponential weights: with q = D p and w the integral of A/D across the cell, J = (1/h)[B(−w) q_i − B(w) q_(i+1)] where B(w) = w/(e^w − 1). This conserves probability exactly, never makes the density negative, and its stationary state on the grid is exactly p ∝ exp(∫A/D)/D, which is the Boltzmann law e^(−U/kT) when D is constant. Time stepping is Crank-Nicolson with two backward-Euler starting steps so a sharp start does not ring. The mean first-passage time T(x) comes from the transposed rate matrix (the backward equation A T′ + D T″ = −1). The Kramers panel also evaluates the exact integral T = ∫ exp(−F) ∫ exp(F)/D, with F = ∫A/D, on a fine grid.

## Worked example

The first example is an overdamped particle in the spring U = x²/2 with kT = 0.5 and γ = 1, started at x = 2 with spread 0.15. At t = 4 the exact mean is 2e^(−4) = 0.03663 and the page gives 0.03664; the exact spread is 0.70699 and the page gives 0.70699. The long-time state is a Gaussian of variance kT = 0.5. For pure diffusion with D = 1 between absorbing walls at 0 and 1, a particle starting at 0.3 leaves after 0.105 time units on average (x(1 − x)/2D), and the survival probability at t = 0.6 is 0.00276 from the sine series, which the page reproduces. In the double well U = x⁴/4 − x²/2 at kT = 0.1 (barrier 0.25 = 2.5 kT) the exact mean time to go from the left well to x = 0.8 is 64.24; the Kramers formula gives a rate of 0.01848 against the exact 0.01557, 19 % high at this low barrier, and at kT = 0.02 (barrier 12.5 kT) the two agree within 3.5 %.

## Limits

- One dimension, time-independent A and D. FiPy or a finite-element code handles several dimensions, moving boundaries and time-dependent coefficients. This tool has no periodic walls, jumps (master equation) or inertia (Kramers-Klein equation).
- D must stay positive in the box; where D reaches zero at a wall the solution can need a finer grid.
- The Kramers formula and the exact rate are for a particle starting in the well at the left wall of the box; set a reflecting left wall and an absorbing right wall (or a double well with both reflecting) to use the panel.
- The numerical error in a first-passage time is about 0.1 % with the default grid; the Kramers formula itself is an asymptotic result.

## FAQs

**Is the Fokker-Planck equation the same as the stochastic differential equation?** Yes: the Itô equation dX = A dt + b dW has the density that obeys it with D = b²/2. Paths and densities are two views of the same process, and the [[sde-simulator]] shows both.

**Why does my density flatten out and stop?** With reflecting walls it reaches the stationary state; the page shows the distance to it.

**Why is the Kramers rate not exactly the exact rate?** The formula assumes a high barrier compared with kT. The page gives both so you see where it holds.

**Is anything uploaded?** No. The solver runs in your browser and works offline.
