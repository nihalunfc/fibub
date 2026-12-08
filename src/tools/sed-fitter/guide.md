---
name: SED fitter
num: 4313
shelf: science
code: T2013
section: galactic-and-extragalactic-astronomy
title: "SED fitter: modified blackbody dust temperature, dust mass, L_IR, SFR and q_IR online"
summary: "Paste infrared to radio photometry and fit a modified blackbody (temperature, dust mass, emissivity index) with an optional mid-IR power law and a synchrotron plus free-free radio tail, then read L_IR, star-formation rate, redshift-corrected distances and the infrared-radio ratio q_IR."
status: live
ads: false
order: 4313
icon: sliders
works: offline
updated: 2026-12-08
related: [cosmology-calculator, blackbody-calculator, radiation-processes, curve-fitter, mcmc-fitter, aperture-photometry]
seoTitle: "SED fitter: dust temperature, mass, L_IR and SFR"
sources:
  - "Casey, C. M. (2012), Far-infrared spectral energy distribution fitting for galaxies near and far, MNRAS 425, 3094 (greybody plus mid-IR power law; dust mass; L_IR over 8-1000 micron; kappa850 = 0.15 m2/kg)."
  - "Kennicutt, R. C. and Evans, N. J. (2012), Star formation in the Milky Way and nearby galaxies, ARA&A 50, 531 (table 1: log C = 43.41 for L_TIR 3-1100 micron in erg/s; 28.20 for 1.4 GHz in erg/s/Hz)."
  - "Bell, E. F. (2003), Estimating star formation rates from infrared and radio luminosities, ApJ 586, 794; Helou, G. et al. (1985), ApJ 298, L7; q_IR as defined in Delhaize, J. et al. (2017), A&A 602, A4."
  - "Bakx, T. J. L. C. et al. (2024), arXiv:2406.19439; Mitsuhashi, I. et al. (2024), arXiv:2311.16857 (published cases used to check the fit)."
  - "da Cunha, E. et al. (2013), On the effect of the cosmic microwave background in high-redshift (sub-)millimeter observations, ApJ 766, 13."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Model" }
  - { icon: curve, label: "Fit" }
  - { icon: sigma, label: "L_IR, SFR" }
---

## What it does

A spectral energy distribution (SED) is a galaxy's brightness at many wavelengths. In the far-infrared and submillimetre the light is dust warmed by stars, and a **modified blackbody** (a "greybody") describes it with three numbers: the dust temperature T, the emissivity index β and the dust mass M. This tool fits those to photometry you paste (observed wavelength, flux density, error), optionally adds the **mid-infrared power law** that carries the hotter dust, and a **radio tail** of synchrotron plus free-free emission. From the fit it gives the infrared luminosity L_IR (8 to 1000 µm), the star-formation rate, the luminosity distance for your redshift and the infrared-radio ratio **q_IR**.

It covers the everyday jobs people use the simpler modes of SED-fitting packages for: a quick temperature and mass from a handful of Herschel or ALMA points, L_IR for a source at a known redshift, and a check of the infrared-radio correlation. It does not do stellar-population or AGN templates and is not affiliated with any package. Work out the distances and times for other redshifts with the [[cosmology-calculator]], the blackbody shapes with the [[blackbody-calculator]], and the radio emission processes with [[radiation-processes]].

## How to use it

1. Pick an example (made-up photometry, so you can see the answer is recovered) or paste your own table. Choose the unit of the first column (µm, mm, nm or GHz) and of the flux (Jy, mJy, µJy). You can also open a text file; it is read on your device only.
2. Type the redshift, H₀ and Ωm. Leave β fixed at a value you trust, or tick **fit β** when you have 3 or more points longer than 200 µm.
3. Tick **include radio** if your table has points at wavelengths over 3 mm (frequencies below 100 GHz), and **mid-IR power law** if short-wavelength points (24 to 70 µm) lie above the greybody.
4. Read the plot (data, total model and components), the fitted values with 1σ errors and the derived table. Download the model as CSV, the figure as PNG or SVG, or copy the result.

## What each setting does

- **κ at 850 µm**: the dust mass absorption coefficient, which sets the dust mass scale (M ∝ 1/κ). The default 0.15 m²/kg is the value Casey (2012) used; other dust models give factors of 2 or so, so quote the κ you used.
- **β**: how fast the emission falls at long wavelengths: κ ∝ ν^β. Casey suggests fixing β = 1.5 unless you have 3 or more points beyond 200 µm.
- **Mid-IR slope α**: the slope of the Wien-side power law (S ∝ λ^α). Casey suggests α = 2.0 unless you have more than 3 points shortward of 70 µm (rest frame).
- **Radio index α and free-free fraction**: synchrotron S ∝ ν^-α plus free-free S ∝ ν^-0.1; the fraction is the free-free share of the 1.4 GHz flux.
- **CMB**: at high redshift the CMB warms the dust and acts as a bright background; the flux is the contrast against it (da Cunha et al. 2013).

## The method

For optically thin dust the observed flux density is S_ν = (1 + z) M κ(ν_rest) B_ν(ν_rest, T) / D_L², with κ = κ850 (ν/ν850)^β, so the dust mass follows as M = S D_L² / ((1 + z) κ B). The fit minimises χ² = Σ ((S_i − model_i) / σ_i)² by a grid over T with the amplitude solved linearly and then Levenberg-Marquardt; errors come from the covariance matrix. The power law is N λ^α exp(−(λ/λc)²), joined where the greybody's logarithmic slope equals α, with λc three quarters of the join wavelength (Casey 2012). L_IR is the rest-frame integral of the dust model from 8 to 1000 µm; the SFR uses log SFR = log L_TIR(3 to 1100 µm, erg/s) − 43.41 (Kennicutt and Evans 2012); q_IR = log(L_IR / 3.75 × 10¹² Hz) − log(L_1.4 GHz / W Hz⁻¹).

## Worked example

Seven made-up points at 100 to 1100 µm for a galaxy at z = 0.02 (luminosity distance 86.97 Mpc), generated from log M = 7.9, T = 25 K and β = 1.8 with 6 % scatter, are fitted to log M = 7.914 ± 0.023, T = 23.9 ± 0.9 K and β = 1.90 ± 0.07 with χ² = 4.9 for 4 degrees of freedom; the same numbers come from SciPy's curve_fit. The exact model (log M = 7.9, T = 25 K, β = 1.8) has 8.97 Jy at 250 µm and 0.240 Jy at 850 µm, L_IR = 1.49 × 10¹¹ L☉ and an SFR of 22.2 M☉/yr. Adding a radio flux of 15.8 mJy at 1.4 GHz with S ∝ ν^-0.8 gives q_IR = 3.03, higher than the typical 2.64 of local star-forming galaxies (Bell 2003) because the example's radio is weak by design. At z = 2 (D_L = 15.54 Gpc for H₀ = 70, Ωm = 0.3) the CMB temperature is 8.2 K, so its contrast matters for cold dust.

## Checked against papers

Two published high-redshift cases were reproduced from their quoted flux densities. For the z = 6.065 galaxy J0842+1218C1 (Bakx et al. 2024; 0.42 and 1.16 mJy at 158 and 88 µm rest frame) with β = 2 and the CMB on, the tool gives T = 37.9 K and log L_IR = 11.95 against the paper's 39 K and 11.96; for UVISTA-Z-001 at z = 7.06 (Mitsuhashi et al. 2024) it gives 45 K and 11.45 inside the paper's 31 (+35/−9) K and 11.3 (+0.7/−0.3). The papers quote posterior medians; the tool gives the best fit. The first one is the example called "Published case" in the list. With two points and β fixed there is one exact solution and no error bars.

## Limits

SED-fitting packages also fit stellar light, AGN tori, star-formation histories and dust-grain size and composition, and they handle upper limits and filter transmission curves. Here fluxes are monochromatic, there are no upper limits, and the dust is optically thin (no general opacity, no λ0 turnover), so very dusty compact sources need care. The temperature is the greybody temperature, not a mass-weighted one, and the dust mass depends directly on κ. The thermal radio fraction is a number you set, not a fitted one.

## FAQs

**Why is my temperature so uncertain?** With only a few points on the long-wavelength side T and β trade off against each other; fix β or add points near the peak (around 100 to 160 µm rest frame).

**Do I enter rest-frame or observed wavelengths?** Observed. The tool shifts to the rest frame using the redshift.

**Is anything uploaded?** No. All fitting happens in your browser and nothing is stored.
