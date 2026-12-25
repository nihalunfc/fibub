---
name: Shock tube
num: 3953
shelf: science
code: T1654
section: fluid-dynamics
title: "Shock tube: exact Riemann solver, HLLC, Roe and MUSCL schemes online"
seoTitle: "Shock tube simulator: Riemann solver, HLLC, Roe, MUSCL"
seoDescription: "Free shock tube solver: exact Riemann solution of the Euler equations next to Godunov, HLL, HLLC and Roe schemes with limiters, plus the Burgers equation."
summary: "Solve the shock tube problem of a perfect gas exactly and with finite-volume schemes (Godunov, Rusanov, HLL, HLLC, Roe) with MUSCL slope limiters, compare their errors, and try the Burgers equation too."
status: live
ads: true
order: 3953
icon: curve
works: offline
updated: 2026-12-08
related: [lattice-boltzmann, pde-explorer, potential-flow, ode-solver, boundary-layer, mhd-solver, sedov-taylor]
sources:
  - "Toro, E. F. (2009), Riemann Solvers and Numerical Methods for Fluid Dynamics, 3rd ed., Springer: exact Riemann solver (chapter 4), HLL and HLLC fluxes with pressure-based wave speeds (chapter 10), Roe flux (chapter 11), MUSCL and slope limiters (chapter 13), the five standard test problems."
  - "Godunov, S. K. (1959), Mat. Sb. 47, 271. Harten, A., Lax, P. D. and van Leer, B. (1983), SIAM Review 25, 35 (HLL). Roe, P. L. (1981), J. Comput. Phys. 43, 357. Van Leer, B. (1979), J. Comput. Phys. 32, 101 (MUSCL)."
  - "Burgers equation exact solution: Hopf-Lax formula, Evans, Partial Differential Equations, 2nd ed. (AMS, 2010), section 3.4."
  - "Stiffened gas: Harlow and Amsden (1971), J. Comput. Phys. 8, 197; Saurel, R. and Abgrall, R. (1999), J. Comput. Phys. 150, 425 (the water-air tube; carrying the stiffness with the flow keeps pressure steady at the interface, Abgrall 1996, J. Comput. Phys. 125, 150). The exact solver is Toro's method in the shifted pressure p + p∞."
  - "Stiffened-gas exact solver checked against an independent python solver (Hugoniot energy relation and an ODE for the rarefaction, scipy) in tests/research2/shock-tube-stiffened.ref.py, and with p∞ = 0 bit for bit against the earlier ideal-gas results."
  - "Checked against scipy (brentq on the pressure function for the star states), an independent numpy HLL scheme, conservation identities and characteristics for Burgers, in tests/research2/shock-tube.mjs."
flow:
  - { icon: sliders, label: "Two gases" }
  - { icon: curve, label: "Solve" }
  - { icon: check, label: "Compare" }
---

## What it does

A shock tube is a long tube with a thin wall in the middle, high pressure gas on one side and low pressure gas on the other. Break the wall and three waves leave: a shock, a contact (the boundary between the two gases) and a rarefaction fan. This is the Riemann problem, and it is the standard test for every code that solves the equations of compressible gas flow. This tool solves it exactly, runs five finite-volume schemes on the same problem, and plots both so you can see what each scheme gets right and where it smears or rings. It covers the everyday jobs people open Clawpack or Athena for when they first test a flux function or a limiter: the exact solver, first and second order Godunov-type schemes, and the one-dimensional Burgers equation as the simplest shock-forming equation.

You can set any two gas states, give each side its own γ and a stiffness p∞ (so a liquid such as water against air is possible), pick one of the nine examples (the seven classic problems below plus two water tubes) (Sod, the 123 problem, the strong blast, colliding shocks, a stationary contact, Lax, a Mach 3 shock, a water-air tube, a water tube) or switch to Burgers. For the step before or after, see [[lattice-boltzmann]] for another way to simulate fluids, [[pde-explorer]] for other equations on a grid and [[ode-solver]] for the time stepping itself.

## How to use it

1. Choose an example. The plots and the table appear at once: dots are the numerical solution, the line is the exact one.
2. Change the left and right gas (density, velocity, pressure) or γ, and the diaphragm position.
3. Pick a scheme and a slope limiter. "none" means first order; the other four make it second order (MUSCL reconstruction of density, velocity and pressure with a two-step Runge-Kutta time step).
4. Raise the number of cells and watch the error fall. The table "Which scheme is best here?" runs all five schemes at your settings.
5. Tick "Closed tube" to put reflecting walls at both ends. The exact curve then switches off once a wave reaches a wall, because it assumes an infinite tube.
6. Copy the result, download the profiles as CSV, or download the figures and report.

## What each setting does

- **Left and right state**: density ρ, velocity u and pressure p on each side of the diaphragm at time 0.
- **γ**: ratio of specific heats, 1.4 for air, 5/3 for a monatomic gas, about 4.4 for water.
- **Stiffness p∞** (left, and right if it differs): turns the gas into a stiffened gas, p = (γ − 1) ρ e − γ p∞, the usual simple model for a liquid. 0 is an ordinary gas; water is about 6·10⁸ Pa. The sound speed is √(γ (p + p∞) / ρ). Use SI units for water (kg/m³, Pa, m/s, seconds). The right side takes its own γ and p∞ if you fill them in (empty means the same as the left), which makes a two-material tube such as water against air. Pressure may then be negative (the liquid is in tension) as long as p + p∞ stays above 0.
- **Scheme**: Godunov solves the exact Riemann problem at every cell face (most accurate, slowest); Rusanov is the simplest and most diffusive; HLL uses two wave speeds and smears contacts; HLLC restores the contact; Roe linearises the problem and uses an entropy fix so it does not make expansion shocks. With two materials the stiffness and γ are carried with the flow (not averaged between cells), so a water-air interface at rest keeps its pressure and velocity; Godunov, HLLC and Roe do this well, Roe switches to HLLC at the material interface, and Rusanov and HLL smear the interface and leave small pressure ripples there.
- **Limiter**: minmod is the most cautious, van Leer and MC are in the middle, superbee is the sharpest and squares off smooth waves.
- **CFL number**: the time step as a fraction of one cell crossing time of the fastest wave. Keep it at 0.9 or below.
- **Time and cells**: the end time and the grid size, up to 4000 cells.

## How it works

The Euler equations ρ_t + (ρu)_x = 0, (ρu)_t + (ρu² + p)_x = 0, E_t + (u(E + p))_x = 0, with E = p/(γ − 1) + ρu²/2, are advanced by the finite-volume update U_i' = U_i − (dt/dx)(F_(i+1/2) − F_(i−1/2)). The exact solver finds the pressure p* in the middle by solving f_L(p) + f_R(p) + (u_R − u_L) = 0, where each f is the shock curve for p above the side's pressure and the rarefaction curve for p below it, then u* follows. The waves are then found from the shock speed (Rankine-Hugoniot) or the fan edges. For a stiffened gas the same equations hold in the shifted pressure P = p + p∞: the shock curve has B = ((γ − 1)/(γ + 1)) p_K + 2γ p∞/(γ + 1) and the fan uses c = √(γ P / ρ), each side with its own γ and p∞. If the two sides fly apart fast enough that no pressure satisfies the equation, a vacuum forms and the tool says so. Positivity is checked at every step, and the run stops with a message instead of showing nonsense.

## Worked example

The Sod problem (left ρ, u, p = 1, 0, 1; right 0.125, 0, 0.1; γ = 1.4) gives a middle pressure p* = 0.30313 and middle velocity u* = 0.92745 (found here and by scipy's brentq). The density is 0.42632 left of the contact and 0.26557 right of it. A rarefaction runs from speed −1.1832 to −0.0703 and a shock moves at 1.7522, a Mach number of 1.75 relative to the gas ahead of it. At t = 0.2 on 200 cells with HLLC and van Leer the mean density error is 0.0029, against 0.011 first order. The five schemes with van Leer give 0.0027 (Godunov), 0.0037 (Rusanov), 0.0030 (HLL), 0.0029 (HLLC) and 0.0027 (Roe).

A stiffened-gas worked number (checked against an independent python solver to 1e-12): water at ρ = 1000 kg/m³, p = 10⁹ Pa (γ = 4.4, p∞ = 6·10⁸ Pa) against air at ρ = 50 kg/m³, p = 10⁵ Pa (γ = 1.4) gives a middle pressure p* = 1.41905·10⁷ Pa and a middle velocity u* = 482.61 m/s, with the water at 804.44 kg/m³ and the air shocked to 288.17 kg/m³: a rarefaction runs into the water, a Mach 11 shock into the air. With p∞ = 0 the answers are identical, bit for bit, to the ideal-gas results above.

## Limits

The real packages do far more: several dimensions, adaptive mesh refinement, full real-gas equations of state (here only the ideal and the stiffened gas), source terms and parallel runs. This tool is one dimension, an ideal or stiffened gas, at most two materials, uniform grid, two states only, and transmissive or reflecting ends. It is for learning, checking a flux function or limiter, and quick comparisons, not for production flow simulation.

## FAQs

**Why does the contact look smeared even with a sharp scheme?** Contacts only move with the flow, so nothing steepens them. Schemes that carry the contact wave (HLLC, Roe, Godunov) with a sharp limiter such as superbee keep it narrowest.

**Why does the exact curve vanish?** In a closed tube a wave has hit a wall and reflected, which the infinite-tube solution does not include. Run to an earlier time to compare.

**Why does the 123 problem sometimes fail?** The gas almost forms a vacuum in the middle, where pressure and density are close to zero. Low-order schemes with a small CFL number cope best.

**What does the Burgers mode add?** It is the simplest equation that makes shocks. Its exact solution (a Hopf-Lax minimisation) lets you see which scheme gets the shock speed, a rarefaction fan and the transonic point right.
