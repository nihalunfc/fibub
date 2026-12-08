---
name: Matter power spectrum
num: 3606
shelf: science
code: T1382
section: galactic-and-extragalactic-astronomy
title: "Matter power spectrum: Eisenstein-Hu P(k), BAO peak, sigma8, growth and halo mass function online"
summary: "Compute the linear matter power spectrum with the Eisenstein and Hu transfer function, with and without baryon wiggles, the growth factor, sigma8, the correlation function with its BAO peak and halo mass functions. Compare two cosmologies."
status: live
ads: false
order: 3606
icon: sliders
works: offline
updated: 2026-12-07
related: [cosmology-calculator, redshift-calculator, fisher-forecast, gravitational-lensing, halo-mass-function, cmb-acoustic-peaks]
sources:
  - "Eisenstein, D. J. and Hu, W. (1998), Baryonic features in the matter transfer function, The Astrophysical Journal 496, 605 (transfer function with wiggles, eqs. 2-24; zero-baryon fit, eqs. 26-31)."
  - "Press, W. H. and Schechter, P. (1974), Formation of galaxies and clusters of galaxies by self-similar gravitational condensation, The Astrophysical Journal 187, 425. Sheth, R. K. and Tormen, G. (1999), Large-scale bias and the peak background split, Monthly Notices of the Royal Astronomical Society 308, 119."
  - "Heath, D. J. (1977), The growth of density perturbations in zero pressure Friedmann-Lemaitre universes, Monthly Notices of the Royal Astronomical Society 179, 351 (the LCDM growth integral); Chevallier, M. and Polarski, D. (2001) and Linder, E. V. (2003) for the w0, wa dark energy."
  - "Checked against colossus (an independent implementation of the same fits), scipy.integrate.solve_ivp for the growth ODE and scipy.integrate.quad for the LCDM integral; see tests/research2/matter-power-spectrum.mjs."
flow:
  - { icon: sliders, label: "Cosmology" }
  - { icon: curve, label: "P(k)" }
  - { icon: chart, label: "BAO" }
---

## What it does

The matter power spectrum P(k) says how much the density of the universe varies on each length scale 2π/k. It is the main prediction of a cosmological model for galaxy surveys, weak lensing and the cosmic web. This tool does the everyday jobs people open CAMB, CLASS or colossus for when they want a fast linear answer: the Eisenstein and Hu (1998) transfer function with and without the baryon acoustic oscillation (BAO) wiggles, normalisation by σ8 or by the primordial amplitude A_s, the linear growth factor for ΛCDM and for w0wa dark energy (the growth equation is integrated numerically), the correlation function ξ(r) with its BAO peak, σ(R), the nonlinear scale k_nl, and the Press-Schechter and Sheth-Tormen halo mass functions. A second cosmology can be shown beside the first, and every table downloads as CSV. Nothing is uploaded.

It is a linear, analytic-fit tool: accurate to a few percent for typical flat models, with no massive neutrinos and no nonlinear corrections. For distances, ages and lookback times use the [[cosmology-calculator]] and [[redshift-calculator]]; to turn a power spectrum into parameter errors use the [[fisher-forecast]].

## How to use it

1. Pick a preset or type h, Ωm (all matter, including baryons), Ωb, n_s, the dark energy parameters w0 and wa (w = −1 and 0 is a cosmological constant) and a redshift.
2. Choose how the amplitude is set: σ8 today (the usual choice) or A_s at a pivot scale.
3. Read the table (σ8, growth, sound horizon, k_nl) and the four plots. Tick "Compare with a second cosmology" to overlay a second set of parameters.
4. Use the look-up for σ at any radius, or for the peak height and abundance of haloes of a given mass.

## What each number means

- **Sound horizon r_s**: the distance sound waves travelled in the early universe before the baryons decoupled (about 150 Mpc). It sets the BAO peak.
- **Sound horizon, CAMB-calibrated**: the same distance from the fit DESI uses (arXiv 2404.03002, eq. 2.5), with 0.06 eV of neutrinos. It gives 147.05 Mpc for Planck-like numbers, where the Eisenstein-Hu formula gives about 2.6% more. Use it when you need r_d for BAO distances.
- **BAO peak**: where r² ξ(r) is largest between 70 and 130 Mpc/h; a few percent below r_s h because of the shape of the spectrum.
- **Growth factor D(z)/D(0)**: how much linear structure has grown since redshift z. f = dln D / dln a is the growth rate.
- **k_nl**: the scale where the dimensionless power k³P/2π² reaches 1; shorter scales are nonlinear and this tool is not valid there.
- **Mass function**: dn/dlnM, the number of haloes per (Mpc/h)³ per unit ln mass, using δc = 1.686 and ν = δc/σ(M).

## Method

P(k, z) = A k^n_s T²(k) [D(z)/D(0)]². The transfer function T(k) follows Eisenstein and Hu: eqs. 2 to 24 for the CDM and baryon parts with the acoustic oscillations, and eqs. 26 to 31 for the smooth fit. When A_s is given, A = 2π² (4/25) A_s k_p^(1−n_s) D₀² / (Ωm H₀²)² (with unit conversions to h/Mpc), where D₀ comes from integrating D'' + (2 + dlnE/dlna) D' = 1.5 Ωm(a) D from a = 0.001 in the matter era with D = a. With σ8 given, A is found from σ²(R) = ∫ k²P W²(kR) dk / 2π² with a spherical top-hat W. ξ(r) = (1/2π²) ∫ k² P(k) sin(kr)/(kr) dk is evaluated by Simpson quadrature on a fine k grid with a 0.5 Mpc/h Gaussian smoothing of the spectrum. Mass functions use R = (3M / 4πρ̄)^(1/3), f_PS(ν) = sqrt(2/π) ν e^(−ν²/2) and f_ST(ν) = A sqrt(2a/π) [1 + (aν²)^(−p)] ν e^(−aν²/2), with a = 0.707, p = 0.3 and A = 0.3222 fixed by ∫ f dν/ν = 1.

## Worked example

Take h = 0.7, Ωm = 0.3, Ωb = 0.05, n_s = 0.96, σ8 = 0.8 and a CMB temperature of 2.7255 K. The tool gives σ(2 Mpc/h) = 1.754 and σ(20 Mpc/h) = 0.3926, D(z = 1)/D(0) = 0.6118, a sound horizon of 103.6 Mpc/h (148 Mpc) and a BAO peak of r² ξ at 102.9 Mpc/h. The Sheth-Tormen abundance of 10^14 M☉/h haloes is dn/dlnM = 3.74e-5 (h/Mpc)³. These agree with colossus to better than 0.1% (σ, growth) and 0.6% (mass function), and the growth factor agrees with a scipy ODE solution to 1e-8.

## Limits

- Linear theory only: no halofit or other nonlinear power, no redshift-space distortions, no galaxy bias.
- No massive neutrinos or extra relativistic species, and no curvature; the Eisenstein-Hu fit is good to a few percent, a Boltzmann code such as CAMB or CLASS is more accurate (for example in A_s mode σ8 can differ by 2 to 3 percent).
- The growth equation leaves out radiation, which matters only at high redshift.
- δc is fixed at 1.686 and the mass functions are the original analytic forms, not recent simulation calibrations.

## FAQs

**Why does the no-wiggle curve match so closely?** The wiggles are only about 5 percent of the power; the second plot shows their ratio. The smooth fit is used to isolate the BAO.

**Why σ8 and not A_s?** σ8 is measured directly from clustering and does not depend on the transfer function's accuracy. A_s is closer to the inflationary prediction.

**Why is Ωm "all matter"?** The transfer function needs the baryon fraction Ωb/Ωm; cold dark matter is Ωm − Ωb.
