---
name: Quantum Monte Carlo
num: 4244
shelf: science
code: T1944
section: quantum-mechanics
title: "Quantum Monte Carlo: VMC and DMC for helium, H2 and harmonic traps online"
summary: "Variational and diffusion Monte Carlo for small systems in atomic units: hydrogen, helium, H2, Hooke's atom and a 1D oscillator, with Jastrow factors, parameter scans, energy and variance optimisation, and DMC with time-step extrapolation."
seoTitle: "Quantum Monte Carlo: free online VMC and DMC"
seoDescription: "Free quantum Monte Carlo: variational and diffusion Monte Carlo for H, He, H2 and harmonic traps with Jastrow factors and optimisation."
status: live
ads: true
order: 4244
icon: curve
works: offline
updated: 2026-12-08
related: [path-integral-mc, hartree-fock, schrodinger-solver, lattice-monte-carlo, quantum-statistics]
sources:
  - "Foulkes, W. M. C., Mitas, L., Needs, R. J. and Rajagopal, G. (2001), Quantum Monte Carlo simulations of solids, Reviews of Modern Physics 73, 33. Umrigar, C. J., Nightingale, M. P. and Runge, K. J. (1993), A diffusion Monte Carlo algorithm with very small time-step errors, J. Chem. Phys. 99, 2865. Umrigar, C. J., Wilson, K. G. and Wilkins, J. W. (1988), Optimized trial wave functions for quantum Monte Carlo calculations, Phys. Rev. Lett. 60, 1719."
  - "Reference energies: helium, Schwartz (2006), Int. J. Mod. Phys. E 15, 877 (−2.9037243770 hartree); H2 at R = 1.4 bohr, Sims and Hagstrom (2006), J. Chem. Phys. 124, 094101 (−1.1744757142 hartree); Hooke's atom at ω = 1/2, Taut (1993), Phys. Rev. A 48, 3561 (energy 2); helium Hartree-Fock −2.86168 checked here with a numerical radial Hartree-Fock calculation."
  - "Checks: local energies against an independent numpy implementation with finite differences, analytic variational energies, and DMC against the exact energies."
flow:
  - { icon: sliders, label: "Pick system" }
  - { icon: curve, label: "Run VMC" }
  - { icon: check, label: "Optimise" }
  - { icon: copy, label: "DMC" }
---

## What it does

Quantum Monte Carlo finds the energy of electrons by random sampling instead of building huge matrices. Variational Monte Carlo (VMC) samples electron positions from the square of a trial wave function and averages the local energy; the answer is always above the true ground-state energy and gets better as the trial function does. Diffusion Monte Carlo (DMC) then lets a population of walkers project out the ground state itself, which removes most of the trial-function error. These are the teaching cases people run in codes such as QMCPACK before trusting a big calculation.

Choose the hydrogen atom, helium, the H₂ molecule, Hooke's atom (two electrons in a harmonic trap) or a one-dimensional oscillator. The trial functions are an orbital part times an optional Jastrow factor r₁₂/(2(1 + b r₁₂)) that handles the electron-electron cusp. You get the energy with a blocked error bar, the variance, a scan of any parameter, automatic optimisation of the energy or the variance, and DMC with several time steps extrapolated to zero. Compare with the mean-field answer of [[hartree-fock]], the single-particle grid solver [[schrodinger-solver]], and thermal sampling in [[path-integral-mc]].

## How to use it

1. Pick an example (or a system) and set the parameters a and b. Units are hartree and bohr.
2. Task "VMC: one run" gives the energy, variance, acceptance and the distribution of the local energy.
3. "Scan a parameter" runs VMC over a range and plots energy and variance; "Optimise" finds the best parameters by correlated sampling; "DMC" runs diffusion Monte Carlo at the time steps you list.
4. Copy the result, download CSV, or save the figures.

## What each setting does

- **a**: the orbital exponent (or the width of the Gaussian in a trap). **b**: the Jastrow parameter; the Jastrow box switches the factor off.
- **Bond length R / trap frequency ω**: for H₂ and the trap systems.
- **Steps, seed**: sampling length and reproducibility. Error bars come from blocking, so correlated steps are allowed for.
- **Minimise energy or variance**: the energy optimum is the lowest bound; the variance optimum is closer to a real eigenstate and is steadier with few samples.
- **Time steps τ, walkers, generations**: DMC settings. Smaller τ means less bias but longer runs; the tool scales the number of generations with 1/τ.

## Worked example

Helium without a Jastrow factor and a = 27/16 has the exact variational energy a² − 27a/8 = −2.8477 hartree (the VMC run gives −2.836 ± 0.006). With the Jastrow factor, a = 1.8 and b = 0.35 give −2.883 ± 0.004; optimising a and b gives about −2.89, and DMC at τ = 0.01 gives −2.9047 ± 0.0019 against the exact −2.9037244. Hooke's atom at ω = 1/2 has the exact energy 2: DMC gives 2.002 ± 0.002. H₂ at R = 1.4 gives −1.1731 ± 0.0014 against −1.1744757.

## Limits

DMC here is the nodeless, ground-state kind, which is exact for these systems; fixed-node DMC for atoms with nodes, pseudopotentials, periodic solids, backflow and large-system optimisation are not included. There are no excited states and no spin-dependent nodes. The DMC time-step bias is removed only by extrapolating over the τ you give.

## FAQs

**Why is VMC above the exact energy?** The variational principle: any trial function gives an upper bound. The gap shows how far your trial function is from the true state.

**What does zero variance mean?** The local energy is then constant, so the trial function is an exact eigenstate (hydrogen at a = 1, the oscillator at a = ω/2).

**Why does DMC give a lower energy?** It projects the trial function onto the ground state; for nodeless states the result is exact up to the time step and statistical error.
