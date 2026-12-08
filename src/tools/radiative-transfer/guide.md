---
name: Radiative transfer
num: 3902
shelf: science
code: T1390
section: stellar-astrophysics
title: "Radiative transfer: grey atmosphere, limb darkening, line profile and curve of growth online"
seoTitle: "Radiative transfer calculator: limb darkening, curve of growth"
seoDescription: "Free radiative transfer tool: grey atmosphere T(tau) with the Hopf function, limb darkening, scattering source function, Voigt line profile and curve of growth."
summary: "Solve the transfer equation in a plane-parallel atmosphere: grey Eddington and exact Hopf temperature structure, limb darkening, the source function with scattering and thermalisation, escape probability, Voigt and Milne-Eddington line profiles, equivalent width and the curve of growth."
status: live
ads: true
order: 3902
icon: curve
works: offline
updated: 2026-12-08
related: [blackbody-calculator, spectral-line-identifier, stellar-structure]
sources:
  - "Textbook theory: Mihalas, Stellar Atmospheres, 2nd ed. (W. H. Freeman, 1978), chapters 2, 3 and 9; Rybicki and Lightman, Radiative Processes in Astrophysics (Wiley, 1979), chapter 1; Gray, The Observation and Analysis of Stellar Photospheres, 3rd ed. (Cambridge, 2005), chapters 9 and 13 (Milne-Eddington line and curve of growth)."
  - "The Hopf function and the Schwarzschild-Milne equation: Chandrasekhar, Radiative Transfer (Oxford, 1950), chapter 4 (q(0) = 1/sqrt(3), q(infinity) = 0.7104461). Scattering atmosphere with thermalisation: Eddington two-stream solution, see Rutten, Radiative Transfer in Stellar Atmospheres (lecture notes, Utrecht, 2003)."
  - "Voigt function through the Faddeeva function: Weideman (1994), SIAM Journal on Numerical Analysis 31, 1497."
  - "Checked against scipy.special (expn, wofz), scipy quad for the Voigt integral, the escape probability and the curve of growth, a numpy dense solve of the scattering and Milne equations with a different discretisation, and the analytic slopes 1, about 0 and 1/2 (tests/research2/radiative-transfer.mjs)."
flow:
  - { icon: sliders, label: "Atmosphere" }
  - { icon: curve, label: "Limb" }
  - { icon: chart, label: "Source S" }
  - { icon: check, label: "Line" }
---

## What it does

Light made deep inside a star has to find its way out through gas that absorbs, emits and scatters it. Radiative transfer is the bookkeeping of that journey. This tool takes the plane-parallel atmosphere used in every stellar-atmosphere course and lets you see the four classic results in one place. First, the temperature against optical depth for a grey atmosphere, comparing the Eddington approximation (T⁴ = ¾ Teff⁴ (τ + 2/3)) with the exact solution through the Hopf function, solved here from the Schwarzschild–Milne integral equation. Second, limb darkening from the formal solution I(0, μ) = ∫ S(τ) e^(−τ/μ) dτ/μ, for the grey source, a Planck function at one wavelength, or a linear source of your own. Third, the source function of a scattering slab with a thermalisation parameter ε, with the two-stream solution and the escape probability. Fourth, a spectral line with a Voigt profile in a Milne–Eddington atmosphere: the residual-flux profile, the equivalent width and the curve of growth with its linear, flat and damping parts. It does the everyday jobs of an atmospheres course lab without installing a code. For the temperature scale and Planck curves behind the source function start with [[blackbody-calculator]]; to identify the lines you measure use [[spectral-line-identifier]]; for what sits below the atmosphere see [[stellar-structure]].

## How to use it

1. Pick an example star or type an effective temperature. The grey-atmosphere table and plot update at once.
2. In the limb-darkening card choose a source function. For a Planck source set the wavelength and the opacity at that wavelength relative to the grey opacity.
3. In the scattering card set ε and optionally a slab thickness; leave the thickness blank for an infinitely thick atmosphere.
4. In the line card choose an example or type the damping parameter a, the line strength η₀ and the source gradient b/a. Open the wavelength box to convert the equivalent width to picometres.
5. Copy the result, download all the numbers as CSV, or save the figures as PNG, PDF or Word.

## What each setting does

- **Effective temperature**: the temperature of a black body that radiates the same flux as the star.
- **Opacity ratio**: how much more (or less) opaque the gas is at your wavelength than the average; above 1 you see higher, cooler layers and the limb is darker.
- **ε**: the chance that a photon is destroyed in an interaction. Small ε means nearly pure scattering and a surface source function near √ε.
- **a**: the damping parameter, the ratio of the natural plus collisional width to the Doppler width. It sets how strong the wings are.
- **η₀**: the line opacity at the centre divided by the continuum opacity.
- **b/a**: how fast the source function grows with depth; larger values mean deeper, stronger lines.

## The method

The exponential integrals E₁, E₂ and E₃ are evaluated by series and continued fraction. The mean intensity is J = ½∫ S E₁(|τ − t|) dt, discretised as a matrix on a logarithmic grid with S piecewise linear. The grey atmosphere solves S = J with the flux fixed at depth; the scattering slab solves S = (1 − ε) J + ε B. Limb darkening integrates S(τ) e^(−τ/μ) exactly over each cell. The Voigt function is the real part of the Faddeeva function. For the Milne–Eddington line S = a(1 + (b/a) τ), so the emergent intensity is I = a + b μ/(1 + η₀ φ(v)) and the flux residual is (1 + 2β/(3(1 + η)))/(1 + 2β/3) with β = b/a. The equivalent width is integrated over the whole profile with a far-wing correction.

## Worked example

Take the Sun-like example, Teff = 5772 K. The exact surface temperature is 4682 K (0.811 Teff) against 4854 K from the Eddington approximation, and the exact model reaches T = Teff at τ = 0.65, not 2/3. The exact q(0) comes out as 0.5773, which is 1/√3. For limb darkening with the exact grey source, I(0.5)/I(1) = 0.692 and I(0.2)/I(1) = 0.499, and the linear coefficient is u = 0.627; the Eddington law (2 + 3μ)/5 would give 0.52 at μ = 0.2. For scattering with ε = 0.01 in an infinite atmosphere, S(0)/B = 0.0999, close to √ε = 0.1. For the line example (a = 0.02, η₀ = 20, b/a = 2) the central residual is 0.476 and the equivalent width is 1.756 Doppler widths; for an iron line at 500 nm at 5800 K with 1 km/s microturbulence the Doppler width is 2.75 pm, so W is 4.8 pm.

## Limits

Plane-parallel and one-dimensional: no spherical geometry, no polarisation, no angle-dependent scattering and no frequency redistribution (the line is in complete redistribution through a single profile). The grey model has one opacity; the Planck option only changes the wavelength of the source. The scattering matrix solve loses accuracy as ε falls: about 0.5% at 0.01, 2% at 0.001 and 6% at 0.0001. Real stellar-atmosphere codes add non-grey opacities, convection and non-LTE; this is the teaching and quick-estimate level.

## FAQs

**Why is the Hopf surface temperature lower than Eddington's?** The exact angular dependence of the radiation field in the thin surface layers gives q(0) = 0.577 instead of 0.667.

**What is the Eddington–Barbier relation?** The emergent intensity at angle θ is about the source function at optical depth τ = cos θ. For a linear source it is exact.

**What do the three slopes of the curve of growth mean?** Slope 1: weak lines, each absorber counts. Slope near 0: the core is saturated and only the Doppler core grows slowly. Slope ½: the damping wings take over.

**Is anything uploaded?** No. Everything is computed in your browser and works offline.
