---
name: Gaussian process
num: 3605
shelf: science
code: T1381
section: statistics
title: "Gaussian process: regression with RBF, Matern, periodic and quasi-periodic kernels online"
summary: "Fit a Gaussian process to x, y and error data: choose and combine kernels, optimise hyperparameters by marginal likelihood, and get predictions with 1 and 2 sigma bands, sample functions, residuals and a periodogram."
status: live
ads: false
order: 3605
icon: sliders
works: offline
updated: 2026-12-07
related: [time-series-analyser, period-finder, curve-fitter, mcmc-fitter, regression-workbench]
sources:
  - "Rasmussen, C. E. and Williams, C. K. I. (2006), Gaussian Processes for Machine Learning, MIT Press (kernels, marginal likelihood and its gradient, leave-one-out formulas)."
  - "Ambikasaran, S., Foreman-Mackey, D., Greengard, L., Hogg, D. W. and O'Neil, M. (2015), Fast direct methods for Gaussian processes, IEEE Transactions on Pattern Analysis and Machine Intelligence 38, 252 (george; the quasi-periodic kernel for light curves)."
  - "Haywood, R. D. et al. (2014), Planets and stellar activity: hide and seek in the CoRoT-7 system, Monthly Notices of the Royal Astronomical Society 443, 2517 (quasi-periodic kernel for stellar activity)."
  - "Checked against numpy dense linear algebra and scipy.optimize (L-BFGS-B) on the same objective, finite-difference gradients and positive definiteness; see tests/research2/gaussian-process.mjs. Example data are made up with a seeded random generator."
flow:
  - { icon: table, label: "Data" }
  - { icon: curve, label: "Kernel" }
  - { icon: sliders, label: "Fit" }
  - { icon: chart, label: "Predict" }
---

## What it does

A Gaussian process (GP) fits a smooth curve through noisy data without choosing a formula. You pick a kernel, which says how strongly nearby points are tied together, and the GP returns a best curve and an honest error band that widens where there are no data. This tool does the everyday jobs people open GPy, george or celerite for in one dimension: paste x, y and an optional uncertainty σ, build a kernel from RBF, Matern 1/2, 3/2 and 5/2, rational quadratic, periodic, quasi-periodic, linear, white-noise and constant pieces joined by `+` and `*`, and let it find the hyperparameters that maximise the marginal likelihood. Everything runs in your browser; nothing is uploaded.

It is used for light curves of spotted stars, trends with seasons such as atmospheric CO2, smoothing and interpolation of measurements, and as a flexible noise model. After the fit you get the posterior mean with 1σ and 2σ bands, functions drawn from the prior and from the posterior, residuals and a Lomb-Scargle periodogram of the residuals to see what the kernel missed. To search for a period before choosing a kernel use the [[period-finder]], for classical fits the [[curve-fitter]], and for the full picture of a series the [[time-series-analyser]].

## How to use it

1. Pick an example (noisy sine, stellar activity, CO2-like trend plus seasons) or paste your own columns, or open a CSV file.
2. Type a kernel, or click the chips to add pieces. `qp + white` suits a spotted star; `rq + per*rbf` suits a trend with a slowly changing yearly cycle.
3. Leave "Find the best values" ticked, or untick it and type your own hyperparameters.
4. Read the plots. Compare kernels with the log marginal likelihood or the BIC (lower is better).

## What each setting does

- **Subtract**: the mean of y (usual) or nothing, if your signal is centred on zero.
- **Kernel**: the shape of the correlations; see the names above. A product (`per*rbf`) means "repeating, but the pattern may drift"; a sum means "either pattern is present".
- **Restarts**: extra random starting points for the optimiser, because the likelihood often has several peaks (especially for periods).
- **Predict beyond the data**: how far past the first and last point the curve and bands extend.
- **Sample functions drawn**: how many random curves to draw from the prior and the posterior.
- **Sample the hyperparameters with MCMC**: gives uncertainties on the hyperparameters and a corner plot (small data sets only).

## Method

The log marginal likelihood is ln L = −½ yᵀK⁻¹y − ½ ln|K| − (n/2) ln 2π, with K the kernel matrix plus the squared error bars on the diagonal. It is maximised over the logs of the hyperparameters with L-BFGS using the analytic gradient ½ tr[(ααᵀ − K⁻¹) ∂K/∂θ], with α = K⁻¹y. K is factored by a Cholesky decomposition; if it is not positive definite a tiny jitter (relative to the mean variance, from 1e-12 upwards) is added and reported. The prediction at new points x* is mean = k*ᵀK⁻¹y and variance = k(x*,x*) − k*ᵀK⁻¹k*. Leave-one-out predictions come from the diagonal of K⁻¹ without refitting.

## Worked example

Twelve points x = 0.3, 0.9, 1.7, 2.2, 3.1, 3.8, 4.6, 5.2, 6.0, 6.9, 7.7, 8.4 and y = 0.31, 0.82, 0.98, 0.77, 0.12, −0.55, −0.99, −0.91, −0.41, 0.52, 0.95, 0.80, all with σ = 0.1, and the kernel `m52`. Subtracting the mean, with variance 0.8 and length scale 1.5, numpy gives ln L = −4.527 and a prediction at x = 5 of −0.968 with standard deviation 0.090. Maximising the likelihood (scipy and this tool agree) gives variance 0.679, length scale 2.101 and ln L = −2.874.

## Limits

- One input dimension only, and a dense O(n³) solver: a few thousand points at most. The celerite approach, which is linear in n for special kernels, is not included.
- Gaussian noise with known or fitted variance; no non-Gaussian likelihoods (classification) and no sparse or inducing-point approximations.
- Hyperparameters are found by optimising or by a simple MCMC; there is no full marginalisation in the predictions.
- Spectral mixture and other custom kernels are not included.

## FAQs

**Why is my fitted period wrong?** The likelihood for a period has many local peaks. The tool starts from the strongest Lomb-Scargle period of your data and adds random restarts; raise the restarts or type the period you expect and untick the fit.

**What does the white-noise term do?** It adds independent extra variance to each point, a way to say that the error bars are too small.

**RBF or Matern?** RBF curves are infinitely smooth and can be overconfident for real data; Matern 3/2 or 5/2 are safer defaults when you do not know how smooth the signal is.

**Why does the band get wide at the edges?** With no data nearby, the GP falls back to its prior, which has the fitted variance.
