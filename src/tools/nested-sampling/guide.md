---
name: Nested sampling
num: 3604
shelf: science
code: T1380
section: statistics
title: "Nested sampling: Bayesian evidence, Bayes factors and posteriors online"
summary: "Compute the Bayesian evidence ln Z of a model with nested sampling, compare two models with a Bayes factor and Jeffreys scale, and get the posterior, corner plot and run plot. Runs in your browser."
status: live
ads: false
order: 3604
icon: sliders
works: offline
updated: 2026-12-07
related: [mcmc-fitter, curve-fitter, bayesian-ab-test, fisher-forecast, regression-workbench]
sources:
  - "Skilling, J. (2006), Nested sampling for general Bayesian computation, Bayesian Analysis 1, 833-859."
  - "Feroz, F., Hobson, M. P. and Bridges, M. (2009), MultiNest: an efficient and robust Bayesian inference tool for cosmology and particle physics, Monthly Notices of the Royal Astronomical Society 398, 1601 (several bounding ellipsoids, the eggbox test)."
  - "Speagle, J. S. (2020), dynesty: a dynamic nested sampling package, Monthly Notices of the Royal Astronomical Society 493, 3132 (trapezoid weights, enlargement, slice sampling, the error estimate)."
  - "Neal, R. M. (2003), Slice sampling, Annals of Statistics 31, 705-767. Trotta, R. (2008), Bayes in the sky, Contemporary Physics 49, 71 (the Jeffreys scale in ln B)."
  - "Checked against closed-form evidences (Gaussian likelihood with a uniform prior, linear model with known errors), grid integration of the eggbox in numpy and the MCMC fitter; see tests/research2/nested-sampling.mjs." }
flow:
  - { icon: table, label: "Data" }
  - { icon: curve, label: "Models" }
  - { icon: sliders, label: "Priors" }
  - { icon: chart, label: "Evidence" }
---

## What it does

A fit tells you which parameters work best. Nested sampling answers a different question: how well does the whole model explain the data, once you average over everything the parameters could have been? That number is the Bayesian evidence Z. It is what you need to compare two models, and it also gives the posterior as a by-product. This tool does the everyday jobs people open MultiNest or dynesty for: type a formula, paste x, y and σ, choose a prior for each parameter, and get ln Z with its error, the information H, posterior samples, a corner plot and a Bayes factor against a second model.

The sampler keeps a swarm of live points, all above a rising likelihood threshold. Each round the worst point is dropped and replaced by a fresh random point above the threshold, and the prior volume shrinks by a known factor. Adding up likelihood times volume gives Z. It copes with several separate peaks, which ordinary MCMC does not do well. Everything runs in your browser and nothing is uploaded. For a posterior only, the [[mcmc-fitter]] is faster; for a plain best fit use the [[curve-fitter]], and for forecasting before you have data see the [[fisher-forecast]].

## How to use it

1. Pick an example, or paste your own columns (x, y and optionally σ), or open a CSV file. Choose "A distribution" to fit one column of values to a density.
2. Type Model A as a formula in x. Every other name becomes a parameter with a row in the prior table. Set each prior.
3. To compare, tick "Compare with a second model" and type Model B.
4. Press Run (it also reruns when you change a setting). Read ln Z, the Bayes factor and the plots. Download the samples as CSV, or a PNG, PDF or Word report.

## What each setting does

- **Live points**: the size of the swarm. The error on ln Z falls like one over its square root. 400 is a good start; use 1,000 or more for multimodal problems.
- **New points drawn by**: one ellipsoid around the swarm (fast, fine for one peak); several ellipsoids (finds separate modes, the default); slice sampling (no shape assumption, slower per point, good in many dimensions).
- **Stop at ln Z change**: the run ends when the best remaining likelihood could add less than this to ln Z. 0.05 is a good default.
- **Slice steps**: moves per new point for slice sampling; empty means 3 per parameter plus 2.
- **Seed**: the same data, settings and seed give the same run.
- **Priors**: uniform, normal or log-uniform. Unlike in a fit, the priors change the answer: a wider range costs evidence.

## Method

Z is the integral of L(θ) π(θ) dθ. With X the fraction of the prior volume above a likelihood level, Z = ∫ L dX. After i rounds with N live points X is about exp(−i/N); the points are weighted by L times the volume of their shell (trapezoid rule as dynesty). The error on ln Z is sqrt(H/N), where H = ∫ P ln(P/π) is the information gained. Priors are transforms of the unit cube, so the search always happens in a unit box. The posterior weights are L times shell volume divided by Z; equal-weight samples are drawn from them by systematic resampling.

## Worked example

Twelve points: x = 0.5, 1.2, 2.0, 2.9, 3.7, 4.4, 5.3, 6.1, 7.0, 7.8, 8.6, 9.5; y = 3.3, 2.4, 1.1, 0.2, −1.0, −1.9, −2.8, −3.9, −4.6, −5.9, −6.7, −7.6; σ = 0.3, 0.2, 0.4, 0.25, 0.3, 0.5, 0.2, 0.35, 0.3, 0.4, 0.25, 0.3. Model A is m*x + b with m in [−10, 10] and b in [−20, 20]; model B is a*x^2 + m*x + b with a in [−2, 2]. For a Gaussian likelihood well inside a uniform prior the evidence has a closed form, and numpy gives ln Z(A) = −9.33 and ln Z(B) = −13.31. The tool returns values within about two error bars of these (the error bars are 0.1 to 0.15), so ln B is about +4.0 (Bayes factor near 50). On the Jeffreys scale that is moderate evidence for the line: the curve fits as well, but pays for a parameter the data do not need.

## Limits

- It is a static run with a fixed number of live points, not dynamic nested sampling (no adaptive allocation of points to the posterior), and there is no importance reweighting of results.
- Bounds are ellipsoids or slices; extremely curved or very high-dimensional (more than about 15 parameters) problems get slow.
- The likelihood is Gaussian (or a density you type). Custom likelihood code, derived parameters and parallel sampling, which MultiNest and dynesty offer, are not included.
- The error on ln Z is the usual sqrt(H/N) estimate; repeat with another seed to see the scatter.

## FAQs

**Why does my Bayes factor change when I widen a prior?** The evidence averages the likelihood over the prior. A wider prior spreads the same likelihood peak over more space, so Z drops. That is the Occam penalty, and it is why priors must be chosen with care.

**What is a good Bayes factor?** On the scale used by Jeffreys and Trotta: |ln B| under 1 is inconclusive, 1 to 2.5 weak, 2.5 to 5 moderate, over 5 strong.

**How many live points do I need?** Enough that the error on ln Z is well below 1 for a Bayes factor, and enough that all modes are found. Rerun with double the number; if ln Z does not change within its error, you are fine.

**Is it the same as MCMC?** It samples the same posterior, but also gives the evidence and handles multiple peaks. The eggbox example shows 18 equal peaks all found.
