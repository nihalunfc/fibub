---
name: Spin glass
num: 4379
shelf: science
code: T2079
section: thermodynamics-and-statistical-physics
title: "Spin glass simulator: SK and Edwards-Anderson models with parallel tempering, P(q) and the AT line"
seoTitle: "Spin glass simulator: parallel tempering and P(q)"
summary: "Simulate the Sherrington-Kirkpatrick and Edwards-Anderson (2D and 3D, Gaussian or ±J) spin glasses with parallel tempering: energy, overlap distribution P(q), Binder ratio, spin-glass susceptibility, ground-state energy against the Parisi value, and the de Almeida-Thouless line."
status: live
ads: false
order: 4319
icon: sliders
works: offline
updated: 2026-12-08
related: [ising-model, lattice-monte-carlo, partition-function, mcmc-fitter, percolation-simulator, quantum-monte-carlo]
sources:
  - "Sherrington, D. and Kirkpatrick, S. (1975), Phys. Rev. Lett. 35, 1792 (the SK model); Edwards, S. F. and Anderson, P. W. (1975), J. Phys. F 5, 965 (the EA model); Parisi, G. (1979), Phys. Rev. Lett. 43, 1754 (replica symmetry breaking); de Almeida, J. R. L. and Thouless, D. J. (1978), J. Phys. A 11, 983 (the AT line)."
  - "Parallel tempering: Hukushima, K. and Nemoto, K. (1996), J. Phys. Soc. Jpn. 65, 1604. Overlap, Binder ratio and the equilibration test from the energy and the link overlap for Gaussian couplings: Katzgraber, H. G., Palassini, M. and Young, A. P. (2001), Phys. Rev. B 63, 184422."
  - "Parisi ground-state energy per spin -0.7631667265 and the finite-size form e(N) = e_inf + a N^(-2/3): Boettcher, S. (2010), J. Stat. Mech. P07012, arXiv:0906.1292."
  - "Replica-symmetric and AT-line numbers were checked against numpy quadrature of the same integrals; the parallel tempering was checked against exact enumeration of 12-spin samples (tests/research2/spin-glass.mjs)."
flow:
  - { icon: sliders, label: "Pick model" }
  - { icon: curve, label: "Run PT" }
  - { icon: chart, label: "P(q), g" }
  - { icon: check, label: "Check AT" }
---

## What it does

A spin glass is a magnet whose bonds are random: some pairs of spins want to line up (ferromagnetic bonds), some want to point opposite (antiferromagnetic bonds), and not all of them can be satisfied at once. That frustration gives a rugged energy landscape with many valleys, slow dynamics and a strange low-temperature phase, which is why simulating it needs more than a plain Metropolis run.

This tool does the everyday jobs people write a small parallel-tempering program for: the **Sherrington-Kirkpatrick (SK)** model (every spin coupled to every other, Gaussian or ±J couplings of variance 1/N) and the **Edwards-Anderson (EA)** model on a 2D square or 3D cubic lattice with Gaussian or ±J bonds. For each random sample of the couplings (a "disorder sample") it runs **two independent copies** at every temperature with **parallel tempering** (replica exchange), measures the **overlap** q between the two copies, and averages over samples. You get the energy per spin, the overlap distribution P(q), the Binder ratio g and spin-glass susceptibility χ_SG for several sizes, the lowest energy found, and, for up to 20 spins, an exact check of every ground state. A separate card gives the replica-symmetric theory of the SK model and the **de Almeida-Thouless (AT) line**.

It is not a replacement for the dedicated spin-glass production codes (large lattices, GPU multispin coding, exact ground-state solvers). It is the version you can open in a minute to see the physics and to check a number. Compare with the ordinary magnet in [[ising-model]] and [[lattice-monte-carlo]], and with the statistical-mechanics background in [[partition-function]].

## How to use it

1. Pick an **example**, or choose a **model** and type the **sizes** (a comma list: spins N for SK, side L for EA; up to six sizes). Several sizes let the Binder ratios cross.
2. Set the **temperature range**: parallel tempering needs a ladder of temperatures from low (where the system is stuck in a valley) to high (where it flows freely). The temperatures are spaced geometrically.
3. Press **Run**. Results appear size by size. **Stop** keeps what is finished.
4. Read the result line, the energy and Binder plots, χ_SG, and P(q) for any size and temperature. Check the **swap acceptance** under the table: aim for 0.2 or more between every pair of neighbouring temperatures, otherwise add temperatures or lower the highest one.
5. For Gaussian couplings, the **equilibration check** compares the energy with its link-overlap form. If they disagree, run longer.
6. **Copy result**, **Download the table (CSV)**, or save a figure as PNG/SVG; the report buttons make an image, PDF or Word file.

## What each setting does

- **Model**: SK (all-to-all, variance 1/N so the energy per spin stays finite), or EA on a 2D/3D periodic lattice (bond variance 1). Gaussian bonds have a unique ground state; ±J bonds have many degenerate ones.
- **Sizes**: SK takes 4 to 256 spins; EA takes N up to 512 (2D up to 22 × 22, 3D up to 8 × 8 × 8).
- **Field h**: a uniform magnetic field. In the SK model, with h above the AT line there is no spin-glass phase.
- **T lowest, T highest, Temperatures**: the parallel-tempering ladder (2 to 40 temperatures).
- **Disorder samples**: how many random coupling sets to average over; the error bars are the spread between samples.
- **Warm-up and measured sweeps**: one sweep is one Metropolis attempt per spin in every copy; measurements use the measured sweeps only.
- **Exact ground states**: for N up to 20, enumerates all 2^N states (Gray code) and reports in how many samples parallel tempering found the exact ground state.

## The method and equations

H = − Σ_{i<j} J_ij s_i s_j − h Σ s_i, with s_i = ±1. Two copies a, b of the same couplings are simulated at each of R temperatures; neighbouring temperatures are exchanged with probability min(1, exp[(β_i − β_j)(E_i − E_j)]). The overlap is q = (1/N) Σ s_i^a s_i^b. The tool reports [⟨|q|⟩], [⟨q²⟩], the Binder ratio g = ½(3 − [⟨q⁴⟩]/[⟨q²⟩]²) with a jackknife error, and χ_SG = N[⟨q²⟩], where [ ] is the average over samples. Above the transition g falls toward 0 as N grows; below it g stays finite; the curves for different N cross near T_c.

The SK theory card solves the replica-symmetric equation q = ∫Dz tanh²(β(√q z + h)) and the stability eigenvalue λ = 1 − β² ∫Dz sech⁴(β(√q z + h)); the AT line is λ = 0. At h = 0 the paramagnet has e = −β/2 exactly, T_c = 1, the replica-symmetric ground-state energy is −√(2/π) = −0.7979, and the true (Parisi) value is −0.76317.

## Worked example

Open the example "SK model" (Gaussian couplings, N = 32 and 64). At T = 2 the energy is close to −1/(2T) = −0.25, χ_SG is of order 1 and P(q) is a single peak at 0. The Binder curves for N = 32 and 64 meet near T = 1.

On the theory card, at T = 0.5 and h = 0.3 the solution is unstable: the replica-symmetric overlap is q = 0.5694 and the AT field at T = 0.5 is h_AT = 0.5699 (scipy gives 0.569934), so the point is below the AT line, in the spin-glass phase. At h = 0.8 the solution is stable. For the exact check use "SK with 12 spins" and read how many ground states were found exactly. In the test suite, the 12-spin sample made with seed 5 has the exact ground state −0.59119 per spin (by enumeration) and parallel tempering finds it.

## Limits

- No exact ground-state solver for large systems (the 2D ±J and Gaussian ground states need branch-and-cut or matching algorithms), no cluster updates (Houdayer), no multispin coding. Sizes are small, so the Binder crossings are rough: finite-size corrections to T_c are large. The 3D ±J transition and the 2D absence of one are visible, but precise exponents need much bigger runs.
- The ground-state energy is the lowest energy seen, an upper bound that is exact for small systems and for most samples at N of a few tens.
- Two copies per temperature measure q for one sample at a time; there are no population annealing, no link-overlap histograms and no correlation-length estimators.

## FAQs

**What does P(q) tell me?** In a paramagnet P(q) is a single peak at 0. In the SK spin-glass phase it has weight on a whole range of overlaps, because the system has many unrelated valleys: that is replica symmetry breaking. In a field above the AT line it is a single peak away from 0.

**Why two copies?** q needs two independent equilibrated copies of the same couplings. One copy cannot tell whether it is in a single valley or many.

**My swap acceptance is low.** Add temperatures, or reduce the span. The acceptance falls with system size because energy fluctuations shrink.

**Why do the energy and link-overlap curves differ?** For Gaussian couplings they are tied by an exact identity at equilibrium, so a gap means the run is too short.
