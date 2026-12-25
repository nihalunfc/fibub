---
name: Fisher forecast
num: 3426
shelf: science
code: T1360
section: statistics
title: "Fisher forecast: parameter errors, error ellipses and combined experiments from a model formula"
summary: "Type a model y(x; parameters) and the points and errors of an experiment to forecast the marginalised and conditional parameter errors, 1σ and 2σ error ellipses for every pair, the effect of priors and of combining experiments, a figure of merit and derived parameters."
status: live
ads: true
order: 3426
icon: sigma
works: offline
updated: 2026-12-08
related: [mcmc-fitter, curve-fitter, uncertainty-calculator, cosmology-calculator, upper-limits, matter-power-spectrum, halo-mass-function]
sources:
  - "Fisher, R. A. (1935), The logic of inductive inference, Journal of the Royal Statistical Society 98, 39. Tegmark, M., Taylor, A. N. and Heavens, A. F. (1997), Karhunen-Loeve eigenvalue problems in cosmology: how should we tackle large data sets?, Astrophysical Journal 480, 22 (Fisher matrix forecasting and its conventions)."
  - "Albrecht, A. et al. (2006), Report of the Dark Energy Task Force, arXiv:astro-ph/0609591 (the figure of merit). Coe, D. (2009), Fisher matrices and confidence ellipses: a quick-start guide, arXiv:0906.4123 (ellipse axes)."
  - "Checked against numpy (analytic least-squares covariance, eigh, matrix inverse) and sympy (exact derivatives of a Gaussian peak and an exponential decay) and against a sampled posterior; see tests/research2/fisher-forecast.mjs. Example data are made up."
flow:
  - { icon: curve, label: "Model" }
  - { icon: sliders, label: "Forecast" }
  - { icon: check, label: "Ellipses" }
---

## What it does

Before you build an experiment, or before you trust a fit, you want to know how well the parameters of your model could be measured. The Fisher matrix answers that without running a fit: it measures how fast the model changes with each parameter, weighted by the measurement errors, and its inverse is the best-case covariance of the parameters. This tool does the everyday jobs people write Fisher-forecast scripts for: type a formula, say where you measure and how accurately, and get the errors, the error ellipses of every pair, the effect of priors and extra experiments, and a figure of merit.

You can fix parameters (giving conditional errors), add Gaussian priors, add a second experiment or a Fisher matrix pasted from another forecast (Fisher matrices simply add), turn the parameters into derived ones such as a full width at half maximum, and check the forecast against a sampled posterior. Compare with a real fit using the [[curve-fitter]] or the [[mcmc-fitter]], and use [[cosmology-calculator]] for the distances behind the supernova example.

## How to use it

1. Choose an example, or type a formula in x with named parameters, for example `A*exp(-x/tau)`.
2. Paste experiment A: one row per measurement with the x value and the error σ of y. You can open a CSV; it is read in your browser and never uploaded.
3. Set the fiducial (assumed true) value of each parameter, and optionally a prior σ. Tick Fixed to hold one still.
4. Read the table: the marginalised error is the honest forecast; the conditional error assumes the other parameters are known.
5. Add experiment B or a Fisher matrix to see the combined ellipses, and press "Run the check" to compare with an MCMC run.

## What each setting does

- **Relative step**: the derivative step as a fraction of each fiducial value (absolute 1e-6 when the value is 0).
- **Scheme**: central differences (default), Richardson extrapolation (more accurate at coarse steps), or forward differences (simple, less accurate).
- **Prior σ**: adds 1/σ² to that diagonal element; leave empty for none.
- **Fixed**: removes the parameter from the matrix before inverting.
- **Covariance of the data**: replaces σ when the data points are correlated.
- **Derived parameters**: lines like `fwhm = 2.3548*s`; the error is sqrt(J C Jᵀ) with J the derivative of the derived quantity.

## The method

For a model y(x; θ) with Gaussian errors, F_ab = Σ_ij (∂y_i/∂θ_a) (C⁻¹)_ij (∂y_j/∂θ_b), where C is the data covariance (diagonal with σ² unless you supply one). Derivatives are numerical. The covariance of the parameters is F⁻¹, so the marginalised error is sqrt((F⁻¹)_aa), and the conditional error is 1/sqrt(F_aa). The ellipse for a pair has semi-axes sqrt(Δχ² λ), where λ are the eigenvalues of the 2 × 2 marginal covariance and Δχ² = 2.30 (68.3 %) or 6.18 (95.4 %). The figure of merit is 1/sqrt(det C) for the chosen parameters. A stability check repeats the calculation with the step multiplied by 0.25, 0.5, 2 and 4.

## Worked example

A straight line y = a + b x at x = 0, 1, ..., 10 with σ = 0.5 and fiducial a = 1, b = 2 gives marginalised errors σ_a = 0.282 and σ_b = 0.0477 with correlation -0.845 (numpy: the analytic least-squares covariance σ² (XᵀX)⁻¹), and conditional errors 0.151 and 0.0255. The figure of merit for (a, b) is 139.1. Adding experiment B (x = 20 to 30 in steps of 1, σ = 1) tightens them to 0.195 and 0.0157. The numerical derivatives agree with the analytic ones to better than 1e-7.

## Integrals and helper functions

Distances need an integral, so a model can contain one: `integral(formula, t, from, to)` integrates the formula over the name `t` (any name works; leave it out and `t` is used) between two limits that may themselves use x and the parameters. The integral is done by 20-point Gauss-Legendre panels that are halved until two answers agree to about 1e-13, so the numerical derivatives behind the Fisher matrix stay smooth. After the word `where` you can define helper functions separated by semicolons, so `where E(z) = sqrt(Om*(1+z)^3 + (1-Om)*(1+z)^(3*(1+w)))` lets the main formula say `E(x)`. Two presets use this. "Supernova distance modulus: exact integral" is 5 log10[(1+z) ∫ dz / E(z)] + M for flat wCDM, with M absorbing the Hubble constant and the absolute magnitude; for 40 points z = 0.02 to 1.2 with σ = 0.15 mag and a 0.1 mag prior on M, it gives errors you can compare with the series version. "Redshift drift" is the velocity shift Δv = c Δt H0 [1 − E(z)/(1+z)] over ten years, written as 30.66 h [1 − E/(1+z)] cm/s (c Δt H0 for h = 1 and Δt = 10 years); with ten redshifts from 0.5 to 5 and 1.5 cm/s errors it forecasts h, Ωm and w. The comoving distance D_M is c/H0 times the integral, and the Hubble distance D_H is c/H(z) = c/(H0 E(z)); type them the same way. The checks in the repository compare the integrals and the supernova Fisher matrix with scipy's quad and with analytic derivatives of the integral. An integrand that blows up at an end point, such as 1/sqrt(t) at 0, is only approximate (about 0.1 %).

## Limits

Fisher forecasts assume the likelihood is Gaussian in the parameters over the error range and say nothing about multi-modal or strongly non-linear cases; the MCMC check shows when that fails. Cosmology packages compute exact distances, power spectra and many probes; here the model must be a formula, so power spectra and similar probes still need a formula you write yourself (distances can use the integral shorthand above). There is no automatic parameter transformation or marginalisation over a non-Gaussian prior.

## FAQs

**Why are the marginalised errors larger than the conditional ones?** Because parameters that trade off against each other cannot all be known exactly at once; the correlation coefficient shows how strongly.

**What does a 1σ ellipse contain?** 68.3 % of a two-dimensional Gaussian, which needs a larger radius than the one-dimensional 1σ error (the ellipse is drawn for Δχ² = 2.30).

**Can I trust it for a non-linear model?** Use the check: if the sampled spread matches the Fisher errors within about 8 %, yes.

**Is anything uploaded?** No. Everything runs in your browser and works offline once the page has loaded.
