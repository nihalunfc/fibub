---
name: Small-angle scattering
num: 4120
shelf: science
code: T1820
section: nanoscience
title: "Small-angle scattering: SAXS and SANS form factors, polydispersity, hard-sphere S(q), Guinier, Porod and I(q) fitting"
summary: "Model small-angle X-ray or neutron scattering from spheres, core-shell spheres, cylinders, ellipsoids and polymer coils with size polydispersity and a hard-sphere structure factor, fit pasted I(q) data, and run Guinier and Porod analysis, with all files read on your device."
status: live
ads: false
order: 4120
icon: sliders
works: offline
updated: 2026-12-08
related: [powder-pattern, mie-scattering, nanoparticle-calculator, curve-fitter, diffraction-patterns]
sources:
  - "Form factors: sphere, core-shell sphere, cylinder and ellipsoid of revolution as in Guinier, A. and Fournet, G. (1955), Small-Angle Scattering of X-rays; Debye (1947) Gaussian coil. Hard-sphere structure factor: Percus, J. K. and Yevick, G. J. (1958), Phys. Rev. 110, 1; Ashcroft, N. W. and Lekner, J. (1966), Phys. Rev. 145, 83. Guinier (1939) and Porod (1951) laws; Schulz-Zimm distribution as used in polymer and colloid scattering."
  - "Intensity convention: I(q) = 1e-4 x phi x <(drho V f)^2> / <V> x S(q) + background in 1/cm, with q in 1/Angstrom, SLD in 1e-6/Angstrom^2, matching the usual SasView-style units. Checked in the tests against SciPy (integrate.quad with special.j1 for cylinders and ellipsoids, the direct-correlation-function route for Percus-Yevick, stats distributions for polydispersity, optimize.curve_fit for the fit); written for the tests, with no SasView code or data used."
  - "The example data are made up by the page: polydisperse spheres of 50 Angstrom radius, 12 % width, with 4 % noise."
flow:
  - { icon: table, label: "Paste I(q)" }
  - { icon: sliders, label: "Model" }
  - { icon: curve, label: "Fit" }
  - { icon: sigma, label: "Guinier" }
seoTitle: "Small-angle scattering fitter: SAXS/SANS I(q) online"
---

## What it does

Small-angle X-ray and neutron scattering (SAXS and SANS) measure how intensity falls with the scattering vector q, and the curve carries the size and shape of particles from about 1 to 200 nm. This tool does the first jobs people open SasView for: it computes I(q) for common shapes, adds a size spread and particle interactions, fits your pasted curve, and gives Guinier and Porod results. It is not affiliated with SasView. Your data file is read in the page and never uploaded, which is why this page carries no ads.

Models: sphere, core-shell sphere, cylinder, core-shell cylinder, ellipsoid of revolution (prolate or oblate) and Gaussian polymer coil, each with the particle's contrast (SLD against solvent), volume fraction, a Gaussian, log-normal or Schulz size distribution, an optional Percus-Yevick hard-sphere structure factor and a flat background. For comparison, light scattering from larger particles is in [[mie-scattering]], convert sizes in the [[nanoparticle-calculator]], and for crystalline peaks go to the [[powder-pattern]] simulator.

## How to use it

1. Paste columns q, I and (if you have it) the uncertainty, or open a CSV, text, .dat or Excel file. Choose whether q is in 1/Å or 1/nm.
2. Pick a shape and set starting values near what you expect. Tick "fit" beside the parameters the fit may change, and leave the rest fixed.
3. Press "Fit the ticked parameters". It runs in the background with a Stop button. Parameters appear with their uncertainties and the plot shows the data, the model and the residuals.
4. Look at the Guinier and Porod results below, or switch the plot to Guinier, Kratky or Porod form.
5. Download the curves as CSV, the plot as SVG, or a PDF or Word report.

## What each setting does

- **Volume fraction and SLDs**: set the overall intensity as 1e-4·φ·Δρ²·V·P(q). They are degenerate, so fit only one of them unless the others are known.
- **Size spread**: relative width σ/mean of the main size (radius, core radius, equatorial radius or Rg; the second size stays fixed). Schulz is common for polymers and emulsions, log-normal for nanoparticles.
- **Hard-sphere interaction**: multiplies by S(q) of hard spheres at the same volume fraction (decoupling approximation); the radius is the equal-volume radius unless you set one.
- **Weights**: the uncertainty column, or 10 % or 3 % of each intensity when you have none (the parameter errors are then scaled by the fit).

## The method

Particles are randomly oriented, so for each size the squared amplitude is averaged over orientations: sphere 3(sin x − x cos x)/x³ with x = qR; cylinder ∫₀¹[2J₁(qR√(1−u²))/(qR√(1−u²)) · sin(qLu/2)/(qLu/2)]² du; ellipsoid ∫₀¹ f²(q√(R_e²(1−u²) + R_p²u²)) du; coil 2(e^(−x) + x − 1)/x² with x = q²Rg². The integrals use panelled Gauss-Legendre rules with enough panels for the oscillations. The Guinier fit is a straight line of ln I against q² (slope −Rg²/3; ln(qI) and ln(q²I) for rods and sheets) over a range where q·Rg ≲ 1.3. Fits use Levenberg-Marquardt with a finite-difference Jacobian; the errors come from (JᵀWJ)⁻¹.

## Worked example

The built-in data are synthetic: polydisperse spheres, true radius 50 Å, width 12 %, φ = 0.01, with 4 % noise. Fitting radius, φ, spread and background from a start of 40 Å gives radius **50.19 ± 0.14 Å**, spread 0.116 ± 0.003 and reduced χ² = 1.00. For monodisperse spheres the Guinier radius is √(3/5)·R = 38.7 Å; the automatic Guinier range on the polydisperse data returns Rg = 41.3 ± 1.2 Å (larger spheres weigh more). The first form-factor minimum sits at qR = 4.493, so near q = 0.09 Å⁻¹ for R = 50 Å. With a hard-sphere fraction of 0.2 the structure factor is S(0) = (1 − η)⁴/(1 + 2η)² = 0.209.

## Limits

SasView also has many more models (lamellae, micelles, fractals, parallelepipeds, shape-specific S(q)), oriented and magnetic scattering, 2D detector images, instrument resolution smearing, beta-approximation structure factors, P(r) and bootstrap or DREAM error analysis. This tool does not. Polydispersity applies to one size at a time, and the hard-sphere factor uses the decoupling approximation, so avoid it for strongly polydisperse concentrated samples. The Guinier and Porod uncertainties are simple least-squares errors.

## FAQs

**My fit returns nonsense.** Start closer (the oscillating form factors give narrow minima, so a start 10 % away can stall): use the Guinier radius for sizes, tick fewer parameters at first (size and volume fraction), and add spread and background afterwards.

**Why must I fit volume fraction or contrast, not both?** They enter only as φΔρ², so two parameters cannot be told apart.

**Is a nm⁻¹ file accepted?** Yes: choose 1/nm and q is divided by 10. Sizes in the tool are always in Å.

**Is my data stored?** No. It is processed in this page only.
