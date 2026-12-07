---
name: Invariant mass
num: 3343
shelf: science
code: T1320
section: nuclear-and-particle-physics
title: "Invariant mass histogram and peak fit: dimuon masses, cuts, Crystal Ball and Voigt fits online"
summary: "Open a CSV of collision events, work out invariant masses, apply cuts and fit the peak with a binned Poisson likelihood: Gaussian, Breit-Wigner, Voigt or Crystal Ball on a smooth background."
status: live
ads: false
order: 3343
icon: chart
works: offline
updated: 2026-12-07
related: [relativistic-kinematics, spectrum-peak-fitter, counting-statistics, feynman-diagram, decay-chain, curve-fitter, upper-limits]
sources:
  - "Binned Poisson maximum likelihood and the likelihood chi-squared: Baker, S. and Cousins, R. D. (1984), Nucl. Instrum. Methods 221, 437. Significance from the likelihood ratio: Cowan, G., Cranmer, K., Gross, E. and Vitells, O. (2011), Eur. Phys. J. C 71, 1554 (asymptotic formulae). Crystal Ball line shape: Oreglia, M. (1980), SLAC-R-236, Appendix D; double-sided form as used in CMS and LHCb analyses. Voigt profile through the Faddeeva function: Weideman, J. A. C. (1994), SIAM J. Numer. Anal. 31, 1497. Masses: PDG values."
  - "Checked against numpy (four-vector masses), scipy.stats.crystalball, scipy.special.voigt_profile, scipy.stats.poisson and a scipy.optimize minimisation with a finite-difference Hessian, in tests/research2/invariant-mass.mjs."
flow:
  - { icon: chart, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: check, label: "Check" }
---

## What it does

This tool does the everyday jobs people open ROOT for when they first meet collision data: read a table of events, work out the **invariant mass** of a pair of particles, cut away events you do not want, draw the mass histogram and **fit a peak on a background**. The invariant mass of particles with four-momenta (E, px, py, pz) is m² = (ΣE)² − (Σpx)² − (Σpy)² − (Σpz)². A particle that decays into two muons shows up as a bump at its mass in the histogram of the muon-pair mass. Open a CSV (the CMS and ATLAS open-data CSV files have columns such as E1, px1, py1, pz1, pt1, eta1, phi1, Q1 and M), check which column is which, and the page does the rest. Nothing is uploaded and the tool never downloads anything: get real files yourself from opendata.cern.ch.

With no file the page shows a seeded set of made-up dimuon events with J/psi, psi(2S), Upsilon(1S, 2S, 3S) and Z peaks at their PDG masses over a falling continuum, so you can try every control. Before fitting a real peak, work out the particle kinematics with the [[relativistic-kinematics]] calculator, then compare with [[spectrum-peak-fitter]] and [[counting-statistics]] for the same ideas on detector spectra.

## How to use it

1. Open your events file (or paste it) or keep the example. If your headers are not recognised, open "Which column is which" and set each column's role and particle number.
2. Tick the particles to add up (two for a pair, four for a four-lepton decay). A file that only has an M column is used as it is.
3. Set cuts: minimum pt, maximum |eta|, charge requirement, isolation, and one extra cut on any column. The table shows the events left after each cut.
4. Choose the histogram range and bins, then the signal shape, number of peaks and background. Set the fit range around the peak.
5. Read the mass, yield, resolution and significance; check the pulls; copy the result or download the histogram, plot and report.

## What each setting does

- **Gaussian**: a detector-resolution peak. **Breit-Wigner**: a natural line shape with full width Gamma (use it when the resolution is much smaller than the width). **Voigt**: the two combined (the Z boson). **Crystal Ball**: a Gaussian with a power-law tail on the low side, for energy lost to radiation. **Double-sided Crystal Ball**: tails on both sides.
- **Widths grow with mass**: for several peaks, the resolution of each is the first one's scaled by its mass. Useful for the Upsilon family.
- **Background**: an exponential or a polynomial (Chebyshev form) over the fit range.
- **Fix**: hold a parameter constant, for example the Crystal Ball power n or the Z natural width.
- **Log scale**: y, x, or log-spaced bins for an overview of the whole spectrum (fits need equal-width bins).

## The method

The fit maximises the **binned Poisson likelihood**: each bin's expected count is the integral of the model over the bin (analytic for Gaussian, Breit-Wigner and Crystal Ball shapes), and the quantity minimised is the sum of (mu - n ln mu). Errors come from the **Hesse** matrix, the inverse of the second derivatives of the likelihood at the minimum. The goodness of fit is the Baker-Cousins likelihood chi-squared 2 sum[mu - n + n ln(n/mu)] over the number of bins minus free parameters; the Pearson chi-squared is shown too. The **local significance** refits with that peak's yield set to zero: Z = sqrt(2 (ln L_fit - ln L_background-only)). It does not include the look-elsewhere effect. The resolution is reported as the effective sigma (half the 16% to 84% interval) and the FWHM of the fitted shape.

## Worked example

The J/psi preset (opposite-sign pairs, histogram 2.6 to 3.6 GeV in 100 bins, Crystal Ball with n fixed at 3 on an exponential background, fit 2.8 to 3.4 GeV) gives mass 3.0960 ± 0.0003 GeV, yield 15890 ± 170, effective resolution 0.034 GeV, likelihood chi-squared 47.2 for 54 degrees of freedom and a significance far beyond 100 sigma. The events were generated with a J/psi mass of 3.0969 GeV and 16000 events, so the fit agrees within the errors. For a real Z peak the Voigt preset holds Gamma at the PDG 2.4952 GeV; the fitted mass comes out a little low because the radiative tail is not in a symmetric shape; a shape with a radiative tail (Crystal Ball) is the usual fix.

## Limits

ROOT and RooFit do much more: unbinned fits, simultaneous fits, Minos asymmetric errors, systematic-uncertainty models, sPlot and files in the ROOT format. This tool reads CSV, TSV and Excel files, fits one range at a time, and uses Hesse (symmetric) errors. The example events are made up and are not real data.

## FAQs

**Where do I get real events?** The CERN Open Data portal (opendata.cern.ch) has CSV files such as the CMS dimuon sample; download one in your browser and open it here.

**Why does the fit stop with a warning?** Usually the starting values are far off. Edit the Start column (mass and sigma matter most), or fix the tail power n, and press "Fit again".

**Why is the significance not the same as yield over its error?** The likelihood ratio is more reliable for small peaks; the two agree for large ones.

**My units are MeV.** Type MeV in the unit label; set your ranges in the same unit.
