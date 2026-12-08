---
name: Symplectic maps
num: 4315
shelf: science
code: T2015
section: applied-mathematics
title: "Symplectic maps: standard map phase portrait, KAM breakup, Greene residue and chaotic diffusion"
summary: "Click to start orbits of the Chirikov standard map, the Hénon quadratic map or the Froeschlé 4D map, then measure Lyapunov exponents, rotation numbers, Greene residues (KAM breakup at K = 0.9716), chaotic diffusion D(K) and symplectic versus non-symplectic integrators."
status: live
ads: true
order: 4315
icon: sliders
works: offline
updated: 2026-12-08
related: [poincare-sections, chaos-explorer, circle-maps, dynamical-billiards, recurrence-explorer, ode-solver]
seoTitle: "Symplectic maps: standard map, KAM and Greene residue"
sources:
  - "Chirikov, B. V. (1979), A universal instability of many-dimensional oscillator systems, Physics Reports 52, 263."
  - "Hénon, M. (1969), Numerical study of quadratic area-preserving mappings, Quarterly of Applied Mathematics 27, 291."
  - "Froeschlé, C. (1972), Numerical study of the stochasticity of dynamical systems with two degrees of freedom, Astronomy and Astrophysics 16, 172."
  - "Greene, J. M. (1979), A method for determining a stochastic transition, Journal of Mathematical Physics 20, 1183."
  - "MacKay, R. S. (1983), A renormalization approach to invariant circles in area-preserving maps, Physica D 7, 283."
  - "Rechester, A. B. and White, R. B. (1980), Calculation of turbulent diffusion for the Chirikov-Taylor model, Physical Review Letters 44, 1586."
  - "Zolkin, T. et al. (2025), Geometry of almost-conserved quantities in symplectic maps, arXiv:2505.07224 (Hénon map islands and rotation numbers); Zolkin, T. et al. (2024), Isochronous and period-doubling diagrams for symplectic maps of the plane, arXiv:2412.05541."
  - "Hairer, E., Lubich, C. and Wanner, G. (2006), Geometric Numerical Integration, Springer. Yoshida, H. (1990), Construction of higher order symplectic integrators, Physics Letters A 150, 262."
flow:
  - { icon: sliders, label: "Pick a map" }
  - { icon: curve, label: "Tap orbits" }
  - { icon: sigma, label: "Residue" }
  - { icon: chart, label: "D(K)" }
---

## What it does

A symplectic (area-preserving) map is the simplest model of a Hamiltonian system: a rule that takes a point in phase space to the next point without ever squeezing or stretching areas. This tool draws the three classic ones and measures what researchers measure on them: the **Chirikov standard map** (a kicked rotor), the **Hénon quadratic map** and the **Froeschlé four-dimensional map** (two coupled standard-like maps). Tap the picture to start an orbit where you tap. Regular orbits draw closed curves (KAM tori) or chains of islands; chaotic ones scatter over an area. For each orbit you get the Lyapunov exponent, the rotation number and a check that the map really keeps area.

Below the portrait are the standard research tools of this field: **periodic orbits and Greene's residue**, which locate the breakup of the last torus at K = 0.9716; **chaotic diffusion D(K)** against the quasilinear value K²/4; and a comparison of **symplectic and non-symplectic integrators** on the pendulum. It covers the everyday jobs people write a short Python or Mathematica script for when they study these maps; it is not affiliated with any package. For the same standard map seen as a Poincaré section of a flow, use [[poincare-sections]]; for the one-dimensional cousin with Arnold tongues, [[circle-maps]]; for solving the underlying differential equations, the [[ode-solver|ODE solver]].

## How to use it

1. Pick an **example** or a **map**. Each example loads a preset, starts a few orbits and explains in one line what to look for.
2. **Tap the picture** to add an orbit; **Add 10 random orbits** fills the square; **Add golden-mean orbit** starts on the line p = 2π × 0.618…, which stays on a torus longest. Change K (or cos α, or β) and every orbit is recomputed at once.
3. Read the line under the picture: Lyapunov exponent, rotation number, and the area check.
4. Open **Greene residue**: type K, p and q for a periodic orbit of rotation number p/q, or press the Fibonacci button to see the breakup value close in on K = 0.971635.
5. **Chaotic diffusion** measures D over a range of K (it takes a few seconds; Stop ends it early). **Integrators** compares five methods on a pendulum.

## What each setting does

- **K**: how hard the kick is. K = 0 is free rotation. Around K = 0.9716 the last smooth curve around the cylinder breaks; for larger K momentum can wander freely.
- **cos α** (Hénon): the rotation angle of the linear part. Hénon used cos α = 0.24.
- **β** (Froeschlé): coupling between the two maps; with β = 0 they are independent.
- **Steps per orbit**: how many points each orbit gets (10 to 20,000).
- **Residue R = (2 − trace M) / 4**: for a periodic orbit with tangent matrix M after one period. 0 < R < 1 means the orbit is stable (an island sits around it); R below 0 or above 1 means it is unstable. Greene's criterion: a torus breaks when the residues of its rational approximants reach R = 1/4.
- **Rotation number**: the mean of p divided by 2π. It is the winding rate of an orbit around the cylinder.
- **D(K)**: defined by the mean square change of momentum, ⟨(Δp)²⟩ = 2 D n, measured on random starts.

## The method

The standard map is p′ = p + K sin q, q′ = q + p′ (both modulo 2π). The Hénon map is x′ = x cos α − (y − x²) sin α, y′ = x sin α + (y − x²) cos α. The Froeschlé map kicks both momenta with y′ = y + ∇V(x), then x′ = x + y′ on the unit torus, with V = −(K cos 2πx₁ + K cos 2πx₂ + β cos 2π(x₁ + x₂)) / 4π². Because the kick is the gradient of a potential, every one of these maps is symplectic; the page checks it numerically (det J = 1, or JᵀΩJ = Ω). The Hénon rotation number is the mean turn per step around the origin; at cos α = 0.25 orbits starting at x = 0.5 and 0.6 lock at exactly 1/5 (the five-island chain), as in Zolkin et al. (2025). Lyapunov exponents come from the exact tangent map with one vector renormalised every step. Periodic orbits are symmetric ones starting on q = 0 or q = π: the momentum is scanned and bisected until q returns after q steps having advanced 2πp. The integrators are explicit Euler, symplectic Euler, Störmer-Verlet, classic Runge-Kutta 4 and Yoshida's fourth-order composition of Verlet steps; the area factor is det J of the whole map from central differences.

## Worked example

At K = 0.5 an orbit started at (q, p) = (1, 2) is regular, with λ = 0.0005 (zero up to the finite run). At K = 5 the same start is chaotic with λ = 0.96 per step, near ln(K/2) = 0.92 for large K. At K = 0.9 the 2/3 orbit has a stable member with residue R = 0.2070 and an unstable one with R = −0.2101; the simple 1/2 orbit has R = K²/4 = 0.2025. Finding the K at which R reaches 1/4 for the approximants 5/8, 13/21, 34/55 and 55/89 gives 0.96903, 0.97122, 0.97157 and 0.97165, closing in on the accepted K_c = 0.971635. For the pendulum started at q₀ = 2 with h = 0.1 over 20,000 steps, explicit Euler's energy error reaches 92 (the pendulum is driven far from where it began), Verlet stays within 0.0027, and Yoshida within 0.000011; Runge-Kutta 4 is good at first but its error drifts. These numbers were checked against independent NumPy and SciPy code in the repository's test.

## Limits

Python packages and Mathematica notebooks for dynamics go further: arbitrary user-written maps, higher-dimensional Lyapunov spectra, SALI and GALI indicators, Birkhoff averages, and automatic search for all periodic orbits and invariant manifolds. Here the three maps are fixed, only the largest Lyapunov exponent is found, periodic orbits of the standard map are the symmetric ones, and the Hénon map is limited to |cos α| < 1 (an elliptic origin), so its hyperbolic-origin cycles (a below −2) are out of reach. Diffusion by the Rechester-White formula is a guide: near accelerator modes (K close to 2π, 4π …) the measured D can be several times larger. Arnold diffusion in the 4D map is too slow to see in a browser run.

## FAQs

**What does symplectic mean?** The map keeps area in the plane (volume in the 4D case), and more strongly it keeps the pairing of positions and momenta. A real mechanical system with no friction does this.

**Why does the Hénon orbit disappear?** Outside the stable region orbits run off to infinity. The page drops them and counts them.

**Why is K = 0.9716 special?** It is the K at which the golden-mean torus breaks (Greene 1979; MacKay 1983), the last curve that stops momentum from wandering.

**Is anything uploaded?** No. Everything is computed in your browser and nothing is stored.
