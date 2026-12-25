---
name: SPH simulator
num: 4125
shelf: science
code: T1825
section: fluid-dynamics
title: "SPH simulator: dam break, Sod shock tube and Lane-Emden star online"
seoTitle: "SPH simulator: dam break, shock tube and polytrope star"
seoDescription: "Free smoothed-particle hydrodynamics simulator: 2D dam break, 1D Sod shock tube against the exact solution, and a self-gravitating Lane-Emden polytrope star."
summary: "Run smoothed-particle hydrodynamics in your browser: a 2D dam break with walls and free surface, a 1D Sod shock tube compared with the exact solution, and a 3D self-gravitating polytrope star that settles onto the Lane-Emden profile, with a choice of four kernels."
status: live
ads: true
order: 4125
icon: play
works: offline
updated: 2026-12-08
related: [shock-tube, lattice-boltzmann, stellar-structure, nbody-simulator, potential-flow, mhd-solver]
sources:
  - "Monaghan, J. J. (1992), Annual Review of Astronomy and Astrophysics 30, 543, and (2005), Reports on Progress in Physics 68, 1703: SPH, artificial viscosity, the weakly compressible Tait equation of state. Price, D. J. (2012), Journal of Computational Physics 231, 759: SPH variable smoothing length, artificial conduction. Springel, V. (2010), Annual Review of Astronomy and Astrophysics 48, 391."
  - "Crespo, A. J. C., Gomez-Gesteira, M. and Dalrymple, R. A. (2007), Journal of Hydraulic Research 45, 635 (dynamic boundary particles). Martin, J. C. and Moyce, W. J. (1952), Philosophical Transactions of the Royal Society A 244, 312 (the dam-break experiment). Ritter, A. (1892), Zeitschrift des Vereines Deutscher Ingenieure 36, 947 (dry-bed dam break)."
  - "Kernels: Monaghan and Lattanzio (1985) (cubic spline), Morris (1996) (quintic), Wendland (1995), Dehnen and Aly (2012), Monthly Notices of the Royal Astronomical Society 425, 1068. Spline-softened gravity: Price, D. J. and Monaghan, J. J. (2007), Monthly Notices of the Royal Astronomical Society 374, 1347."
  - "Lane-Emden equation: Chandrasekhar, An Introduction to the Study of Stellar Structure (1939), chapter 4; the exact n = 1 solution is sin(xi)/xi."
  - "Dam-break conventions (h = 1.3 dp, sound speed 10 times 2 sqrt(gH)) follow Ren, Lin, Zhang and Hu (2023), arXiv:2304.14865, and Zhang, Adams and Hu (2024), arXiv:2406.02576."
  - "Checked against scipy (kernel normalisation by quadrature, DOP853 solution of the Lane-Emden equation, spline gravity by quadrature) and a brute-force numpy density sum and dam-break force evaluation, plus the exact Riemann solution for the Sod tube (tests/research2/sph-simulator.mjs)."
flow:
  - { icon: sliders, label: "Setup" }
  - { icon: play, label: "Simulate" }
  - { icon: check, label: "Compare" }
---

## What it does

Smoothed-particle hydrodynamics (SPH) describes a fluid as a cloud of particles. Each particle carries mass, and the density, pressure and force at any point are weighted sums over nearby particles, using a smooth bell-shaped kernel. There is no grid, so it copes with splashes, free surfaces and fluids that fall in on themselves, which is why it is used for dam breaks and floods, and for galaxies and stars. This tool runs three standard SPH tests in the browser: a 2D dam break with a free surface and solid walls, a 1D Sod shock tube that you can compare with the exact answer, and a 3D self-gravitating star that settles onto the Lane-Emden polytrope. It covers the first jobs people open an SPH package for (SPHysics for free-surface flows, GADGET for gravity) when they want to see what a kernel, a viscosity or a resolution does. It is not affiliated with those codes.

For related work, [[shock-tube]] gives the exact Riemann solution used for comparison, [[lattice-boltzmann]] is the grid-based route to free-surface and channel flows, and [[stellar-structure]] builds a star by integrating the structure equations.

## How to use it

1. Pick a problem. It runs at once, animates while it computes, and has a Stop button.
2. Change the controls and it re-runs after you stop typing. Larger particle numbers are sharper and slower.
3. Dam break: choose how many particles span the water column, its height, the tank length and the viscosity. The picture shows the water coloured by speed or pressure; the plots show the front against the dry-bed limit and the energy.
4. Sod tube: choose the number of particles, γ, viscosity, conduction and the smoothing factor; dots are particles, lines are the exact solution.
5. Star: choose the polytropic index n and the number of particles, and watch the density profile settle onto the Lane-Emden curve while the virial ratio goes to 1.
6. Copy the result, download the data as CSV, or download the figures and report.

## What each setting does

- **Kernel**: the shape of the weighting. Cubic spline is the classic. Quintic spline and Wendland C2 have smoother forces and resist particle clumping. The Gaussian is cut at three smoothing lengths.
- **Artificial viscosity α**: spreads shocks over a few particles so they do not ring. For the Sod tube β = 2α. Too much damps real motion.
- **Artificial conduction αᵤ**: smooths the contact discontinuity in the thermal energy, which removes the spike in pressure SPH otherwise makes there.
- **Smoothing factor η**: the smoothing length is η times the particle spacing; 1.2 gives about 57 neighbours in 3D with the cubic spline.
- **Damping rate**: a drag that lets the star settle. Zero lets it ring forever.
- **Start from**: a uniform ball, or particles pre-arranged on the polytrope's mass profile.

## How it works

Density is ρ_i = Σ m_j W(r_ij, h_i). The equations of motion are dv_i/dt = −Σ m_j (P_i/ρ_i² + P_j/ρ_j² + Π_ij) ∇_iW_ij, with Monaghan's viscosity Π_ij. The dam break uses the weakly compressible approach: continuity-equation density, Tait pressure P = B((ρ/ρ₀)⁷ − 1) with a sound speed of ten times the dry-bed front speed 2√(gH) (the convention of recent WCSPH papers), wall particles (three layers) that obey the same equations but do not move, and a second-order midpoint time step. The Sod tube uses summation density with h = η m/ρ and the thermal energy equation. The star uses P = Kρ^(1+1/n), with K and the central density fixed by M = R = G = 1 through the Lane-Emden solution: ρ_c = M ξ₁ / (4π α³ ω), K = 4πGα²ρ_c^(1−1/n)/(n+1), where α = R/ξ₁, ω = −ξ₁²θ′(ξ₁). Gravity is a direct sum over all pairs with the spline-softened force of Price and Monaghan (2007).

## Worked example

The Lane-Emden constants: n = 1 gives ξ₁ = π with central density 3.2899 times the mean (exact), n = 1.5 gives ξ₁ = 3.65375 and 5.9907, and n = 3 gives ξ₁ = 6.89685 and 54.1825 (all checked with scipy). A 500-particle n = 1 star started from the rough shape and damped for five free-fall times reaches a virial ratio −nW/(3U) = 0.987, a gravitational energy W = −0.746 against the exact −3GM²/((5−n)R) = −0.75, and a central density 98 % of the polytrope. The Sod tube with 200 particles on the left half and 25 on the right has a mean density error of 0.006 and a velocity error of 0.013 at t = 0.2. In the dam break (12 particles across the column, height twice the width, tank four widths long) the front is at Z/a = 3.7 by T = 2.2, well below the dry-bed (Ritter) limit 1 + 2√(H/a)T = 7.2, because the column is finite. A column that fills its tank stays at rest and its bottom pressure is within 3 % of ρgH.

## Limits

Production SPH codes add gravity trees, individual time steps, adaptive smoothing lengths with the ∇h terms, density-diffusion terms, proper boundary models for moving walls, multiple phases and parallel runs. Here the dam break is 2D with ρ from the continuity equation and no density filter, so the pressure field is noisy; the Sod tube has frozen padding at its ends instead of true boundaries; the star's gravity is direct summation (so slow beyond about 1500 particles) and the smoothing length is not adjusted self-consistently with gravity.

## FAQs

**Why is the pressure noisy in the dam break?** WCSPH treats water as slightly compressible, so tiny density errors become large pressure changes. More particles and the quintic or Wendland kernel reduce it; a density filter (not included) removes it.

**Why does the Sod contact have a bump?** SPH has to share pressure between particles of different density; the conduction term smooths it. Set αᵤ to 0 to see it.

**Why does the star's surface look ragged?** The density sum is missing neighbours at the surface, so it underestimates the density there. This is the well-known SPH edge problem.

**Why does the dam-break run say some water left the tank?** The time step or viscosity was too aggressive for this resolution. Use more particles or a smaller α.
