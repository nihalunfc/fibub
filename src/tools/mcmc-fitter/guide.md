---
name: MCMC fitter
num: 3328
shelf: science
code: T1305
section: statistics
title: "MCMC fitter: Bayesian curve fitting with an emcee-style sampler, corner plot and posterior bands"
summary: "Fit any formula to your data with Markov chain Monte Carlo: choose priors, add an extra scatter term, and get posterior medians with 16 and 84 percent limits, a corner plot, trace plots, autocorrelation times and a predictive band."
status: live
ads: false
order: 3328
icon: sliders
works: offline
updated: 2026-12-08
related: [curve-fitter, bootstrap-permutation, regression-workbench, distribution-explorer, bayesian-ab-test, uncertainty-calculator, nested-sampling, gaussian-process, bayesian-updating]
sources:
  - "Goodman, J. and Weare, J. (2010), Ensemble samplers with affine invariance, Communications in Applied Mathematics and Computational Science 5, 65-80 (the stretch move)."
  - "Foreman-Mackey, D., Hogg, D. W., Lang, D. and Goodman, J. (2013), emcee: The MCMC Hammer, Publications of the Astronomical Society of the Pacific 125, 306 (the way the walkers are split into two halves, the autocorrelation time, the example of a line with underestimated errors)."
  - "Sokal, A. (1997), Monte Carlo methods in statistical mechanics: foundations and new algorithms (the automatic window for the integrated autocorrelation time)."
  - "Checked against an analytic weighted least-squares fit (numpy) for a linear model, against the theoretical autocorrelation time of an AR(1) process, against the covariance of a known two-dimensional Gaussian and against scipy.stats log-densities; see tests/research2/mcmc-fitter.mjs. The example data are made up with a seeded random generator."
flow:
  - { icon: table, label: "Data" }
  - { icon: curve, label: "Model" }
  - { icon: sliders, label: "Priors" }
  - { icon: chart, label: "Corner" }
---

## What it does

Least squares gives one best answer for each parameter. A Bayesian fit gives the whole range of answers that your data allow: every parameter value, and every pair of values, with how plausible each is. This tool does that with Markov chain Monte Carlo (MCMC). It covers the everyday jobs people open emcee and corner for: paste x, y and an uncertainty for each y, type a model such as `m*x + b`, choose a prior for each parameter, and the sampler returns thousands of plausible parameter sets.

The sampler is the affine-invariant ensemble sampler of Goodman and Weare (2010), the "stretch move" used by emcee. A crowd of walkers explores the parameters together, each one hopping towards another walker. This works well even when two parameters are strongly correlated, which is where simple random-walk samplers struggle. It runs in a background thread, shows progress, and you can stop it at any time. Before sampling, a Nelder-Mead search finds the best-fit point so the walkers start near it.

You can also fit a distribution: switch to "A distribution to one column of values" and type a probability density. Fit a curve first with the [[curve-fitter]], then use this to see the full uncertainty; resample instead with the [[bootstrap-permutation|bootstrap]] if you do not want to assume a model for the errors, and compare your estimates with the [[distribution-explorer]].

## How to use it

1. Pick an example, or paste your own data: columns x, y and (optional) σ, the uncertainty of each y. You can also open a CSV file; it is read in your browser and never uploaded.
2. Type the model in x with named parameters. Every name other than x becomes a parameter, for example `A*exp(-x/tau) + c`.
3. In the table, choose a prior for each parameter and a starting value. Wide uniform priors that comfortably contain the answer are a good default.
4. Optionally add an extra scatter term if your uncertainties may be too small.
5. Press Run (it also runs when you change a setting). Read the table, the corner plot, the traces and the warnings.

## What each setting does

- **Prior, uniform**: every value between the limits is equally likely; outside it is impossible.
- **Prior, normal**: a bell curve around the mean you give, with the width you give. Use it when you already know the value roughly.
- **Prior, log-uniform**: equal weight per factor of ten. Use it for scale parameters such as an amplitude that could be 0.01 or 100. Limits must be above 0.
- **Extra scatter, fraction of the model**: the variance of each point becomes σ² + (f·model)². This is the setup of the emcee line-fitting tutorial; the tool fits ln f.
- **Extra scatter, constant**: variance σ² + s². With no σ column this is used automatically, so you always have a noise level.
- **Walkers**: how many guesses move together. At least twice the number of parameters, and even. 32 is a good start.
- **Steps**: how many moves each walker makes. **Burn-in**: steps dropped from the start, while the walkers still remember where they began. **Thin**: keep every n-th step to reduce file size.
- **Seed**: the same data, settings and seed always give the same chain.
- **Start with the best fit**: runs Nelder-Mead on the posterior first.

## The method

The posterior is proportional to prior times likelihood. With Gaussian errors the log likelihood is the sum over points of -0.5 [ (y - model)² / s² + ln(2π s²) ], where s² = σ² plus the optional scatter. For each walker the stretch move proposes new = other + z (walker - other), with z drawn from a density proportional to 1/√z between 1/2 and 2, and accepts with probability min(1, z^(n-1) × posterior ratio), where n is the number of parameters. The integrated autocorrelation time τ is estimated with Sokal's automatic window (c = 5) from the average over walkers of the autocorrelation function, as emcee does. Roughly one independent sample arrives every τ steps, so you want the chain to be at least 50 τ long.

## Worked example

Twelve points (x from 0.5 to 9.5, y from 3.3 down to -7.6, each with a σ between 0.2 and 0.5) and the model m*x + b with wide uniform priors have an exact answer, because the posterior of a linear model with Gaussian errors is itself Gaussian: m = -1.2172 ± 0.0282, b = 3.7384 ± 0.1549, correlation -0.851 (numpy weighted least squares). Running 32 walkers for 6000 steps in the tool's test gives posterior means within 0.004 of the slope and 0.02 of the intercept, and standard deviations within 5 percent of those values. The correlation shows as a slanted ellipse in the corner plot.

## Exoplanet radial velocities and correlated errors

Choose the example "Exoplanet radial velocities" to fit a Keplerian orbit. The formula is `g + K*(cos(kepf(2*pi*(x-tp)/P, e) + w) + e*cos(w))`: g is the systemic velocity, K the semi-amplitude, tp the time of periastron, P the period, e the eccentricity and w the argument of periastron in radians. The function `kepf(M, e)` solves Kepler's equation for the mean anomaly M and returns the true anomaly; `kepE(M, e)` returns the eccentric anomaly. Both work in any formula on this tool and on the other formula tools. A stellar jitter term is the "constant scatter" option: ln s is the natural log of the extra noise in the same unit as your velocities, added in quadrature to each error bar. The example has P = 4.23 days, K = 56 m/s, e = 0.2 and is recovered to within the quoted limits. The Kepler solver agrees with scipy's root finder to 1e-12 even at e = 0.99.

If your errors are correlated (red noise, supernova or H(z) covariance, detector systematics), open "Correlated errors" and paste the n by n covariance matrix of y, one row per point in the same order as the data. The σ column is then ignored and the likelihood is the multivariate Gaussian, checked against scipy.stats.multivariate_normal. A matrix that is not symmetric, not positive definite or the wrong size gets a plain message. Extra scatter, if switched on, is added to the diagonal. Up to 500 points.

## Limits

emcee also offers other moves, parallel tempering, blobs, backends that save to disk, and any Python likelihood; this tool offers one sampler with a Gaussian likelihood (or a density you type), and formulas rather than code. It does not compute evidence for model comparison. The model must be a formula in x; to fit differential equations or tables of values, use Python. Results from a short chain, or with a prior that cuts off the posterior, can mislead: read the warnings.

## FAQs

**How many steps do I need?** At least about 50 times the autocorrelation time shown in the results, after the burn-in. The tool warns you when the chain is shorter.

**What is a good acceptance fraction?** For this sampler, roughly 0.2 to 0.5. Very low values mean the posterior is awkward or the start is poor.

**Why does the corner plot look cut off?** A uniform prior limit lying inside the posterior chops it. Widen the prior if that is not what you intend.

**Is anything sent to a server?** No. The sampler runs in a background thread in your browser, and works offline once the page has loaded.

**Why are my errors "underestimated"?** If the scatter of your data about the model is bigger than the σ you typed, the fit with no extra scatter is overconfident. The extra scatter term lets the data tell you how much noise is missing.
