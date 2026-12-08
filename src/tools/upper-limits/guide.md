---
name: Upper limits
num: 3425
shelf: science
code: T1359
section: nuclear-and-particle-physics
title: "Upper limits: Feldman-Cousins, CLs, Bayesian and profile-likelihood limits for a counting experiment"
summary: "Turn n observed events and an expected background (with its uncertainty) into upper limits and intervals by the classical, Feldman-Cousins, CLs, Bayesian and profile-likelihood methods, with the confidence belt, expected limit bands, discovery significance and a Brazil-band scan."
status: live
ads: true
order: 3425
icon: sliders
works: offline
updated: 2026-12-08
related: [counting-statistics, invariant-mass, spectrum-peak-fitter, mcmc-fitter, bayesian-ab-test, curve-fitter, dark-matter-detection]
sources:
  - "Feldman, G. J. and Cousins, R. D. (1998), Unified approach to the classical statistical analysis of small signals, Physical Review D 57, 3873 (the ranking and the n = 0 limit of 2.44 at 90 %)."
  - "Read, A. L. (2002), Presentation of search results: the CLs technique, Journal of Physics G 28, 2693; Junk, T. (1999), Confidence level computation for combining searches with small statistics, Nuclear Instruments and Methods A 434, 435."
  - "Cowan, G., Cranmer, K., Gross, E. and Vitells, O. (2011), Asymptotic formulae for likelihood-based tests of new physics, European Physical Journal C 71, 1554 (the q-tilde statistic, Asimov data and the expected-limit bands)."
  - "Rolke, W. A., Lopez, A. M. and Conrad, J. (2005), Limits and confidence intervals in the presence of nuisance parameters, Nuclear Instruments and Methods A 551, 493. Li, T.-P. and Ma, Y.-Q. (1983), Analysis methods for results in gamma-ray astronomy, Astrophysical Journal 272, 317. Cousins, R. D. and Highland, V. L. (1992), Incorporating systematic uncertainties into an upper limit, Nuclear Instruments and Methods A 320, 331."
  - "Checked against an independent Feldman-Cousins scan written with scipy.stats.poisson (step 0.001), scipy.optimize and scipy.integrate for the classical, CLs, Bayesian and profile-likelihood limits, scipy.stats.norm for Z, and toy experiments for the Asimov formula; see tests/research2/upper-limits.mjs. Example data are made up."
flow:
  - { icon: sliders, label: "Counts" }
  - { icon: curve, label: "Method" }
  - { icon: check, label: "Limit" }
---

## What it does

You ran an experiment, counted n events where b background events were expected, and you want to say how large a new signal could still be. This tool gives that answer by the methods particle and astroparticle physicists use: classical Neyman limits, the Feldman-Cousins unified interval, CLs (the LEP and LHC convention), Bayesian credible limits with a flat or Jeffreys prior, and the profile-likelihood limits of Rolke, López and Conrad. It covers the everyday counting-experiment jobs people open RooStats or a limit-setting script for; it is not affiliated with them. Type n, the background and its uncertainty (Gaussian, log-normal, or gamma when the background came from a control count), the signal efficiency and the luminosity, and every method's limit appears side by side.

You also get the confidence belt, the expected limit if there were no signal with its green one-sigma and yellow two-sigma bands, the discovery significance (observed, Asimov and Li-Ma, with a look-elsewhere correction), and a scan: paste background and efficiency for each mass point and get a Brazil-band plot. To count events in a peak first, use the [[counting-statistics]] tool, [[spectrum-peak-fitter]] or [[invariant-mass]].

## How to use it

1. Pick an example or type n, b and the uncertainty on b. Leave the uncertainty at 0 if b is known exactly.
2. Choose the confidence level (95 % for CLs limits, 90 % for classic tables) and the method for the headline number. The table shows all methods at once.
3. Read the table: lower and upper ends, the limit divided by efficiency and luminosity (a cross-section or rate), and a one-line meaning.
4. Look at the expected limit band: it tells you whether your result is a typical one.
5. For many mass points, paste a table into the scan box and press Run scan. Open a CSV file if you have one; it is read in your browser and never uploaded.

## What each setting does

- **Uncertainty shape**: Gaussian is cut at zero; log-normal keeps b positive; gamma means b = m / tau from a control count m, and is the exact on/off model.
- **CLs (counting)**: CLs = P(N <= n | s + b) / P(N <= n | b), averaging over b. **Asymptotic** and **toys** use the profile likelihood ratio q-tilde instead.
- **Classical**: the s where seeing n or fewer events has probability 1 - CL. Can be empty (0) when n is below b, which is why the others exist.
- **Feldman-Cousins**: gives an upper limit when little is seen and a two-sided interval when there is a signal, never empty. Averages over b (Cousins-Highland).
- **Bayesian**: posterior for s with a flat prior, or the Jeffreys prior 1/sqrt(s + b).
- **Profile likelihood**: re-fits b at each s; 2 (lnL max - lnL profile) = z squared.
- **Independent places**: how many mass bins you searched, for the global significance.

**One side or two?** Every row in the results table says which kind of answer it is. Most methods return a one-sided **upper limit** (the signal is below this; the lower end is 0). Feldman-Cousins is the one that switches: with n = 3 and b = 3 known (90 %) it gives the one-sided limit [0, 4.42], while with n = 6 it gives the two-sided interval [0.15, 8.47] and with n = 7 [0.90, 9.52] (an independent scipy scan with step 0.001 gives 0.152 to 8.469 and 0.895 to 9.530). Do not read the first as an interval that "includes zero because the signal might be absent": it is a limit. In code, `limitWithKind(method, n, nu, CL)` returns `lo`, `hi`, `sided` and a plain-words `label` for every method.

## The method

For a counting experiment N is Poisson with mean s + b. With an uncertain b the classical, Feldman-Cousins, CLs counting and Bayesian methods smear the Poisson mean over the background distribution. Feldman-Cousins ranks each n at a given s by R = P(n | s + b) / P(n | s_best + b), s_best = max(0, n - b), and fills the belt in that order until it holds CL. CLs compares tail probabilities. The profile methods use q-tilde = -2 ln of the likelihood ratio at s against the best fit with s >= 0; the asymptotic formulas give CLs = (1 - Phi(sqrt q)) / Phi(sqrt q_A - sqrt q) and expected limits at sigma (Phi^-1(1 - alpha Phi(N)) + N). The Asimov significance is Z = sqrt(2((s+b) ln(1 + s/b) - s)).

## Worked example

Nothing seen, no background, 90 %: classical 2.30, Bayesian flat 2.30, Feldman-Cousins 2.44. At 95 % the CLs limit is 3.00 (that is -ln 0.05). With n = 7 and b = 3.2 (known) at 95 %: classical 9.95, CLs and Bayesian 9.98, profile likelihood 9.10, Feldman-Cousins interval 0.09 to 10.60 (a two-sided 95 % interval, so its upper end is a 97.5 % limit). Twelve events over b = 3.2 give p = 1.3e-4 (Z = 3.65). For s = 20, b = 10 the Asimov Z is 5.09. Every figure matches an independent scipy calculation.

## From events to a branching ratio or cross-section

The box "Limit on a branching ratio or cross-section" multiplies the limit in events by what one event is worth. Give a single-event sensitivity (the branching ratio that yields one expected event), or the number of parent decays N with the efficiency above (SES = 1/(N × efficiency)), or choose cross-section to use the efficiency and luminosity above (one event is σ = 1/(efficiency × luminosity)). The systematic on that normalisation is folded in as the factor (1 + systematic), the shortcut many kaon and B-physics papers use. Example: no events seen, background 0.252, Feldman-Cousins limit 2.18 events, SES 9.33e-10 and a 9 % systematic give B < 2.2e-9. The median expected limit and its 1σ band are converted the same way.

## Limits

RooStats and pyhf handle many channels, shape fits, systematic nuisance sets and correlated uncertainties; this tool handles one counting channel (or independent scan points) with one background uncertainty. Signal efficiency is a fixed number here (no uncertainty on it). Toy experiments use the nuisance-fixed (profile) construction and the expected band for the toy method is the asymptotic one. Feldman-Cousins is limited to 400 events and gets slow beyond about 100 with an uncertain background.

## FAQs

**Why does CLs give a larger limit than the classical one?** CLs is deliberately conservative: it over-covers so that experiments with no sensitivity cannot exclude a signal by a downward fluctuation.

**Which should I quote?** Use the convention of your field: CLs at 95 % at the LHC, Feldman-Cousins at 90 % in neutrino and dark-matter papers, Bayesian where a prior is stated.

**What does an empty classical limit mean?** You saw fewer events than the expected background, and the method cannot say anything useful. Use CLs or Feldman-Cousins.

**Is anything uploaded?** No. All computation is in your browser and works offline once the page has loaded.
