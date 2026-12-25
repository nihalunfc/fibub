---
name: Bayesian updating
num: 4253
shelf: science
code: T1953
section: statistics
title: "Bayesian updating: watch a prior become a posterior, one data point at a time (free)"
summary: "Start with a prior belief, add data one flip, measurement or count at a time and watch prior times likelihood become the posterior. Covers a coin with a Beta prior, a normal mean, a Poisson rate, two people with different priors, credible against confidence intervals and a disease test."
seoTitle: "Bayesian updating visualiser: prior, likelihood, posterior"
status: live
ads: false
order: 4253
icon: sliders
works: offline
updated: 2026-12-08
related: [bayesian-ab-test, mcmc-fitter, distribution-explorer, central-limit, probability-paradoxes, monte-carlo-integration]
sources:
  - "Conjugate updates (Beta with binomial, Normal with known variance, Gamma with Poisson): A. Gelman, J. Carlin, H. Stern, D. Dunson, A. Vehtari and D. Rubin, Bayesian Data Analysis, 3rd edition (2013), chapters 2 and 3."
  - "Jeffreys prior Beta(1/2, 1/2): H. Jeffreys, Theory of Probability (1939). Rule of succession: P.-S. Laplace (1774). Cromwell's rule: D. V. Lindley, Making Decisions (1985)."
  - "Exact confidence intervals: C. J. Clopper and E. S. Pearson, Biometrika 26 (1934) for the coin; F. Garwood, Biometrika 28 (1936) for Poisson counts. Checked: 7 heads in 10 gives 0.3475 to 0.9333."
  - "Disease-test numbers use Bayes' rule with the sensitivity and specificity set on the page; they are teaching examples, not medical advice. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set prior" }
  - { icon: pointer, label: "Add data" }
  - { icon: curve, label: "See update" }
  - { icon: check, label: "Compare" }
---

## What it does

Bayesian updating is a way of changing your mind in proportion to the evidence. You begin with a **prior**: what you believed before seeing data. Each observation has a **likelihood**: how well each possible value of the unknown explains what you saw. Multiply the two, rescale so the area is 1, and you have the **posterior**: your belief now. This tool draws the three curves and lets you feed in data one point at a time, so you can see the posterior sharpen and slide towards the truth.

Three unknowns are built in: the **chance a coin lands heads** (Beta prior), the **average of a measurement** with known spread (normal prior) and the **rate of events** such as calls per hour (Gamma prior). A fourth tab runs the classic **disease test**. Everything uses exact closed-form updates, not simulation, so the numbers are exact. For comparing two versions of a web page see [[bayesian-ab-test]], for models with no closed form see [[mcmc-fitter]], and for the curves themselves see [[distribution-explorer]].

## How to use it

1. Choose what you are estimating, or load an example.
2. Set the prior with the menu or the sliders. Tick **Add a second person** to give someone else a different prior.
3. Press Heads and Tails (or type a measurement or count) to add data one at a time. **+1 random**, **+10 random** and **Play** draw data from a hidden truth you set with the slider, so you can watch the posterior home in on it. Undo removes the last point.
4. Tap or move over the chart to read the three curves at that spot. The table gives the posterior, its mean, a 95% credible interval, the classical 95% confidence interval for the same data, and what to expect next.

## What each setting does

- **Prior preset**: flat Beta(1, 1), Jeffreys Beta(1/2, 1/2), a strong and wrong belief, or an improper prior.
- **a and b** (coin): imagined heads and tails before the data. A prior of Beta(40, 10) is like having already seen 40 heads and 10 tails.
- **Rule out heads chances above**: sets the prior to exactly zero above a cut-off (for the broken case below).
- **σ** (normal): the known spread of each measurement.
- **Hidden truth**: the value used by the random buttons.

## Worked example

Flat prior, then 7 heads and 3 tails. The posterior is **Beta(8, 4)**, mean 2/3. The 95% credible interval is 0.3903 to 0.8907. The classical exact (Clopper-Pearson) confidence interval is 0.3475 to 0.9333: wider, and answering a different question. A credible interval says the chance lies in that range with probability 95%, given the prior and the data. A confidence interval says the method catches the truth in 95% of repeated experiments. The predicted chance of heads on the next flip is 2/3.

For the normal example (prior N(0, 2²), σ = 2, four measurements 3, 2.5, 4, 2.5) the posterior mean is 2.4, a little below the sample mean 3 because the prior pulls towards 0. For counts 2, 3, 4 with prior Gamma(2, 1) the posterior is Gamma(11, 4) with mean 2.75. In the disease test, a 1% prevalence and a 90% sensitive, 90% specific test give only **8.3%** after a positive result and **45%** after two.

## What it cannot do

Only these three models plus the disease test; there are no hierarchical models and no free-form priors (use [[mcmc-fitter]] for those). The random data are only for demonstration.

## Broken cases to try

- **A prior of exactly 0** (Cromwell's rule): rule out heads chances above 0.5, then add 19 heads in 20 flips. The posterior jams against 0.5 and keeps zero mass above it. A prevalence of exactly 0 never rises, however many positive tests you add. Use 0.001, never 0.
- **An improper prior with no data**: Beta(0, 0) has infinite area, so no posterior exists until you have seen both a head and a tail. The flat normal prior is the same.

## FAQs

**Does the prior matter?** With little data, a lot. With hundreds of points, two people with different priors end up almost agreeing: try the two-people example and press +10 random several times.

**Why is the likelihood grey and rescaled?** It is not a probability distribution of the unknown, so it is drawn with area 1 only to make it comparable. With a flat prior it is exactly the posterior.

**Is this medical advice?** No. The test numbers are an illustration of Bayes' rule.

**Is anything stored or sent?** No. It all runs in your browser.
