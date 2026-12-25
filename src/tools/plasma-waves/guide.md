---
name: Plasma waves
num: 3901
shelf: science
code: T1501
section: plasma-physics
title: "Plasma waves: cold plasma dispersion, cutoffs, resonances and CMA diagram online"
seoTitle: "Plasma wave dispersion calculator: cutoffs and CMA diagram"
seoDescription: "Free plasma wave calculator: Stix S, D, P, n² at any angle, cutoffs, resonances, CMA diagram, whistler, Alfvén, Bohm-Gross and Landau damping."
summary: "Work out how waves travel in a magnetised plasma: the cold-plasma dielectric tensor (Stix S, D, P), the refractive index at any angle, cutoffs and resonances, the CMA diagram, wave-normal surfaces, named waves, Appleton-Hartree with collisions, and warm Langmuir and ion-acoustic waves with Landau damping."
status: live
ads: true
order: 3901
icon: curve
works: offline
updated: 2026-12-08
related: [plasma-parameters, particle-drifts, pic-simulator, langmuir-probe, dielectric-function, tokamak-equilibrium, mhd-solver, vlasov-solver]
sources:
  - "Cold plasma waves: Stix, Waves in Plasmas (American Institute of Physics, 1992), chapters 1 and 2 (S, D, P, R, L and the quartic A n^4 - B n^2 + C = 0); Swanson, Plasma Waves, 2nd ed. (Institute of Physics, 2003)."
  - "CMA diagram: Clemmow and Mullaly (1955) and Allis (1959), in Allis, Buchsbaum and Bers, Waves in Anisotropic Plasmas (MIT Press, 1963). Appleton-Hartree formula: Appleton (1932), Journal of the Institution of Electrical Engineers 71, 642; Hartree (1931)."
  - "Landau damping and the plasma dispersion function: Landau (1946), Journal of Physics USSR 10, 25; Fried and Conte, The Plasma Dispersion Function (Academic Press, 1961). The Faddeeva function is the rational approximation of Weideman (1994), SIAM Journal on Numerical Analysis 31, 1497."
  - "Checked against sympy and numpy.roots (the determinant of the wave equation), scipy.special.wofz with scipy fsolve (kinetic roots), numpy complex arithmetic (Appleton-Hartree) and the analytic electron-only cutoffs (tests/research2/plasma-waves.mjs)."
flow:
  - { icon: sliders, label: "Plasma" }
  - { icon: curve, label: "Dispersion" }
  - { icon: orbit, label: "CMA" }
  - { icon: check, label: "Warm waves" }
---

## What it does

A plasma threaded by a magnetic field is not the same in every direction, so a wave in it has a refractive index that depends on its frequency, on its angle to the field and on which ions are present. This tool builds the cold-plasma dielectric tensor from your density, field and ion mix, and gives the two refractive indices n² at any angle from the Stix quartic. It lists every cutoff (where a wave is reflected) and resonance (where it is absorbed), plots n² and ω against k, draws the Clemmow-Mullaly-Allis (CMA) diagram with your plasma on it, and shows the wave-normal surface at your frequency. A table gives the named waves (O mode, X mode, R and L waves, whistler, shear and fast Alfvén) with the textbook estimate beside the full answer. Electrons-only Appleton-Hartree with collisions covers the ionosphere. The warm part solves the exact kinetic dispersion relation for Langmuir and ion-acoustic waves, including Landau damping. It does the everyday jobs people open a plasma-wave script or a hand-written notebook for, with no installation. For the plasma numbers that go in, start with [[plasma-parameters]]; to see the waves grow in a simulation use [[pic-simulator]]; for the same kind of response in solids see [[dielectric-function]].

## How to use it

1. Pick an example (ionosphere, tokamak, plasmasphere, solar wind, helicon discharge, electrons only) or type your own electron density, field, temperatures and ions.
2. Type the wave frequency and the angle between the wave vector and the field. The numbers under "At your frequency and angle" update as you type.
3. Read the cutoff and resonance table, then look at the n² plot: gaps are where the wave cannot travel.
4. Open the CMA diagram to see which region of wave behaviour your plasma and frequency sit in, and the wave-normal surface for the shape of each wave.
5. Set k times the Debye length for the warm part and read the kinetic frequency and damping. Copy the result, download the data as CSV, or save the figures as PNG, PDF or Word.

## What each setting does

- **Electron density and field**: set the plasma frequency (fpe about 8.98 MHz times the square root of the density in 10¹² m⁻³) and the cyclotron frequency (28 GHz per tesla for electrons).
- **Ion masses, charges and shares**: the ions share the electron charge in the ratio you type. Two species give the ion-ion hybrid resonance and minority heating cases. Giving no ions makes electrons-only plasma with fixed ions.
- **Angle**: 0 is along the field (R and L waves), 90 is across it (O and X modes).
- **Collision frequency**: used only by Appleton-Hartree, where it makes n complex and gives an absorption length.
- **Plot range**: leave blank for an automatic range around the cyclotron and plasma frequencies.
- **k λDe**: how short the wave is compared with the Debye length; the kinetic part is accurate where Landau damping is moderate.

## The method

With S = (R + L)/2, D = (R − L)/2, R = 1 − Σ ωp²/(ω(ω + Ωs)), L = 1 − Σ ωp²/(ω(ω − Ωs)) and P = 1 − Σ ωp²/ω² (signed cyclotron frequencies Ωs), the wave equation gives A n⁴ − B n² + C = 0 with A = S sin²θ + P cos²θ, B = RL sin²θ + PS(1 + cos²θ), C = PRL. Cutoffs are R = 0, L = 0 or P = 0; resonances at 90 degrees are S = 0; along the field R and L diverge at the cyclotron frequencies. The CMA diagram uses X = ωpe²/ω² and Y = |Ωe|/ω so every curve is an explicit function. Kinetic roots solve 1 + Σ (1/(k λDs)²)(1 + ζ Z(ζ)) = 0 by complex Newton iteration, with Z the plasma dispersion function continued into the lower half plane.

## Worked example

Take the ionosphere example: n = 10¹² m⁻³, B = 50 microtesla, oxygen ions. The plasma frequency is 8.979 MHz and the electron cyclotron frequency 1.400 MHz. The scan finds an L cutoff at 8.306 MHz, the plasma cutoff at 8.979 MHz, the upper hybrid resonance at 9.087 MHz and the R cutoff at 9.706 MHz. A 12 MHz wave at 60 degrees to the field is above every cutoff: the two roots are n² = 0.4657 and 0.3973, so the faster wave has n = 0.634 and moves at about 1.58 c in phase. At 4 MHz everything is below the cutoffs, n² is negative, and the wave is reflected. Appleton-Hartree with ν = 1000 per second gives almost the same n² with a tiny imaginary part. For the warm part, a Langmuir wave at k λDe = 0.5 has ω = 1.4157 ωpe and γ = −0.1534 ωpe, the classic table value.

## Drifting beams

The last card handles an electron beam through a plasma at rest, or two equal counter-streaming beams, with cold electrons and no magnetic field. It solves 1 = Σ ωⱼ² / (ω − k vⱼ)² for the complex frequencies at every k (a polynomial of degree 4 for two components) and reports the growth rate γ, the fastest-growing wavenumber and the largest unstable k. For a weak beam the peak growth is (√3 / 2^(4/3)) (n_b/n₀)^(1/3) ω_pe near k = ω_pe / v_b; for two equal streams γ_max = ω_pe / (2√2) and the instability stops at k v₀ = ω_pe. Both are shown against the numerical roots, which are checked against numpy.roots in the tests. Warm beams (thermal spread), magnetised beams and relativistic speeds are not included.

## Limits

This is linear theory for a uniform plasma. There is no relativistic or finite-Larmor-radius kinetic magnetised theory (the job of full hot-plasma codes), no collisions in the multi-ion cold model, no gradients, no mode conversion and no absorption at cyclotron harmonics. The kinetic roots are unmagnetised (Langmuir and ion-acoustic).

## FAQs

**Why is a root missing?** n² is negative (evanescent) there, or the root is infinite at a resonance.

**Which wave is the whistler?** The R branch below the electron cyclotron frequency and above the ion cyclotron frequency; the table shows its estimate next to the full result.

**Why does Landau damping stop looking weak?** The small-k formula is only good for k λDe below about 0.2; the exact roots here are valid beyond it.

**Is anything uploaded?** No. Everything is computed in your browser and works offline.
