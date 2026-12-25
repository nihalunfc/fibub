---
name: Phase field
num: 4240
shelf: science
code: T1940
section: phase-and-thermal-behaviour
title: "Phase-field simulator: Cahn-Hilliard spinodal decomposition and Allen-Cahn coarsening online"
seoTitle: "Phase-field simulator: Cahn-Hilliard, free"
seoDescription: "Simulate Cahn-Hilliard spinodal decomposition and Allen-Cahn coarsening, fit the L ~ t^(1/3) law and draw free-energy curves with binodal and spinodal."
summary: "Run Cahn-Hilliard and Allen-Cahn phase-field simulations on a periodic grid, watch spinodal decomposition and coarsening, fit the growth law of the domain size, read the structure factor, and draw free-energy curves with their binodal and spinodal points."
status: live
ads: true
order: 4240
icon: sliders
works: offline
updated: 2026-12-08
related: [ginzburg-landau, turing-pattern-simulator, pde-explorer, phase-diagram-calculator, lattice-monte-carlo]
sources:
  - "Cahn, J. W. and Hilliard, J. E. (1958), J. Chem. Phys. 28, 258. Allen, S. M. and Cahn, J. W. (1979), Acta Metall. 27, 1085. Chen, L. Q. and Shen, J. (1998), Comput. Phys. Commun. 108, 147 (stabilised semi-implicit Fourier spectral scheme). Lifshitz, I. M. and Slyozov, V. V. (1961), J. Phys. Chem. Solids 19, 35 (t^(1/3) law)."
  - "Checked against scipy (RK45 on the same equations, quad for the interface tension, brentq for the binodal) and exact identities in tests/research2/phase-field.mjs."
flow:
  - { icon: sliders, label: "Set" }
  - { icon: curve, label: "Run" }
  - { icon: check, label: "Fit" }
---

## What it does

A **phase-field model** describes a mixture or a crystal with one smooth field, here φ, that is about −1 in one phase and +1 in the other and changes over a thin interface. The free energy is f(φ) = (1 − φ²)²/4 plus ε²|∇φ|²/2, and φ moves downhill on it. This tool solves the two classic equations on a periodic square grid: **Cahn-Hilliard**, ∂φ/∂t = ∇²(φ³ − φ − ε²∇²φ), where φ is a conserved composition (an alloy or polymer blend separating), and **Allen-Cahn**, ∂φ/∂t = −(φ³ − φ − ε²∇²φ), where it is not conserved (an order-disorder transition or grain growth). It does the first-look jobs people otherwise set up in a phase-field code such as MOOSE or PRISMS-PF: quench a mixture, watch the pattern appear and coarsen, and measure how the domain size grows. Everything runs in your browser and nothing is uploaded.

Besides the movie you get the free energy and the domain size against time on log axes, with the fitted exponent and the theory line, the structure factor S(k), and a second card with free-energy curves (the double well, or the regular-solution model below its critical temperature) showing binodal and spinodal points and the growth rate of small waves. For a related model with a complex field see [[ginzburg-landau]]; for pattern formation with reactions see [[turing-pattern-simulator]]; for other equations on a grid use the [[pde-explorer]].

## How to use it

1. Pick an example, or set the equation, grid, ε, mean composition φ₀ and noise. The run starts at once; Stop pauses it, Run starts again from a fresh random start.
2. Watch the field. The domain-size plot should settle on a straight line of slope 1/3 (Cahn-Hilliard) or 1/2 (Allen-Cahn).
3. Compare S(k) with the dashed line k_m, the fastest-growing wave number of the linear theory.
4. In the lower card choose the free energy, the temperature T/Tc and a mean φ₀ to read the spinodal, the growth rate and the interface tension.
5. Download the history as CSV, the plots as PNG or SVG, the field as PNG, or a PNG, PDF or Word report.

## What each setting does

- **Equation**: Cahn-Hilliard keeps the average of φ fixed; Allen-Cahn lets it drift to the nearest well.
- **Grid points and spacing dx**: the box is n × dx on a side. The interface is about 3 ε wide (10 to 90 %), so keep ε/dx at 0.7 or more.
- **ε**: sets the interface width and the surface tension σ = (2√2/3) ε.
- **Mean φ₀**: 0 is a 50/50 mixture and gives an interconnected labyrinth; |φ₀| between 0.3 and 0.57 gives droplets; above 1/√3 = 0.577 the mixture is stable against small waves.
- **Noise**: the size of the random start. Too little noise slows the start.
- **Time step dt**: the scheme is stable for large steps, but accuracy is first order in dt, so halve it to check a result.

## The method

The spatial derivatives are exact on the periodic grid (Fourier spectral). In time the stiff linear part is taken implicitly and the nonlinear part explicitly, with a stabilising term a(φ̂ⁿ⁺¹ − φ̂ⁿ), a = 2, which keeps the free energy falling at large time steps (Chen and Shen 1998). The domain size is L = σ/F, the surface tension divided by the free energy per area: when the interfaces are thin, F is σ times the interface length per area, so L is the typical domain width. The structure-factor length 2π/⟨k⟩ is also in the table and the CSV. Linear theory for a small wave of number k about φ₀: growth rate −k²(3φ₀² − 1 + ε²k²) for Cahn-Hilliard (fastest at k_m² = (1 − 3φ₀²)/(2ε²)) and −(3φ₀² − 1 + ε²k²) for Allen-Cahn. The regular solution model f/RT = c ln c + (1 − c) ln(1 − c) + 2(Tc/T) c(1 − c) has spinodal c(1 − c) = T/(4Tc) and a binodal found by bisection from the equal-slope condition.

## Worked example

For φ₀ = 0 and ε = 1 the fastest wave has k_m = 0.7071, a wavelength of 8.886 and a growth rate of 1/4 per unit time; σ = 0.9428 and the 10-90 % interface width is 3.107 (all checked with scipy). The default run on 128 × 128 points with dt = 0.5 gives L ∝ t^0.34 over the last decade and a half, close to 1/3 (the check in the tests gives 0.336 ± 0.004 to t = 4000). For the regular solution at T = 0.5 Tc the binodal is at c = 0.02125 and 0.97875 and the spinodal at c = 0.14645 and 0.85355 (scipy brentq). Allen-Cahn with the same start gives an exponent near 0.5 (0.54 ± 0.04 in the test run) after the first domains form.

## Limits

This is the teaching core, not a multiphysics package. It has a single scalar field on a square periodic grid, a symmetric double well, constant mobility and no elasticity, anisotropy, fluid flow, solidification or grain-growth multi-order-parameter models. The regular-solution curves are for analysis only; the simulation uses the double well. A small grid has only a few domains at late times, so late-time exponents are noisy. Allen-Cahn runs from random noise can freeze into stripes on a periodic box.

## FAQs

**Why does my exponent differ from 1/3?** Early times are not yet in the scaling regime and late times suffer from the finite box. Use the 256 grid, a longer run, and read the slope only over the last decade of time.

**Why is the free energy plotted on log axes?** It falls as 1/L, so the slope should be minus the growth exponent.

**Can I use real materials?** The units are dimensionless. To convert, set the length unit to the interface width of your system and the time unit to the diffusion time across it.

**Is anything stored?** No. The run, the plots and the downloads stay in this tab.
