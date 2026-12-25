---
name: Kuramoto model
num: 3344
shelf: science
code: T1321
section: applied-mathematics
title: "Kuramoto model simulator: synchronisation, order parameter, chimera states and power-grid oscillators"
summary: "Simulate up to 2000 coupled phase oscillators: pick the frequency distribution and network, add phase lag, noise or inertia, watch r(t), and sweep the coupling to see the sync transition and hysteresis."
status: live
ads: true
order: 3344
icon: wave
works: offline
updated: 2026-12-07
related: [chaos-explorer, ode-solver, coupled-oscillators, network-metrics]
sources:
  - "Kuramoto, Y. (1975), Self-entrainment of a population of coupled non-linear oscillators, Lecture Notes in Physics 39, 420. Review: Acebron, J. A. et al. (2005), Rev. Mod. Phys. 77, 137; Strogatz, S. H. (2000), Physica D 143, 1. Ott, E. and Antonsen, T. M. (2008), Chaos 18, 037113. Phase lag: Sakaguchi, H. and Kuramoto, Y. (1986), Prog. Theor. Phys. 76, 576. Chimera: Abrams, D. M. and Strogatz, S. H. (2004), Phys. Rev. Lett. 93, 174102. Inertia and power grids: Filatrella, G., Nielsen, A. H. and Pedersen, N. F. (2008), Eur. Phys. J. B 61, 485; Rohden, M. et al. (2012), Phys. Rev. Lett. 109, 064101."
  - "Checked against numpy (RK4 on dense coupling matrices for every network type and the second-order model), scipy (self-consistency by quad and brentq, norm.ppf) and the Ott-Antonsen result, in tests/research2/kuramoto-model.mjs."
flow:
  - { icon: wave, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: check, label: "Check" }
---

## What it does

The **Kuramoto model** is the standard picture of how many rhythms fall into step: fireflies flashing together, neurons firing, generators in a power grid. Each of N oscillators has a phase and its own natural frequency, and the coupling K pulls every phase toward its neighbours: dθi/dt = ωi + (K/N) Σ sin(θj − θi − α). This tool runs the model for up to 2000 oscillators in your browser (in a background worker, so the page stays smooth) and is the everyday workbench people otherwise write in Python or MATLAB. It draws the phases on the circle, the phase of every oscillator, and the **order parameter** r(t) = |mean of e^{iθ}|: 0 for scattered phases, 1 for perfect sync.

Choose the natural frequencies (Lorentzian, Gaussian, uniform, two clusters, or two fixed values for identical or "generator and consumer" oscillators), the network (all-to-all, ring, small-world, random, the nonlocal ring that gives chimera states, or an adjacency matrix or edge list you type), a phase lag α (Sakaguchi), noise D and an inertia m for the second-order power-grid form. For coupled oscillators that are real masses on springs see [[coupled-oscillators]]; for the network measures of your own graph see [[network-metrics]]; for other nonlinear dynamics try the [[chaos-explorer]].

## How to use it

1. Pick an example, or set N, the frequency distribution and the network. Changing these restarts the run; the seed makes every run repeatable.
2. Move K, α, D or m while it runs and watch r(t) respond. Pause to look at one moment; Restart to begin again.
3. Open the sweep: it raises K step by step, waits, averages r, then lowers K again keeping the phases. The line is the mean-field theory for your distribution.
4. Copy the result, download r(t) or the sweep as CSV, the sweep plot as SVG, or a PNG, PDF or Word report.

## What each setting does

- **Evenly spaced frequencies** put the ωi at equal steps of probability, so a finite N looks like the smooth distribution; "random draws" add sampling noise.
- **Cut-off** limits a Lorentzian to ±(cut-off × width) and renormalises it, since a few huge frequencies would force a tiny time step. Theory is computed for the same cut distribution.
- **Start from** random phases, nearly in step, a twist round the ring, or the smooth-bump start used for chimera states.
- **Neighbours k, rewiring p, kernel A** shape the ring, small-world and nonlocal networks. For a network each oscillator's coupling is divided by its total link weight.
- **Inertia m** above 0 switches to m θ'' + θ' = ω + K Σ sin(θj − θi), the model of a grid of generators and loads.

## The theory shown

For a single-humped frequency density g the sync transition starts at **Kc = 2/(π g(0))** and above it r satisfies r = K r ∫ cos²θ g(K r sinθ) dθ over −π/2 to π/2, which the tool solves numerically. For a Lorentzian of width γ this is the Ott-Antonsen result r = √(1 − 2γ/K). There is no simple theory for two clusters or two-point frequencies, so no line is drawn for them.

## Worked example

For a Gaussian of σ = 1 the critical coupling is √(8/π) = 1.596, and at K = 2.4 the self-consistency equation gives r = 0.8510 (scipy's root finder gives the same). For N = 1000 Lorentzian oscillators of width 1 cut at 20 widths at K = 3, the simulation settles at r = 0.596 against 0.596 from the theory for the same cut distribution (the uncut formula √(1 − 2/3) = 0.577). Below Kc the order parameter stays near 1/√N.

## Limits

This is a mean-field and network Kuramoto workbench, not a general network-dynamics package: no Winfree model, no time-varying networks or delays, and nothing beyond 2000 oscillators. Noise uses a simple Euler-Maruyama kick after each RK4 step, so use small D for accuracy.

## FAQs

**Why does r never reach exactly 0 below Kc?** Finite N: random phases give r of about 1/√N.

**Why does a uniform distribution jump?** Its transition is first order, and the sweep up and down shows the hysteresis loop.

**What is a chimera?** A state where identical oscillators split into a synchronised part and a drifting part. Load the chimera example and read the phase-of-each-oscillator plot.
