---
name: Transit fitter
num: 3332
shelf: science
code: T1309
section: exoplanets
title: "Transit fitter: fit exoplanet transit light curves online (Mandel & Agol model)"
seoTitle: "Mandel-Agol transit fitter for exoplanet light curves"
summary: "Paste or open a TESS or Kepler light curve, search the period with box least squares, fit a limb-darkened transit model and get the planet size, impact parameter, stellar density, durations and each transit's time."
status: live
ads: false
order: 3332
icon: sliders
works: offline
updated: 2026-12-08
related: [transit-planner, period-finder, curve-fitter, radial-velocity-fitter, variable-star-log, transmission-spectra]
sources:
  - "Mandel, K. and Agol, E. (2002), Analytic light curves for planetary transit searches, ApJ 580, L171."
  - "Seager, S. and Mallén-Ornelas, G. (2003), A unique solution of planet and star parameters from an extrasolar planet transit light curve, ApJ 585, 1038."
  - "Kovács, G., Zucker, S. and Mazeh, T. (2002), A box-fitting algorithm in the search for periodic transits, A&A 391, 369."
  - "Kipping, D. (2013), Efficient, uninformative sampling of limb darkening coefficients for two-parameter laws, MNRAS 435, 2152."
  - "Goodman, J. and Weare, J. (2010), Ensemble samplers with affine invariance, CAMCoS 5, 65."
flow:
  - { icon: file, label: "Open curve" }
  - { icon: search, label: "Find period" }
  - { icon: curve, label: "Fit" }
  - { icon: download, label: "Save" }
---

## Fit a transit without installing batman or juliet

When a planet crosses in front of its star, the starlight dips by a small, characteristic amount. This tool does the everyday jobs people open batman, juliet or the EXOFAST web page for: it finds the period in a light curve, fits the Mandel and Agol (2002) transit model with quadratic limb darkening, and turns the fit into a planet size, an orbit shape and a stellar density. Everything runs in your browser; your data are never uploaded, so it is safe for unpublished light curves.

It reads pasted columns (time, flux, optional error), CSV files, and the light-curve table of TESS and Kepler FITS files. The model is computed with exact analytic formulas (elliptic integrals), not an approximation, and is checked against a numerical integration over the star's disk. To plan the next transit use the [[transit-planner]]; to look for periodic signals in other kinds of data try the [[period-finder]]; to compare with radial velocities use the [[radial-velocity-fitter]].

## How to use it

1. **Load a light curve.** Paste columns, press **Open a file** (CSV, TSV, Excel), or **Open a TESS or Kepler light-curve FITS** (the PDCSAP flux is used, flagged rows are dropped). The page opens with a synthetic example so you can see what the results look like.
2. **Find the period.** The box least squares (BLS) search runs by itself. Set the shortest and longest period first if you know roughly what to expect. If you already know the period, untick the automatic box and type it in the table.
3. **Fit.** Press **Fit**. The Levenberg-Marquardt fit starts from three impact parameters and keeps the best. Untick a parameter to hold it fixed.
4. **Get uncertainties.** The table shows errors from the fit's covariance. **Run MCMC** gives medians and 16th to 84th percentile ranges from an ensemble sampler, which is better for the strongly correlated a/R* and b. It runs in the background and has a Stop button.
5. **Read the result.** Phase-folded plot with the model and residuals, the whole light curve, and a table of each transit's time with an O minus C plot.
6. **Save** the model and residuals, the transit times or the MCMC samples as CSV, or the figures and numbers as an image, PDF or Word file.

## What each setting does

- **Exposure time and sub-samples**: the model is averaged over each exposure. This matters when the exposure is a good fraction of the ingress time (10 minutes or longer). Use exposure 0 for 2 minute data.
- **Star radius**: only used to turn Rp/R* into Earth and Jupiter radii.
- **Drop flux spikes**: removes points more than 5 robust sigma above the median (cosmic rays, flares).
- **Fit stellar density instead of a/R***: for a circular orbit a/R* and the mean stellar density are tied together by Kepler's third law (rho = 3 pi (a/R*)^3 / (G P^2)); fitting the density lets you put a prior from the star's known properties by holding it.
- **q1, q2**: Kipping's limb darkening parameters; u1 = 2 sqrt(q1) q2 and u2 = sqrt(q1)(1 - 2 q2). Every (q1, q2) in the unit square is a physical star. They start fixed; tick them to fit limb darkening when the data are good.
- **slope**: a linear trend in the baseline.

## The method

The star is a disk with intensity I(mu) = 1 - u1 (1 - mu) - u2 (1 - mu)^2. For a planet of radius k (in stellar radii) at sky separation z, the flux follows Mandel and Agol's analytic expressions in complete elliptic integrals of the first, second and third kind, evaluated here with Carlson's symmetric forms. The separation on a circular orbit is z = (a/R*) sqrt(sin^2 phi + cos^2 i cos^2 phi) with phase phi = 2 pi (t - t0)/P and cos i = b/(a/R*). The total duration is T14 = (P/pi) asin( sqrt((1+k)^2 - b^2) / ((a/R*) sin i) ) and the flat-bottom duration T23 uses (1-k)^2 (Seager and Mallen-Ornelas 2003). BLS folds the data at each trial period and finds the box dip with the largest chi-square improvement. The MCMC uses the Goodman and Weare stretch move with flat priors inside physical bounds.

## Worked example

The built-in example is a synthetic curve (seed 7): 20 days at 10 minute cadence, a 3.42 day planet with Rp/R* = 0.085, a/R* = 9.2, b = 0.35, quadratic limb darkening and 450 ppm of noise. BLS returns P = 3.4198 d with a 7421 ppm box. The fit gives Rp/R* = 0.0840 +/- 0.0012, P = 3.42015 +/- 0.00011 d, a/R* = 9.66 +/- 0.66 and b = 0.19 +/- 0.34, with chi-square 1.03 per degree of freedom. Derived: depth 8327 ppm, T14 = 2.89 h, T23 = 2.43 h, inclination 88.9 degrees, stellar density 1.46 g/cm3, and for a Sun-sized star a planet of 9.2 Earth radii (0.82 Jupiter radii). The six individual transit times scatter by under a minute around a straight line, as injected. The model itself agrees with a numerical integration over the stellar disk to better than 2e-8 in flux (see the check script in the repository).

## Eccentric orbits

The parameter table now has two extra rows, √e cos ω and √e sin ω (Eastman et al. 2013), both 0 for a circular orbit. They give the eccentricity e and the argument of periastron ω of the star's orbit (90 degrees puts periastron at mid-transit). The light curve then follows the true planet position from Kepler's equation, the impact parameter b is the value at conjunction, b = (a/R*) cos i (1 − e²)/(1 + e sin ω), and the durations T14 and T23 use the Winn (2010) factor √(1 − e²)/(1 + e sin ω). Tick "Fit it" on both rows to fit them; they are often poorly constrained by one light curve, so give a prior from radial velocities where you can. The closed-form T14 agrees with the contact times of the model to better than 1 %.

## Limits

- One planet at a time (eccentricity is supported, but the stellar density from a/R* is the true density only if the orbit size is right, so it is degenerate with e in a single light curve), no dilution or second-light terms.
- Not a full juliet: no Gaussian processes, no nested sampling, no joint radial-velocity fit.
- No detrending beyond a linear baseline: remove stellar variability first.
- Times are used as given; there is no UTC to BJD conversion.
- BLS is a quick search for box-shaped dips; very long periods with one or two transits need the period typed in.

## FAQs

**Why is b so uncertain?** For a short transit with noise, the impact parameter and a/R* trade off against each other. Run the MCMC, or fix the stellar density from the star's known properties.

**Do I need uncertainties in my file?** No. Without them the point-to-point scatter is used. Reported errors are scaled by the square root of the reduced chi-square when it is above 1.

**Can it open Kepler or TESS files?** Yes: light-curve FITS tables (the LC files), including gzipped ones. Target pixel files and full-frame images are not light curves.

**What does the O minus C plot show?** Each transit is timed on its own and compared with a straight-line ephemeris. A smooth wave can mean transit timing variations from another planet.
