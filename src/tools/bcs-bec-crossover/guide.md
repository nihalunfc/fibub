---
name: BCS-BEC crossover
num: 4519
shelf: science
code: T2219
section: quantum-mechanics
title: "BCS-BEC crossover calculator: gap, chemical potential, pair size and T_c of a Fermi gas"
seoTitle: "BCS-BEC crossover calculator: gap, mu, T_c, Feshbach"
summary: "Solve the Eagles-Leggett gap and number equations of an ultracold Fermi gas for any 1/(k_F a): chemical potential, gap, energy and pair size across the crossover, the mean-field pairing temperature and the Nozieres-Schmitt-Rink T_c, and the scattering length a(B) near the Li-6 and K-40 Feshbach resonances."
status: live
ads: true
order: 4519
icon: sliders
works: offline
updated: 2026-12-08
related: [superconductor-calculator, quantum-statistics, quantum-scattering, hubbard-model]
sources:
  - "Leggett, A. J. (1980), Diatomic molecules and Cooper pairs, in Modern Trends in the Theory of Condensed Matter (Springer); Eagles, D. M. (1969), Phys. Rev. 186, 456: the T = 0 mean-field gap and number equations with the regularised contact interaction."
  - "Nozieres, P. and Schmitt-Rink, S. (1985), J. Low Temp. Phys. 59, 195; Sa de Melo, C. A. R., Randeria, M. and Engelbrecht, J. R. (1993), Phys. Rev. Lett. 71, 3202: the Thouless criterion with the number equation n = n_0 - dOmega_fl/dmu and the phase-shift form of Omega_fl."
  - "Marini, M., Pistolesi, F. and Strinati, G. C. (1998), Eur. Phys. J. B 1, 151: the crossover variable x0 = mu/Delta and the pair size from the pair wavefunction."
  - "Ku, M. J. H., Sommer, A. T., Cheuk, L. W. and Zwierlein, M. W. (2012), Science 335, 563 (arXiv:1110.3309): measured Bertsch parameter xi = 0.376(5) and T_c/T_F = 0.167(13) at unitarity."
  - "Bartenstein, M. et al. (2005), Phys. Rev. Lett. 94, 103201 (arXiv:cond-mat/0408673): Li-6 |1>+|2> a(B) = a_b [1 + Delta/(B - B0)] [1 + alpha (B - B0)] with a_b = -1405 a0, B0 = 834.149 G, Delta = 300 G, alpha = 0.0004 /G."
  - "K-40: B0 = 202.1 G (Regal, Greiner and Jin 2004, PRL 92, 040403), width 7.8 G (Greiner, Regal and Jin 2003, Nature 426, 537), a_bg = 174 a0 (Loftus et al. 2002, PRL 88, 173201), as collected in Szymanska et al. 2005 (arXiv:cond-mat/0501728)."
  - "Checked against an independent scipy (quad + fsolve) solution of the same equations written for the tests."
flow:
  - { icon: sliders, label: "1/(kF a)" }
  - { icon: calculator, label: "Gap, mu" }
  - { icon: curve, label: "T_c curve" }
  - { icon: check, label: "Compare" }
---

## What it does

A gas of fermionic atoms with two spin states can be tuned with a magnetic field from weakly attracting (a BCS superfluid of large, overlapping Cooper pairs) to strongly attracting (a Bose-Einstein condensate of tightly bound molecules). The single number that sets where you are is **1/(k_F a)**, the inverse scattering length in units of the Fermi wavevector: negative on the BCS side, zero at unitarity, positive on the BEC side. This tool solves the standard mean-field theory of that crossover (Eagles and Leggett) and the Nozières-Schmitt-Rink (NSR) theory of its critical temperature, the everyday jobs people write a small Python or Mathematica notebook for when they read a cold-atom paper: chemical potential and gap at T = 0, energy, pair size, pairing temperature, superfluid T_c, and the link from a laboratory magnetic field to 1/(k_F a) for lithium-6 and potassium-40.

For the BCS formulas of ordinary metals use the [[superconductor-calculator]], for the ideal Bose and Fermi gases at the two ends see [[quantum-statistics]], and for the two-body scattering length itself try [[quantum-scattering]].

## How to use it

1. Pick an **example**, or type **1/(k_F a)**. The page solves the equations at once and draws μ and Δ, the critical temperatures and the pair size across the plot range.
2. To start from an experiment, set **Set the coupling from** to *a Feshbach resonance*, choose the atoms, type the **magnetic field** in gauss and the **total density** (both spin states) in atoms per cm³. The tool works out a(B), k_F, E_F, T_F and 1/(k_F a).
3. The NSR T_c at your coupling is worked out in the background (a few seconds). Press **NSR T_c curve** to fill in 13 points across the plot; **Stop** ends it.
4. Copy the numbers, download the curves as CSV, or save any figure as PNG or SVG. The download buttons below make a PNG, PDF or Word report.

## What each setting does

- **1/(k_F a)**: the coupling. −1 is the BCS side, 0 is unitarity, +1 the BEC side. Values from −6 to 6 are accepted.
- **Plot from / to**: the range of 1/(k_F a) on the three plots.
- **Atoms**: the resonance used for a(B): Li-6 states |1> and |2> near 834 G, or K-40 near 202 G.
- **Magnetic field B**: the field in gauss. Below B0 the scattering length is positive (molecules), above it negative.
- **Total density n**: atoms per cm³ of both spin states together; it sets k_F = (3π²n)^(1/3) and E_F = ħ²k_F²/2m.

## The method

Units are k_F = 1 and E_F = ħ²k_F²/2m = 1. With ξ_k = k² − μ and E_k = √(ξ_k² + Δ²), the regularised gap equation and the number equation are

1/(k_F a) = −(2/π) ∫₀^∞ (k²/E_k − 1) dk and ∫₀^∞ k² (1 − ξ_k/E_k) dk = 2/3.

The tool writes them in the variable x₀ = μ/Δ (Marini, Pistolesi and Strinati): for each x₀ both integrals give Δ and 1/(k_F a) directly, and a bisection on x₀ finds your coupling. Integrals use adaptive Gauss-Kronrod quadrature, split at k = √μ, with the large-k tails written without cancellation. The **pair size** is ξ² = ∫|∂φ/∂k|² k² dk / ∫φ² k² dk with φ_k = Δ/2E_k, and the **energy** is Ω + μN with Ω = Σ(ξ − E + Δ²/2ε) − mΔ²/(4πħ²a).

The **pairing temperature T*** solves the Thouless criterion (the gap equation at Δ = 0 with tanh(ξ/2T)) together with the free-fermion number equation. The **NSR T_c** keeps the Thouless criterion but adds the pairs to the number equation: n = n₀(μ, T) − ∂Ω_fl/∂μ with Ω_fl = −(1/π) Σ_q ∫dω n_B(ω) δ(q, ω), where δ is the phase of the inverse pair propagator at real frequency. The pair propagator is built from its spectral density on a fine k grid and a piecewise-linear Hilbert transform; bound molecules below the two-atom continuum are added exactly (their poles are found by bisection), and the μ-derivative of the continuum is taken from the stable side of the Thouless point.

## Worked example

At unitarity, 1/(k_F a) = 0, the tool gives μ = 0.5906 E_F, Δ = 0.6864 E_F, energy 0.5906 × (3/5) E_F per particle (equal to μ, as scale invariance requires), pair size k_F ξ = 1.099, T* = 0.4965 T_F and NSR T_c ≈ 0.226 T_F with μ(T_c) ≈ 0.34 E_F. The experiment of Ku et al. found ξ = 0.376(5) and T_c = 0.167(13) T_F: mean field overestimates both, which is why the measured values are shown next to the theory. On the BCS side at −1, Δ = 0.2084 E_F and k_F ξ = 3.39.

Lithium-6 at 750 G and n = 3 × 10¹² cm⁻³: a = 3483 a₀, k_F = 4.462 μm⁻¹, E_F = h × 16.73 kHz, T_F = 803 nK and 1/(k_F a) = 1.216, a molecular gas with μ = −1.311 E_F and Δ = 1.456 E_F. All of these numbers were checked against a separate scipy solution.

## Limits

- Mean field is qualitative at unitarity: μ/E_F = 0.59 against the measured 0.376 and quantum Monte Carlo about 0.37–0.39. The gap has no Gorkov-Melik-Barkhudarov correction (shown separately on the BCS side).
- In the BEC limit mean field gives a molecule-molecule scattering length 2a rather than the exact 0.6a.
- NSR is the simplest pair-fluctuation theory; it has no self-consistency (no Haussmann or Luttinger-Ward T-matrix) and no particle-hole channel, so its unitary T_c is above the measured 0.167 T_F. The numerical error of the NSR T_c is about 1 %.
- Only the broad single-channel resonance shape; narrow resonances, effective range, trapped (non-uniform) gases and finite-temperature gap curves below T_c are not included.

## FAQs

**Why does T* keep growing on the BEC side?** T* is where pairs form, which on the BEC side is about the binding energy divided by a logarithm. The superfluid transition of molecules happens at the much lower Bose-Einstein temperature, which the NSR curve recovers (0.218 T_F).

**What is the Bertsch parameter?** At unitarity the only energy scale is E_F, so μ = ξE_F and E/N = (3/5)ξE_F. ξ is a universal number, measured to be about 0.376.

**Why is the NSR T_c slightly above 0.218 near 1/(k_F a) = 0.5?** NSR has a small maximum on the BEC side of unitarity before it falls to the dimer BEC value; this is a known feature of the theory.

**Which side of the resonance is BEC?** For both Li-6 (834 G) and K-40 (202 G) the molecular (positive a) side is at fields below B0.
