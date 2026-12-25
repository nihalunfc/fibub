---
name: Cosmic recombination
num: 4043
shelf: science
code: T1743
section: galactic-and-extragalactic-astronomy
title: "Cosmic recombination: Saha vs Peebles free electron fraction, visibility function and last scattering online"
seoTitle: "Cosmic recombination calculator: x_e(z), last scattering"
summary: "Solve the recombination history of the universe with the Saha equation and Peebles three-level atom: free electron fraction, visibility function, last-scattering redshift, drag epoch, sound horizon and optical depth."
status: live
ads: true
order: 4043
icon: sliders
works: offline
updated: 2026-12-08
related: [cosmology-calculator, matter-power-spectrum, blackbody-calculator, redshift-calculator, reionization, cmb-acoustic-peaks, primordial-cooling]
sources:
  - "Peebles, P. J. E. (1968), Recombination of the primeval plasma, The Astrophysical Journal 153, 1; Zeldovich, Y. B., Kurt, V. G. and Sunyaev, R. A. (1968), Recombination of hydrogen in the hot model of the universe, Zhurnal Eksperimental'noi i Teoreticheskoi Fiziki 55, 278."
  - "Seager, S., Sasselov, D. D. and Scott, D. (1999, 2000), A new calculation of the recombination epoch, The Astrophysical Journal 523, L1 and ApJS 128, 407 (RECFAST; the 1.125 case-B fudge factor); Pequignot, D., Petitjean, P. and Boisson, C. (1991), Total and effective radiative recombination coefficients, Astronomy and Astrophysics 251, 680."
  - "Hu, W. and Sugiyama, N. (1996), Small-scale cosmological perturbations: an analytic approach, The Astrophysical Journal 471, 542 (drag epoch); Lewis, A., Challinor, A. and Lasenby, A. (2000), Efficient computation of CMB anisotropies in closed FRW models, The Astrophysical Journal 538, 473 (CAMB)."
  - "Checked against scipy.integrate.solve_ivp (Radau) integrating the same equations and against CAMB's RECFAST for x_e(z), z_*, r_*, theta_* and r_d; see tests/research2/cosmic-recombination.mjs."
flow:
  - { icon: sliders, label: "Universe" }
  - { icon: curve, label: "x_e(z)" }
  - { icon: wave, label: "g(z)" }
  - { icon: target, label: "z_*" }
---

## What it does

About 380,000 years after the Big Bang the universe cooled enough for electrons and protons to combine into hydrogen. Before that, photons scattered constantly off free electrons; afterwards they flew free, and we see them today as the cosmic microwave background. This tool solves that transition. It gives the free electron fraction x_e(z) from both the Saha equilibrium and Peebles' three-level atom (the method inside RECFAST, with helium handled by the Saha equations and the gas temperature evolved separately), the optical depth, the visibility function (the probability that a CMB photon last scattered at each redshift), the redshift of last scattering z_*, the baryon drag epoch, the sound horizon and its angular size θ_*. It does the quick jobs people open RECFAST, HyRec or CAMB for when they want the shape of recombination and a number for z_*. Nothing is uploaded.

It is the standard three-level-atom treatment with the RECFAST fudge factor, accurate to about 1 to 2 percent in x_e near the peak of recombination compared with CAMB's RECFAST; full multi-level codes such as HyRec and CosmoRec do better. To see the sound horizon act as a ruler in galaxy clustering use the [[matter-power-spectrum]], for distances and ages the [[cosmology-calculator]], and for the glowing surface itself the [[blackbody-calculator]].

## How to use it

1. Pick a preset or type h, Ωm (all matter), Ωb, the CMB temperature, the helium mass fraction Yp, N_eff and the fudge factor.
2. Optionally set a reionisation redshift (0 means none) to add the late-time optical depth τ_reio.
3. Read the headline: the redshift and age of last scattering. The table has z_*, the visibility peak and width, the half-ionised redshift, the drag epoch, the sound horizons and θ_*.
4. Compare the Peebles curve with Saha in the first plot, and read the optical depth, the visibility function and the gas temperature in the other plots. Download the table as CSV.

## What each setting does

- **Ωm, Ωb, h**: set the expansion rate and the baryon density, which controls how long recombination takes. More baryons recombine earlier and faster.
- **Helium mass fraction Yp**: helium atoms take electrons first (at z of about 6000 and 2500); less hydrogen means fewer electrons to recombine.
- **N_eff**: more neutrino-like radiation speeds the expansion and shifts the epochs slightly.
- **Recombination fudge factor F**: multiplies the case-B recombination coefficient. RECFAST uses 1.125 so that the three-level atom mimics a full multi-level atom; F = 1 is Peebles' original model.
- **Reionisation z**: a smooth tanh step to fully ionised hydrogen and singly ionised helium; it only adds τ_reio and a second bump in the visibility function.

## Method

Saha: x_e x_p/(1 − x_p) = (2π m_e kT/h²)^(3/2) e^(−13.6 eV/kT)/n_H, with the two helium ionisations solved together. Peebles: dx_p/dt = C [β_B (1 − x_p) e^(−hν_α/kT_r) − α_B n_H x_e x_p] with the Peebles factor C = (1 + KΛn_H(1 − x_p)) / (1 + K(Λ + β_B)n_H(1 − x_p)), K = λ_α³/(8πH), the two-photon rate Λ = 8.22 s⁻¹ and α_B the Pequignot fit times F. The matter temperature obeys dT_m/dt = −2HT_m + Γ(T_r − T_m) with the Compton rate Γ. The system is stiff and is integrated with a second-order linearly implicit Rosenbrock method on a grid in ln(1+z), starting from the Saha state when x_p falls below 0.99. The optical depth is τ(z) = ∫ σ_T n_e c dz/((1+z)H), the visibility g = (dτ/dz)e^(−τ), the sound horizon r_s = ∫ c_s dz/H with c_s = c/√(3(1+R)), and the drag epoch is where the drag optical depth ∫ dτ/R reaches 1.

## Worked example

Planck-like numbers (h = 0.674, Ωm = 0.315, Ωb = 0.0493, T = 2.7255 K, Yp = 0.245, N_eff = 3.046, F = 1.125): τ = 1 at z_* = 1090.2 (CAMB: 1089.9), the visibility peaks at z = 1079 with a full width of 203, the universe is half ionised at z = 1273 (Saha alone would say 1369), the sound horizon at last scattering is r_* = 144.22 Mpc (CAMB: 144.24) with 100 θ_* = 1.0402 (CAMB: 1.0404), and the drag epoch is z_d = 1060.4 with r_d = 146.85 Mpc (CAMB: 146.89). The free electron fraction is 0.146 at z = 1100, 0.0485 at z = 1000, 3.54 × 10⁻³ at z = 800 and freezes out near 2.7 × 10⁻⁴ at z = 100; Saha would give 4.8 × 10⁻³ already at z = 1100. Setting F = 1 moves z_* to 1089.4 and raises the freeze-out value to 3.8 × 10⁻⁴ at z = 200.

## Limits

- RECFAST's double-Gaussian corrections, the full helium recombination history (here helium follows the Saha equations), Lyman-alpha and two-photon radiative transfer and the detailed multi-level atom of HyRec and CosmoRec are not included; x_e can differ from CAMB by up to about 2 percent near z = 1300 and 1 percent elsewhere.
- Spatially flat universe with a cosmological constant and no massive neutrinos; no dark matter annihilation or other energy injection.
- Reionisation is a single instantaneous tanh step (helium reionised once), so τ_reio is about 2 percent below CAMB, which also reionises helium a second time at z = 3.5.

## FAQs

**Why not just use the Saha equation?** It assumes equilibrium, but Lyman-alpha photons keep re-exciting atoms, so real recombination is much slower. At z = 1100 Saha gives x_e = 0.005 while the Peebles treatment gives 0.146.

**What is the difference between z_* and the visibility peak?** z_* is where the optical depth equals 1; the peak of g(z) is the most likely last-scattering redshift. They differ by about 10 because g is skewed.

**Why does the gas cool faster than the CMB?** Compton scattering couples them until z of about 150; after that the gas cools like 1/(1+z)² instead of 1/(1+z).

**Why is the fudge factor 1.125?** Peebles' three-level atom ignores the many higher levels; multiplying the recombination coefficient by 1.14 (later 1.125) reproduces the multi-level results to about a percent.
