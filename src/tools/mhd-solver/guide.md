---
name: MHD solver
num: 4124
shelf: science
code: T1824
section: plasma-physics
title: "MHD solver: Brio-Wu, HLL and HLLD ideal magnetohydrodynamics online"
seoTitle: "1D MHD solver: Brio-Wu, Ryu-Jones tests, HLL and HLLD"
seoDescription: "Free 1D ideal MHD solver: Brio-Wu and Ryu-Jones shock tubes with Rusanov, HLL and HLLD fluxes, fast, Alfvén and slow wave speeds, and Alfvén wave damping."
summary: "Solve one-dimensional ideal magnetohydrodynamics for two plasmas meeting at a discontinuity (Brio-Wu, Ryu-Jones, your own), compare Rusanov, HLL and HLLD schemes with limiters against a fine reference, see the fast, Alfvén and slow wave speeds, and measure the numerical damping of an exact Alfvén wave."
status: live
ads: true
order: 4124
icon: wave
works: offline
updated: 2026-12-08
related: [plasma-waves, shock-tube, lattice-boltzmann, stellar-structure, plasma-parameters, pic-simulator]
sources:
  - "Brio, M. and Wu, C. C. (1988), Journal of Computational Physics 75, 400: the MHD shock tube. Ryu, D. and Jones, T. W. (1995), Astrophysical Journal 442, 228 (the one-dimensional test problems); Dai, W. and Woodward, P. R. (1994), Journal of Computational Physics 115, 485."
  - "Miyoshi, T. and Kusano, K. (2005), Journal of Computational Physics 208, 315: the HLLD approximate Riemann solver. Harten, Lax and van Leer (1983), SIAM Review 25, 35 (HLL)."
  - "MUSCL reconstruction and slope limiters: van Leer (1979), Journal of Computational Physics 32, 101; Toro, Riemann Solvers and Numerical Methods for Fluid Dynamics, 3rd ed. (Springer, 2009). Time stepping: strong-stability-preserving Runge-Kutta, Shu and Osher (1988). Circularly polarised Alfvén wave test: Tóth (2000), Journal of Computational Physics 161, 605."
  - "Checked against an independent numpy implementation of first-order HLL and HLLD (agreement to 1e-15), the eigenvalues of the flux Jacobian (numpy), the exact Sod solution with the field switched off, and the exact Alfvén wave (tests/research2/mhd-solver.mjs). The Ryu-Jones initial states are typed from memory of the paper and labelled 'after': compare with the paper before relying on them."
flow:
  - { icon: sliders, label: "Plasmas" }
  - { icon: curve, label: "Solve" }
  - { icon: check, label: "Compare" }
---

## What it does

Magnetohydrodynamics (MHD) treats a conducting plasma as one fluid that carries a magnetic field. In one dimension it has seven waves instead of the three of a gas: a fast and a slow magnetosonic wave in each direction, an Alfvén wave in each direction and an entropy (contact) wave. This tool solves the ideal MHD equations in one dimension for two uniform plasmas that meet at a point at time zero, which is the standard way to test an MHD code (the Brio-Wu shock tube and the Ryu-Jones set). It runs the Rusanov, HLL and HLLD schemes, with or without MUSCL slope limiters, and compares them against a finer reference run, since general MHD has no exact solution. It does the first jobs people open Athena or PLUTO for when they want to see what a flux function does to a wave: the standard shock tubes, the seven wave speeds of any state, and the damping of an Alfvén wave. It is not affiliated with those codes.

You can also switch to the Alfvén wave test: a circularly polarised wave is an exact solution of the nonlinear equations, so any change in its amplitude after several periods is the scheme's own damping. For related work see [[plasma-waves]] for the linear waves in a cold plasma, [[shock-tube]] for the gas-dynamics version of this problem, and [[plasma-parameters]] for the field and density that go into β.

## How to use it

1. Choose an example. The profiles of ρ, p, uₓ, u_y, B_y and B_z appear, with the reference as a line, plus the seven linear wave speeds and a wave diagram.
2. Change any component of the left or right state, Bₓ, γ or the position of the discontinuity. Bₓ is the same on both sides and everywhere, which is what keeps ∇·B = 0 in one dimension.
3. Pick a scheme and a limiter, the cell count, the CFL number and the end time. Press Run, or just type: it re-runs after you stop typing. A long run shows its progress and has a Stop button.
4. Read the table "Which scheme is best here?" for the error of each scheme against the reference.
5. Switch to Alfvén wave to see the damping per period for each scheme.
6. Copy the result, download the profiles as CSV, or download the figures and report.

## What each setting does

- **State (ρ, uₓ, u_y, u_z, B_y, B_z, p)**: the plasma on each side. Units are arbitrary but consistent; the magnetic pressure is B²/2. If your paper uses Gaussian units, divide B by √(4π).
- **γ**: ratio of specific heats. 5/3 for a monatomic plasma; the Brio-Wu test uses 2.
- **Scheme**: Rusanov is the simplest and most diffusive. HLL uses the fastest waves only, so everything in between is smeared into one fan. HLLD (Miyoshi and Kusano 2005) keeps four intermediate states, so contacts and Alfvén waves stay sharper.
- **Limiter**: none is first order. Minmod is cautious, van Leer and MC are sharper. The reconstruction is of the primitive variables with SSP-RK2 time stepping.
- **CFL number**: the time step as a fraction of the time the fastest wave takes to cross a cell.
- **Reference run**: HLLD with the MC limiter on a grid at least twice as fine (about 800 cells).

## How it works

The conserved variables are ρ, ρu, ρv, ρw, B_y, B_z and E = p/(γ−1) + ρ|u|²/2 + |B|²/2. The flux in x is F = (ρu, ρu² + p_t − Bₓ², ρuv − BₓB_y, ρuw − BₓB_z, uB_y − vBₓ, uB_z − wBₓ, (E + p_t)u − Bₓ(u·B)), with total pressure p_t = p + B²/2. The wave speeds follow from a² = γp/ρ, b² = B²/ρ and bₓ² = Bₓ²/ρ: c_f,s² = ½(a² + b² ± √((a² + b²)² − 4a²bₓ²)) and c_a = |bₓ|. The page checks them against the eigenvalues of the numerical flux Jacobian. Each cell face gets the Riemann solver's flux (HLLD uses the wave speeds S_L, S_M, S_R and the two Alfvén speeds S*_L and S*_R). Positivity of ρ and p is checked at every step and a failed run says so.

## Worked example

Brio-Wu (γ = 2, Bₓ = 0.75; left ρ = 1, B_y = 1, p = 1; right ρ = 0.125, B_y = −1, p = 0.1) run to t = 0.1 on 1600 cells with HLLD and MC gives, left of the contact, ρ ≈ 0.69, uₓ ≈ 0.60, u_y ≈ −1.58 and p ≈ 0.52; after the slow shock ρ ≈ 0.117, uₓ ≈ −0.24 and p ≈ 0.088. The linear speeds of the left state are −1.7923 (fast), −0.75 (Alfvén) and −0.5918 (slow), and plasma β is 1.28 on the left and 0.128 on the right. With the field switched off, the same code reproduces the exact Sod solution, with a mean density error of 0.0016 on 400 cells. In the Alfvén test (amplitude 0.1, 64 cells, three periods) HLL with minmod loses about 1.3 % of the amplitude per period and HLLD with MC about 0.1 %.

## Limits

Athena and PLUTO run in two and three dimensions, with constrained transport to keep ∇·B = 0, adaptive meshes, resistivity, Hall terms, cooling and gravity. This tool is one dimension, ideal MHD, one uniform grid, outflow boundaries, and the chosen reconstruction is of primitive variables; there is no exact reference, so errors are measured against a finer run of the same family. The Ryu-Jones starting states were typed in from the paper's description, so verify them against the paper if you need the published problem exactly.

## FAQs

**Why does Brio-Wu show a "compound wave"?** The slow wave on the left is a rarefaction attached to a shock of the same family, a feature of non-convex MHD. Schemes that resolve it only after many cells may show a small step.

**Why do results change with HLL versus HLLD?** HLL treats everything between the fastest left and right waves as one state. HLLD resolves the Alfvén and contact structure, so it is sharper, especially for rotational waves.

**Can the field in x change?** No: in one dimension ∇·B = 0 forces Bₓ to be constant. B_y and B_z do change.

**Why did the run fail?** A very strong jump drove a density or pressure to zero. Use a smaller CFL, Rusanov, or a cautious limiter such as minmod.
