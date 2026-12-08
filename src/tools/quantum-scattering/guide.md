---
name: Quantum scattering
num: 3972
shelf: science
code: T1673
section: quantum-mechanics
title: "Quantum scattering calculator: partial-wave phase shifts, cross sections and resonances online"
summary: "Scattering from a central potential: phase shifts by Numerov for each partial wave, total and differential cross sections, scattering length, effective range, resonances, bound states with Levinson's theorem and the Born approximation."
seoTitle: "Quantum scattering: phase shifts and cross sections"
status: live
ads: true
order: 3971
icon: sliders
works: offline
updated: 2026-12-08
related: [rutherford-scattering, nuclear-levels, schrodinger-solver, wigner-symbols, quantum-dynamics]
sources:
  - "Partial-wave method: Taylor, J. R. (1972), Scattering Theory, Wiley; Sakurai, J. J. and Napolitano, J. (2017), Modern Quantum Mechanics, 2nd ed., chapter 6. Numerov matching to spherical Bessel functions: Thijssen, J. M. (2007), Computational Physics, 2nd ed., chapter 6. Levinson, N. (1949), Kgl. Danske Videnskab. Selskab Mat.-fys. Medd. 25(9); Breit, G. and Wigner, E. (1936), Phys. Rev. 49, 519; Born, M. (1926), Z. Phys. 37, 863."
  - "Checks: scipy DOP853 integration of the same radial equation, brentq and finite-difference eigenvalues for bound states, and closed forms (hard sphere tan δ = j_l/n_l, square-well matching, Yukawa Born amplitude, optical theorem) in tests/research2/quantum-scattering.mjs."
flow:
  - { icon: flask, label: "Pick V(r)" }
  - { icon: sliders, label: "Set energy" }
  - { icon: curve, label: "Phase shifts" }
  - { icon: eye, label: "Read σ" }
---

## What it does

This tool does the job of the partial-wave scattering scripts people write for a central potential. Choose a potential (square well or barrier, Yukawa, Gaussian, Lennard-Jones, hard sphere, Woods-Saxon, or your own formula in r), a scattering energy and the units. It integrates the radial Schrödinger equation with the **Numerov method** for each angular momentum l, matches the solution to spherical Bessel functions to get the **phase shifts** δ_l, and builds the **total and partial cross sections**, the **differential cross section** against angle, and the **optical theorem** check.

It also gives the **scattering length and effective range** from the low-energy s-wave, scans the energy to find **resonances** (where a phase shift rises through π/2) with their Breit-Wigner width, counts **bound states** with the zero-energy node count and compares them with **Levinson's theorem**, and compares with the **Born approximation**. Everything runs in your browser. For a pure Coulomb field use [[rutherford-scattering]]; to see the bound states of the same potential, use the [[schrodinger-solver]]; for angular-momentum algebra see [[wigner-symbols]].

## How to use it

1. Pick an **Example**. The Woods-Saxon well with an l = 3 resonance loads first.
2. Change the potential, its strength V0, range a (and diffuseness d), the units and the scattering energy E.
3. Read σ and the facts, then the plots: potential and energy, dσ/dΩ against angle, σ(E) with the partial waves and a Breit-Wigner curve, and δ_l(E).
4. Set the energy scan range to look for resonances; tick log scales as needed.
5. Copy the result, download the scan or the angular distribution as CSV, or the report as an image, PDF or Word file.

## What each setting does

- **Potential**: V0 is the strength. Square well: V = V0 for r < a (negative is a well). Yukawa: V0 exp(−r/a)/(r/a). Gaussian: V0 exp(−(r/a)²). Lennard-Jones: 4 V0 [(a/r)¹² − (a/r)⁶] with V0 = ε and a = σ. Hard sphere: radius a. Woods-Saxon: V0/(1 + exp((r − a)/d)). Own formula: any expression in r, using V0, a and d (for example V0*exp(-r/a)/(r/a)).
- **Units**: reduced (ħ²/2μ = 1, lengths in a), atomic units with μ in electron masses, or MeV and fm with μ in atomic mass units (ħ²/2μ = 20.7355/μ MeV fm²).
- **Energy E**: the single energy for the table and the angular distribution, with k = √(E/(ħ²/2μ)).
- **Highest l**: left blank, the sum runs to about kR + 4 partial waves.
- **Energy scan**: range, number of points and spacing for the σ(E) and δ_l(E) plots and the resonance search.

## Method and equations

The radial equation is u″ = [l(l+1)/r² + V/(ħ²/2μ) − k²] u. The solution starts from the regular series near the origin (including the 1/r term of a Yukawa potential; from the core wall for Lennard-Jones and from r = a for a hard sphere) and is integrated outward by Numerov's method. Beyond the range, at radii r1 < r2, the ratio K = r1 u(r2)/(r2 u(r1)) gives tan δ_l = [K j_l(kr1) − j_l(kr2)] / [K n_l(kr1) − n_l(kr2)]. Then σ_l = 4π(2l+1) sin²δ_l / k², σ = Σ σ_l, and the scattering amplitude is f(θ) = (1/k) Σ (2l+1) e^(iδ_l) sin δ_l P_l(cos θ), with dσ/dΩ = |f|² and σ = (4π/k) Im f(0). At low energy k cot δ₀ = −1/a_s + r_e k²/2. The first Born amplitude is f_B = −(1/((ħ²/2μ) q)) ∫ r V sin(qr) dr with q = 2k sin(θ/2). For a resonance Γ = 2/(dδ/dE) at the point where δ rises through π/2, and the peak of σ_l reaches 4π(2l+1)/k².

## Worked example

Choose **Square well**: V0 = −5, a = 1, with ħ²/2μ = 1. At E = 0.2 (k = 0.447) the s-wave phase shift is δ₀ = −0.672 rad and carries almost everything: σ = 24.4 (σ₀ = 24.34, σ₁ = 0.076). The low-energy fit gives a scattering length a_s = 1.570, matching the formula a(1 − tan(K₀a)/(K₀a)) with K₀ = √5 exactly, so σ tends to 4π a_s² = 30.97 as E → 0. The well holds one s-wave bound state at E = −0.931, so Levinson's theorem says δ₀ at zero energy is π (the plot shows the unwrapped value). Now choose **Woods-Saxon with an l = 3 resonance** (V0 = −6, a = 2, d = 0.4): at E = 1.3 the f-wave phase shift is 1.554, very close to π/2, and σ₃ = 67.65 is almost the unitarity limit 4π·7/k² = 67.7; the scan gives E_r = 1.31 and a width Γ = 1.4. These values agree with scipy to better than 10⁻⁵ in δ.

## Limits

Full scattering packages also handle coupled channels, spin-orbit forces, complex (absorptive) potentials, non-local potentials and Coulomb-plus-nuclear scattering; this tool covers one local, real, spherically symmetric potential without spin. A pure Coulomb tail has no phase shifts in this form (the Rutherford formula applies instead). Long-range tails (such as the 1/r⁶ of Lennard-Jones) converge slowly in l; the highest l is capped at 40. Bound-state energies come from bisection on node counts and are good to about 10⁻⁴ relative; the Born approximation is shown only for comparison and fails for strong or singular potentials.

## FAQs

**What is a phase shift?** Far from the potential the wave is a free wave shifted in phase by δ_l compared with no potential: attractive potentials pull the wave in (positive δ), repulsive ones push it out (negative δ).

**Why does σ tend to a constant at low energy?** Only the s-wave survives and δ₀ ≈ −k a_s, so σ → 4π a_s². For a hard sphere a_s equals the radius, so σ = 4π a², four times the geometric area.

**What does a negative or huge scattering length mean?** A large |a_s| means a bound or virtual state close to zero energy, as for the neutron-proton system.

**Is anything sent anywhere?** No; the integration runs in your browser and works offline once loaded.
