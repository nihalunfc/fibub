---
name: Schrödinger 2D
num: 3345
shelf: science
code: T1322
section: quantum-mechanics
title: "2D Schrödinger equation solver: double slit, quantum billiards, tunnelling and Gross-Pitaevskii vortices online"
summary: "Solve the time-dependent Schrödinger equation on a 2D grid up to 256 x 256: double slit, barriers, billiards, lattices, your own V(x, y, t), energy levels and Gross-Pitaevskii vortices."
status: live
ads: false
order: 3345
icon: wave
works: offline
updated: 2026-12-07
related: [wave-packet, schrodinger-solver, hydrogen-orbitals, quantum-dynamics, diffraction-patterns]
sources:
  - "Split-operator method: Feit, M. D., Fleck, J. A. and Steiger, A. (1982), J. Comput. Phys. 47, 412; Bao, W., Jaksch, D. and Markowich, P. A. (2003), J. Comput. Phys. 187, 318 (time-splitting spectral method for the Gross-Pitaevskii equation). Eigenstates: Knyazev, A. V. (2001), SIAM J. Sci. Comput. 23, 517 (LOBPCG). Thomas-Fermi limit: Pethick, C. J. and Smith, H. (2008), Bose-Einstein Condensation in Dilute Gases, 2nd ed. Absorbing edges: a smooth imaginary potential at the box edge."
  - "Checked against numpy (the same split-operator scheme with the nonlinear term and absorbing edges to 1e-15, and the dense spectral Hamiltonian) and analytic results (oscillator levels, free spreading, Ehrenfest theorem, box levels, Thomas-Fermi radius), in tests/research2/schrodinger-2d.mjs."
flow:
  - { icon: wave, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: check, label: "Check" }
---

## What it does

This tool solves the **time-dependent Schrödinger equation in two dimensions** on a grid of up to 256 × 256 points and shows the wave function moving: brightness is the probability density |ψ|² and colour is the phase. It covers what people use packages such as QMsolve or a home-made split-operator script for: a packet hitting a **double slit** (with a detection screen that builds the interference pattern), tunnelling through single and double barriers, a particle in a circular well or a **stadium billiard**, a square lattice, a harmonic trap, a potential you type as V(x, y, t), and the **Gross-Pitaevskii equation** (a nonlinear term g|ψ|²) with a rotating trap that nucleates vortices. A separate button finds the lowest energy levels and shows their shapes. Units are ħ = m = 1. For the one-dimensional version see [[wave-packet]] and [[schrodinger-solver]], and for the shapes of atomic orbitals see [[hydrogen-orbitals]].

## How to use it

1. Pick an example. The setup panel then holds its potential, parameters, packet, grid and time step.
2. Press Play or Pause, drag Speed, and switch the picture between density with phase, density only and phase only.
3. Watch the norm, energy, mean position and momentum, and the screen histogram. Copy the result or download the series, the screen data, the picture, or a PNG, PDF or Word report.
4. Open "Find the lowest levels" to get the energies and shapes of the first levels of the current potential, then choose "Eigenstate from the list" as the start state to watch one evolve.
5. For your own potential choose "Type V(x, y, t)" and write a formula such as 0.5*(x^2+y^2) + 3*exp(-((x-2)^2+y^2)).

## What each setting does

- **Grid and box size**: the box is periodic, with spacing L/n. The wavelength 2π/p of your packet should span at least 6 grid points, or the packet is badly resolved.
- **Absorbing edges** smoothly remove probability near the box edge so nothing wraps around; the norm then falls.
- **Interaction g** adds g|ψ|² to the potential (Gross-Pitaevskii). g = 0 is the ordinary linear equation.
- **Time step dt**: 0.01 is fine for slow packets; use 0.004 to 0.005 for fast ones or hard walls.
- **Screen at x**: the vertical line where probability is collected over time.
- **Ground state** start: relaxes in imaginary time to the lowest state of V (and g). With a rotating trap it is found for the trap at rest.

## The method

Each step uses the **split-operator** scheme: half a step of the potential (and nonlinear) phase, a full step of the kinetic phase e^(−i k² dt / 2) in Fourier space, then another half step of the potential. It is second order in dt, spectrally accurate in space, and keeps the norm exactly. Energies of eigenstates come from the block LOBPCG method with the exact spectral Hamiltonian; walls higher than 50 are treated as hard walls. The two-slit fringe spacing is λD/d with λ = 2π/p.

## Worked example

A free packet of width σ₀ = 1 spreads as σ(t) = σ₀√(1 + (t/2σ₀²)²): at t = 3 this is 1.8028, and the tool gives 1.8028 with the norm 1 to 12 digits. In the harmonic trap with ω = 1 the first ten levels come out as 1, 2, 2, 3, 3, 3, 4, 4, 4, 4, that is ω(nx + ny + 1), matching numpy's dense Hamiltonian on a small grid to 1e-6. In a hard-wall box of width 6 the ground level is 0.2769 on a 64 × 64 grid against the exact π²/W² = 0.2742 (1 % high; it falls toward the exact value on finer grids). For a Bose-Einstein condensate with g = 200 in a trap with ω = 1, the mean square radius is 5.36 against the Thomas-Fermi value (2/3)√(g/π) = 5.32. The double-slit example (momentum 6, slits 3 apart, screen 10 beyond the wall) shows fringes 3.49 apart.

## Limits

No spin, magnetic fields, three dimensions or more than one particle; the rotating-trap example stirs the cloud with a rotating anisotropic trap instead of adding a rotation term to the Hamiltonian. Hard walls are sharp on a grid, so level energies converge slowly with grid size. Eigenstates use up to 128 × 128 points.

## FAQs

**Why do I see rings and a dark wall?** Rings are the packet's reflected and transmitted parts; the grey wall is the potential.

**Why does the norm fall?** Absorbing edges are removing probability that left the box; untick them to keep the box periodic.

**Why is the screen pattern not symmetric?** An off-centre packet or slits give an off-centre pattern; set the packet y to 0.
