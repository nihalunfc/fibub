---
name: Pulsar timing
num: 3961
shelf: science
code: T1662
section: radio-astronomy
title: "Pulsar timing: fit a timing model to pulse arrival times and see the residuals"
seoTitle: "Pulsar timing model fitter: TOAs, residuals, binary orbit"
summary: "Load or simulate pulse arrival times (TOAs), fit spin, sky position, proper motion, parallax, dispersion and a binary orbit by weighted least squares, and see the residuals, the Roemer, Shapiro, dispersion and orbit delays, and derived numbers such as age, field and mass function."
status: live
ads: false
order: 3961
icon: curve
works: offline
updated: 2026-12-08
related: [radio-telescope-calculator, orbit-determination, time-series-analyser, astro-time, mcmc-fitter, radial-velocity-fitter]
sources:
  - "Spin-down corrections: Shklovskii, I. S. (1970), Soviet Astronomy 13, 562; Damour, T. and Taylor, J. H. (1991), ApJ 366, 501; Holmberg, J. and Flynn, C. (2004), MNRAS 352, 440; Lazaridis, K. et al. (2009), MNRAS 400, 805 (Eq. 16 and 17). Checked against a separate astropy and numpy calculation."
  - "Timing-model structure (Roemer, parallax, Shapiro, dispersion and binary delays, phase polynomial, residuals): Edwards, R. T., Hobbs, G. B. and Manchester, R. N. (2006), MNRAS 372, 1549 (tempo2); Hobbs, G. B., Edwards, R. T. and Manchester, R. N. (2006), MNRAS 369, 655; Luo, J. et al. (2021), ApJ 911, 45 (PINT); Lorimer, D. R. and Kramer, M. (2004), Handbook of Pulsar Astronomy, chapter 8."
  - "Binary models: Blandford, R. and Teukolsky, S. A. (1976), ApJ 205, 580 (BT); Lange, C. et al. (2001), MNRAS 326, 274 (ELL1). Dispersion constant 1/(2.41 x 10^-4) s MHz^2 cm^3/pc is the tempo convention. Time scales: leap-second table and the leading Fairhead and Bretagnon (1990), A&A 229, 240 terms for TDB minus TT."
  - "Checked by fibub against an independent NumPy/SciPy timing model and fit for barycentric TOAs (spin, dispersion, BT and ELL1 binaries), a NumPy calculation of the telescope's own Roemer delay (WGS84, sidereal time, precession), and simulate-then-fit tests. Example pulsars and TOAs are made up."
flow:
  - { icon: pencil, label: "Model" }
  - { icon: table, label: "TOAs" }
  - { icon: curve, label: "Fit" }
  - { icon: chart, label: "Residuals" }
---

## What it does

A pulsar is a clock. Radio telescopes record when each pulse arrives (a time of arrival, or **TOA**), and a **timing model** predicts those times from the pulsar's spin, its place on the sky, the dispersion of its signal in space, its orbit if it has a companion, and Earth's own motion. The difference between observed and predicted arrival is the **residual**. If the model is right, residuals are small noise around zero; if something is missing, they show waves, steps or trends, and fitting the model's parameters to remove them is how pulsars' positions, motions, spin-downs and orbits are measured to astonishing precision.

This tool does the basic jobs people open tempo2 or PINT for. Paste a **par file** (the model) and a **tim file** (the TOAs), or make fake TOAs from a model, tick the parameters to fit, and press Fit. You get the fitted values with uncertainties, pre-fit and post-fit residuals against date, orbital phase or observing frequency, the individual delays in the model, a new par file, and derived numbers: period, characteristic age, magnetic field, spin-down power and the binary mass function, and the spin-down corrected for the pulsar's own motion and the Galaxy's pull (see below). To see how a signal's frequency content is searched before timing, use the [[time-series-analyser]]; to estimate what a telescope can detect, use the [[radio-telescope-calculator]].

## How to use it

1. Pick an **example**, or paste your own par and tim text (or open the files). Telescopes can be named (gbt, parkes, effelsberg, jodrell, nancay, wsrt, meerkat, chime, fast), set to geo (Earth's centre) or @ (barycentric TOAs), or typed as longitude, latitude and altitude.
2. Tick the parameters to fit. Flags written as a 1 after a value in the par file are read for you.
3. Press **Fit**. Check χ²/dof is near 1 and the residuals are a flat cloud.
4. Switch the residual plot to orbital phase or frequency to spot orbit or dispersion problems, look at the delays, then copy the fitted par file.

## What each setting does

- **Fit parameters**: F0, F1 (spin and spin-down), RAJ, DECJ (position), PMRA, PMDEC (proper motion), PX (parallax), DM (dispersion), and the binary parameters (PB, A1, T0 or TASC, ECC, OM or EPS1, EPS2, M2, SINI).
- **Scale errors by √(χ²/dof)**: stretches the uncertainties when the scatter is larger than the TOA errors say, as tempo2 does.
- **Make TOAs from this model**: simulates arrival times that fall exactly on whole pulses, then adds Gaussian noise of the stated size (or none).
- **Use the fitted model**: copies the result into the model box for another round.

## Worked example

The first example is a made-up 346.5 Hz millisecond pulsar observed 160 times over 1790 days at 0.8 µs precision. The model starts with spin frequency off by 4×10⁻¹⁰ Hz and the position off by about 0.06 arcsec; the rms residual is **124 µs**. Fitting F0, F1, RAJ and DECJ brings it to **0.801 µs** with χ²/dof = **1.03** in 2 passes, and every fitted value lands within 2 σ of the truth the TOAs were made from. The fourth example fits only the spin of a 1.35 Hz pulsar whose position is wrong by 0.8 arcsec: the residuals show a one-year sine with a 2 ms amplitude (the Roemer delay across Earth's orbit multiplied by the position error); tick RAJ and DECJ, fit again and it vanishes.

## Correcting the spin-down for motion and the Galaxy

The observed period derivative is not all intrinsic. A pulsar moving across the sky at proper motion μ and distance d gains an apparent Ṗ_Shk = P μ² d / c (the Shklovskii effect), and the Galaxy's gravity adds an acceleration along the line of sight, (Ṗ/P)_Gal = a/c, with a vertical part from the disc (Holmberg and Flynn 2004) and a planar part from a flat rotation curve (R0 = 8 kpc, 27.2 km/s/kpc; the form is Eq. 16 and 17 of Lazaridis et al. 2009). The intrinsic Ṗ is the observed one minus both terms, and the tool then gives the corrected characteristic age, surface field and spin-down power. The proper motion comes from PMRA and PMDEC in the model and the distance from the parallax (1/PX); type either in the boxes to override, since a distance from dispersion or other methods is often what you have. Galactic longitude and latitude come from the model's position.

Worked number, checked against a separate astropy calculation: a millisecond pulsar with P = 5.7575 ms, observed Ṗ = 5.729×10⁻²⁰, μ = 140.9 mas/yr and d = 0.157 kpc has Ṗ_Shk = 4.356×10⁻²⁰ (by hand: μ = 2.165×10⁻¹⁴ rad/s, d = 4.84×10¹⁸ m), a Galactic term of -2.4×10⁻²² and so an intrinsic Ṗ = 1.40×10⁻²⁰. The age rises from 1.6 to 6.5 Gyr, the field falls from 5.8×10⁸ to 2.9×10⁸ G and the spin-down power from 1.2×10³⁴ to 2.9×10³³ erg/s. The Galactic model is a simple one; its vertical term is meant for heights up to about 1.5 kpc, and distances from parallax or dispersion carry their own error, which goes straight into the correction.

## Limits

This is a teaching and quick-look tool, not a replacement for a full timing pipeline. The Earth ephemeris is a compact semi-analytic one (good to roughly a millisecond of light-travel time), not the nanosecond JPL ephemerides, so absolute positions and parallaxes from real data are only indicative; there are no observatory clock files, no polar motion or UT1, no DD or T2 binary models (BT and ELL1 are included, with an exact inverse of the orbit delay, which differs from tempo2's first-order BT by microseconds for tight orbits), no glitches, red noise, jumps, EFAC/EQUAD or Shapiro delay from planets, and no Bayesian sampling. Fitting TOAs that the tool itself simulated is exact. If the starting model is more than half a pulse off over the data span, the pulse count is lost and the fit cannot recover.

## FAQs

**What is a good χ²/dof?** About 1. Much larger means the model is missing something or the TOA errors are too small; much smaller means the errors are too large.

**Why does a position error give a yearly wave?** The telescope moves across 1 AU each half year, which is 500 light-seconds; a small position error multiplies that delay.

**Why do low frequencies arrive later?** Free electrons slow radio waves by K × DM / f², so fitting the delay between frequencies measures the dispersion measure.

**Does it work offline?** Yes; files are read in your browser and nothing is uploaded.
