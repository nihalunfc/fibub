---
name: X-ray reflectometry
num: 4121
shelf: science
code: T1821
section: nanoscience
title: "X-ray reflectometry: Parratt reflectivity, SLD profile and layer fitting for X-ray and neutron data"
summary: "Compute and fit specular X-ray or neutron reflectivity with the Parratt recursion: layer thickness, scattering length density, absorption and roughness, resolution smearing, the SLD profile, an SLD calculator from a chemical formula and a thickness scan of the fringes, with your data read on your device."
status: live
ads: false
order: 4121
icon: sliders
works: offline
updated: 2026-12-08
related: [thin-film-thickness, thin-film-coating, xrd-pattern-match, xrd-peak-calculator, curve-fitter]
sources:
  - "Parratt, L. G. (1954), Surface studies of solids by total reflection of X-rays, Phys. Rev. 95, 359. Roughness: Nevot, L. and Croce, P. (1980), Rev. Phys. Appl. 15, 761. Neutron scattering lengths from the standard tables (Sears, V. F. (1992), Neutron News 3(3), 26); X-ray SLD is the electron density times the classical electron radius, without dispersion terms."
  - "Checked in the tests against an independent NumPy Abeles transfer-matrix reflectivity, SciPy integrate.quad for the resolution smearing, scipy.optimize.least_squares for the fit, and exact identities (Fresnel formula, critical edge, Debye-Waller factor). Written for the tests; no refnx or GenX code or data used."
  - "The example data are made up by the page: a 312 A polymer film on silicon with 6 % noise."
flow:
  - { icon: table, label: "Paste R(Q)" }
  - { icon: sliders, label: "Layers" }
  - { icon: curve, label: "Fit" }
  - { icon: ruler, label: "Profile" }
seoTitle: "X-ray reflectometry fitter: Parratt model, SLD profile"
---

## What it does

Reflectometry shines X-rays or neutrons onto a flat surface at a shallow angle and measures how much is reflected as the angle (or wavelength) changes. The curve R(Q) carries the thickness, density (as scattering length density, SLD) and roughness of each layer in a thin film, to about an ångström. This tool does the everyday jobs people open refnx or GenX for: it calculates the reflectivity of a layer stack with the Parratt recursion, fits your pasted R(Q) data, draws the SLD profile and estimates film thicknesses from the fringes. It is not affiliated with those packages. Your file is read in the page and never uploaded, which is why this page carries no ads.

It works for X-rays and neutrons alike, because only the SLD numbers differ; a small calculator gives both from a chemical formula and a density. Compare a single film with the optical estimate in [[thin-film-thickness]], design coatings in [[thin-film-coating]], and look for crystalline peaks with the [[xrd-pattern-match]] tool.

## How to use it

1. Paste columns Q (or 2θ or θ in degrees, with the wavelength), reflectivity R and, if you have it, its uncertainty, or open a CSV or text file.
2. Edit the layer table from the top layer down to the substrate: thickness, SLD, imaginary SLD (absorption) and roughness of the interface above the layer. Presets: a polymer film on silicon, a neutron Ni/Ti multilayer, bare silicon, a gold film. Add or remove layers as needed.
3. Click "Find film thicknesses from the fringes" for a first guess of each thickness, and set them in the table.
4. Tick "fit" beside the numbers the fit may vary (start with thicknesses, then SLDs and roughness), choose the weights and press Fit. It runs in the background with a Stop button and shows each value with its uncertainty.
5. Check the residuals and the SLD profile. Download curves and the profile as CSV, the plot as SVG, or a report as PDF or Word.

## What each setting does

- **Resolution dQ/Q**: constant relative Gaussian smearing of the model; 1 % is typical for a lab X-ray diffractometer and 2 to 5 % for neutron reflectometers.
- **Scale and background**: multiply the model and add a flat floor (the noise level of the instrument).
- **Imaginary SLD**: absorption, entered as a positive number; it rounds the critical edge and damps fringes (important for heavy metals with X-rays).
- **Weights**: the uncertainty column or a fixed 5 % or 10 % of R. Residuals are taken in ln R so that the many decades of R count equally.

## The method

In each layer j the wavevector normal to the surface is k_j = √(Q²/4 − 4π(ρ_j − ρ_0)·10⁻⁶ + 4πi·ρ″_j·10⁻⁶) with ρ in 10⁻⁶ Å⁻². The Fresnel coefficient of the interface j | j+1 is r = (k_j − k_{j+1})/(k_j + k_{j+1}), multiplied by exp(−2 k_j k_{j+1} σ²) for roughness σ (Névot-Croce). Starting at the substrate, R_j = (r_j + R_{j+1}e^{2ik_{j+1}d_{j+1}})/(1 + r_j R_{j+1}e^{2ik_{j+1}d_{j+1}}), and the reflectivity is |R_0|². Total reflection ends at Q_c = 4√(π(ρ_sub − ρ_amb)). Film thickness shows as fringes of period ΔQ ≈ 2π/d. The thickness scan removes the slow trend of ln(R·Q⁴), applies a window and takes a Fourier scan over thickness.

## Worked example

The built-in data are made up: a polymer film on a thin oxide on silicon, measured with Cu Kα (1.5406 Å) X-rays, true thickness 312 Å, SLD 9.7, roughness 6.5 Å, SiO₂ 18 Å, 6 % noise. Starting from 300 Å, SLD 9.5, roughness 5 Å and fitting those plus the oxide thickness and the background, the fit finds **312.05 ± 0.05 Å**, SLD 9.70 ± 0.03, roughness 6.49 ± 0.05 Å and oxide 18.0 ± 0.2 Å, with reduced χ² = 1.02. The critical edge for silicon (SLD 20.07) is Q_c = 0.0318 Å⁻¹, which is θ_c = 0.22° with this wavelength. Fringes repeat every 2π/330 Å = 0.019 Å⁻¹. For silicon with neutrons (SLD 2.07) Q_c = 0.0102 Å⁻¹.

## Limits

refnx and GenX also fit several data sets together (for example contrasts of one sample), polarised neutrons with magnetic SLD, time-of-flight resolution per point, global optimisation (differential evolution), MCMC posteriors and model-independent profiles. This tool fits one data set with LM least squares from your starting values, so it can stall in a local minimum. Absorption must be typed in; the SLD calculator ignores dispersion corrections (f′ and f″ near absorption edges). Off-specular and grazing-incidence scattering are not included.

## FAQs

**Why do I need a good starting point?** Reflectivity fits have many local minima. Use the thickness scan, set the SLDs from the calculator and fit one group of parameters at a time.

**Why is the model R above 1?** It is not: below the critical edge R = 1 unless you set Scale above 1 or add a background.

**What is the SLD of my material?** Type its formula and density in the calculator: SiO2 at 2.2 g/cm³ gives 3.47 for neutrons and 18.6 for X-rays (in 10⁻⁶ Å⁻²).

**Is my data stored?** No. It stays in this page.
