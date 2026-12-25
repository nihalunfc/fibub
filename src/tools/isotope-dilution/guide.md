---
name: Isotope dilution
num: 4192
shelf: science
code: T1892
section: analytical-chemistry
title: "Isotope dilution calculator: IDMS concentration and uncertainty budget"
summary: "Single and double isotope dilution mass spectrometry: concentration from blend ratios, a full GUM uncertainty budget with a bar chart, the best spike amount and an internal-standard calibration."
status: live
ads: false
order: 4192
icon: sliders
works: offline
updated: 2026-12-08
related: [uncertainty-calculator, calibration-curve, isotope-pattern-calculator, isotope-delta-converter]
sources:
  - "Isotope dilution equations as in the IUPAC and metrology literature: Heumann KG (1988) Isotope dilution mass spectrometry, in Inorganic Mass Spectrometry (Adams, Adams, Vandecasteele eds), Wiley; Henrion A (1994) Reduction of systematic errors in quantitative analysis by isotope dilution mass spectrometry (IDMS): an iterative method. Fresenius Journal of Analytical Chemistry 350:657 (double IDMS)."
  - "Uncertainty: JCGM 100:2008, Guide to the expression of uncertainty in measurement (law of propagation, uncorrelated inputs). Sensitivities were checked against sympy derivatives, the calibration and its inverse-prediction uncertainty against scipy.stats.linregress and an independent numpy formula. Drawings are fibub's own."
flow:
  - { icon: flask, label: "Isotopes" }
  - { icon: sliders, label: "Amounts" }
  - { icon: calculator, label: "Result" }
  - { icon: curve, label: "Budget" }
---

## What it does

Isotope dilution mass spectrometry (IDMS) measures how much of an element or compound is in a sample by adding a known amount of a spike, a version of the same element enriched in one isotope, and measuring the isotope ratio of the blend. Because the result depends on a ratio and on weighed masses, not on how much signal reaches the detector, it is one of the most accurate methods in analytical chemistry, and the one national metrology institutes use for reference values. This tool does the everyday calculation that labs usually keep in a vendor or home-made spreadsheet: single IDMS, double IDMS, a full uncertainty budget, the best spike amount, mass-bias correction, and a labelled internal-standard calibration for organic analysis.

For a two-isotope element you enter the isotopic composition of the sample and the spike (as abundances or as ratios), the masses, the spike concentration and the measured blend ratio, each with a standard uncertainty. The page gives the concentration, its combined and expanded uncertainty, a table of what each input contributes and a bar chart of the variance shares. Everything runs in your browser; nothing is uploaded. To turn measured intensities into ratios first, see [[isotope-pattern-calculator]]; for a general propagation-of-error calculator use [[uncertainty-calculator]], and for ordinary external calibration use [[calibration-curve]].

![Bar chart of the share of the variance each input adds for the made-up single IDMS example: the spike concentration dominates](/guides/isotope-dilution/budget.png)

*The made-up single IDMS example: the spike concentration supplies about 92 % of the variance.*

**Privacy:** your numbers stay in the browser. Nothing is uploaded or stored.

## How to use it

1. Choose the method. Use single IDMS when the spike concentration is certified, double IDMS when you calibrate the spike against a standard of known concentration in the same session, or the internal-standard mode for a labelled organic compound.
2. Enter the isotopic compositions of the sample and spike as abundances in percent, or as a/b ratios for an element with two isotopes. Isotope a is the reference isotope and b the one the spike is enriched in.
3. Enter masses, the spike (or standard) concentration and the measured blend ratio. Give each a standard uncertainty. If your ratios still need mass-bias correction, enter K, or calculate it from a certified and a measured ratio of a reference solution and press "Use as K".
4. Read the result and the budget. The largest bar is where to spend effort: a better balance, a better calibrated spike or more replicate ratio measurements.
5. Open "Best spike amount" to see whether your blend is well chosen and how much spike would give the optimum blend for this sample.
6. Save the budget as CSV, the bars as PNG or SVG, or the whole result as an image, PDF or Word file.

## What each setting does

- **Abundances or ratios**: abundances are atom fractions in percent (the other isotopes are simply not counted); ratios assume a two-isotope element so a/b of 9 means 90 % and 10 %.
- **Mass-bias factor K**: the measured blend ratio is multiplied by K. K = certified / measured ratio of a reference solution.
- **Atomic weight** (optional): turns the amount concentration (for example umol/g) into a mass concentration (ug/g).
- **Standard uncertainty**: one standard deviation of the input. Inputs are treated as independent, so correlated inputs (for example abundances that must add to 100 %) are slightly over- or under-counted; the budget shows which inputs matter at all.

## The method

With A and B the abundances of isotopes a and b, and R the blend ratio a/b, the amount of sample atoms relative to spike atoms is n(x)/n(y) = (A(y) - R B(y)) / (R B(x) - A(x)). Single IDMS multiplies this by the spike concentration and the mass ratio m(y)/m(x). Double IDMS measures a second blend of the same spike with a standard z, and the result is c(x) = c(z) (m(z)/m(x)) (m(y1)/m(y2)) f1/f2, in which f1 and f2 are the amount ratios of the two blends, so the spike concentration cancels. The uncertainty follows the GUM: the combined variance is the sum of (sensitivity times uncertainty) squared, with sensitivities by numerical differentiation of the whole equation. The error magnification factor |R (B(x) A(y) - A(x) B(y)) / ((A(y) - R B(y))(R B(x) - A(x)))| tells how much a relative ratio error is amplified; it is smallest at R = sqrt(R(x) R(y)).

For the internal-standard mode the response ratio is fitted against the amount ratio c(analyte)/c(standard), then the unknown is read back with the inverse-prediction standard uncertainty (s/b) sqrt(1/m + 1/n + (y0 - mean y)^2 / (b^2 Sxx)) combined with the uncertainty of the standard you added.

## Worked example

Sample 90 % a and 10 % b, spike 2 % a and 98 % b with concentration 5 umol/g, 0.5 g of spike added to 1 g of sample, measured blend ratio 1.05 and K = 1.002. The corrected blend ratio is 1.0521, so c(x) = 5 x 0.5 / 1 x (0.02 - 1.0521 x 0.98) / (1.0521 x 0.10 - 0.90) = 3.1803 umol/g. With the standard uncertainties shown in the example, the combined uncertainty is 0.0335 umol/g (1.05 %), expanded 0.067 umol/g with k = 2, and the spike concentration dominates. The best blend ratio is sqrt(9 x 0.0204) = 0.43. All of these were checked against sympy and an independent python implementation.

## Limits

Only two-isotope systems are handled through the ratio form; for elements with more isotopes enter abundances of the two isotopes you measure (the others are implicitly in the abundances). Correlations between inputs are not modelled, there is no blank correction, no iterative double-IDMS solver and no isotope-pattern deconvolution for molecules. The page does not know isotope abundances or atomic weights: take them from your certificates.

## FAQs

**Why does my blend ratio get refused?** A blend of the sample and spike must have a ratio between the two. If it does not, either the ratio is inverted (a/b vs b/a), K is wrong or the spike and sample have been mixed up.

**Which isotope should be a?** Any, as long as you use it the same way everywhere.

**What does the factor k = 2 mean?** About 95 % coverage for a normal distribution; it is the usual way to report an expanded uncertainty.
