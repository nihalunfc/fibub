---
name: Path integral MC
num: 3909
shelf: science
code: T1509
section: quantum-mechanics
title: "Path integral Monte Carlo: quantum particle in a potential at finite temperature"
summary: "Simulate one quantum particle in a 1D or 2D potential by path integral Monte Carlo, with energy error bars, the position density, the imaginary-time correlation and gap, and a time-step extrapolation, checked against exact diagonalisation."
seoTitle: "Path integral Monte Carlo: free online simulator"
seoDescription: "Free path integral Monte Carlo simulator for a quantum particle in harmonic, double-well or your own potential: energy, density, gap, Trotter extrapolation."
status: live
ads: true
order: 3909
icon: curve
works: offline
updated: 2026-12-08
related: [schrodinger-solver, lattice-monte-carlo, quantum-statistics, partition-function, numerical-methods, quantum-monte-carlo]
sources:
  - "Ceperley, D. M. (1995), Path integrals in the theory of condensed helium, Reviews of Modern Physics 67, 279. Feynman, R. P. and Hibbs, A. R. (1965), Quantum Mechanics and Path Integrals. Herman, M. F., Bruskin, E. J. and Berne, B. J. (1982), On path integral Monte Carlo simulations, J. Chem. Phys. 76, 5150 (virial estimator). Takahashi, M. and Imada, M. (1984), J. Phys. Soc. Jpn. 53, 3765 (fourth-order action). Pollock, E. L. and Ceperley, D. M. (1984), Phys. Rev. B 30, 2555 (staging). Flyvbjerg, H. and Petersen, H. G. (1989), J. Chem. Phys. 91, 461 (blocking error analysis)."
  - "Checks: harmonic oscillator energy (1/2) coth(β/2) and the exact finite-P chain energy, Trotter error scaling as τ², virial against thermodynamic estimators, the ground-state density, and exact levels of the anharmonic and double-well potentials against scipy.linalg.eigh_tridiagonal."
flow:
  - { icon: sliders, label: "Potential" }
  - { icon: curve, label: "Set T, P" }
  - { icon: check, label: "Compare" }
  - { icon: copy, label: "Copy" }
---

## What it does

Path integral Monte Carlo (PIMC) turns a quantum particle at temperature T into a classical ring of P beads joined by springs, each bead feeling the potential V. Sampling the ring with Metropolis moves gives thermal averages of the quantum system, including tunnelling and zero-point motion. This is the everyday job people write a PIMC code for, or open the path-integral modules of larger simulation packages for.

Choose a harmonic, anharmonic or double-well potential, or type your own V(x) or V(x, y) in one or two dimensions. You get the energy from two estimators (thermodynamic and centroid virial) with blocking error bars, the position probability density, the imaginary-time correlation ⟨x(0) x(s)⟩ and the energy gap it implies, and a time-step scan that extrapolates τ → 0. Wherever the potential can be diagonalised on a grid (any 1D potential, or a 2D one that separates in x and y), the exact answer is drawn next to the simulation. Compare with the grid solution of the [[schrodinger-solver]], the classical Monte Carlo in [[lattice-monte-carlo]], or the thermal sums of the [[partition-function]] explorer.

## How to use it

1. Pick an example or set the potential. Units are ħ = m = k_B = 1.
2. Set the temperature T and the number of slices P. The imaginary-time step is τ = 1/(T P).
3. Press Run. A Web Worker does the sampling; Cancel stops it.
4. Read the energies, the density, and the correlation plot. Use the time-step scan to remove the Trotter error.

## What each option does

- **Action**: primitive is the simplest; Takahashi-Imada adds τ³|∇V|²/24 and reduces the Trotter error from τ² to τ⁴.
- **Moves**: single-bead moves are simple but slow at small τ; staging redraws a stretch of the ring from an exact free-particle bridge, so only the potential decides acceptance.
- **Step size**: the single-bead and whole-path displacement. Aim for acceptance 0.3 to 0.7.
- **Sweeps and warm-up**: more sweeps shrink the error bars; the warm-up is discarded.
- **Time-step scan**: runs several P at the same T and fits the energy to a line in τ² (or τ⁴).

## The method

The partition function is a product of P short-time propagators, each approximated by the primitive action S = Σ (x_{k+1} − x_k)²/2τ + τ V(x_k). The thermodynamic energy is E = d/2τ − ⟨Σ(Δx)²⟩/(2τ²P) + ⟨V⟩. The centroid virial energy is E = d/2β + ⟨V + ½ (x − x_c)·∇V⟩, which has much lower variance. Errors come from blocking: the data are averaged in pairs repeatedly and the largest standard error of the block means is used, which includes autocorrelation. The exact reference diagonalises H = −½ d²/dx² + V on a grid of 401 points and extrapolates in the grid spacing.

## A worked example

The harmonic oscillator at T = 0.5 has the exact energy (1/2) coth(1) = 0.65652. With P = 32 the primitive action has an exact finite-P energy of 0.6563 and the simulation gives 0.655 ± 0.013 (thermodynamic) and 0.661 ± 0.006 (virial). The Trotter error of the primitive action falls by exactly a factor 4 each time P doubles. For the double well 2(x² − 1)² exact diagonalisation gives E₀ = 1.40096 and a tunnelling gap E₁ − E₀ = 0.6918; the correlation fit in the tool returns 0.69. Raise the barrier to 4(x² − 1)² and the gap drops to 0.4624 (E₀ = 2.28965). The anharmonic oscillator x²/2 + 0.1x⁴ has E₀ = 0.55915.

## Limits

- One particle only. Bosons with permutation sampling, fermions and many-body interactions (what full PIMC codes do) are not here.
- At very low T you need many slices (P grows like 1/T); the energy gap fit needs β of several times 1/gap.
- Only the x coordinate enters the correlation function; for asymmetric potentials a constant offset can spoil the gap fit.
- The exact reference is shown only for 1D and separable 2D potentials.

## FAQs

**Why do the two energy estimators differ?** They have different Trotter errors and noise. If they disagree by more than the error bars, raise P or use the Takahashi-Imada action.

**How do I know P is large enough?** Run the time-step scan. If the energy changes within its error bar when P doubles, you are converged.

**Is my potential sent anywhere?** No. It is parsed and evaluated in this tab.
