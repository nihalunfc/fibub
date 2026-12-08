---
name: Binary orbits
num: 4248
shelf: science
code: T1948
section: stellar-astrophysics
title: "Binary orbits: fit a visual binary orbit and dynamical mass online"
summary: "Paste epochs, separations and position angles of a visual binary and fit its orbit: period, eccentricity, Thiele-Innes and Campbell elements, dynamical mass with a parallax, radial velocities and an ephemeris."
seoTitle: "Binary orbit fitter: visual binary and mass"
status: live
ads: false
order: 4248
icon: sliders
works: offline
updated: 2026-12-08
related: [radial-velocity-fitter, kepler-orbits, orbit-elements, two-body-orbit, exoplanet-mass-calculator]
sources:
  - "Thiele, T. N. (1883), Astronomische Nachrichten, and Binnendijk, L. (1960), Properties of Double Stars, University of Pennsylvania Press: the Thiele-Innes constants."
  - "Heintz, W. D. (1978), Double Stars, Reidel: visual binary elements and conventions."
  - "Blunt, S. et al. (2020), AJ 159, 89: orbitize!, the package whose everyday jobs this follows."
  - "Example data: simulated by fibub from the elements shown on the page."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: orbit, label: "Fit orbit" }
  - { icon: sigma, label: "Get mass" }
---

## What it does

A visual binary is two stars that you can see separately in a telescope and that circle each other. Over years, astronomers record the **separation** and the **position angle** (the direction of the companion from the bright star, measured from north through east) at each **epoch**. This tool fits an orbit to those measurements: the period P, the eccentricity e, the time of closest approach T, the size of the orbit a on the sky, and three angles (the inclination i, the node angle Ω and the angle ω from the node to periastron). It also gives the Thiele-Innes constants, uncertainties, residuals and a prediction of where the pair will be on dates you choose.

Add a **parallax** and it turns the size of the orbit into AU and gives the **dynamical mass** of the pair with Kepler's third law, total mass = (a in AU)³ / P² (years). Add **radial velocities** of one or both stars and the fit settles the 180-degree ambiguity of the node, splits the mass between the two stars, and (with both stars) gives an orbital parallax that needs no distance at all. It does the everyday jobs people open orbitize! or a Thiele-Innes spreadsheet for, in the page, and nothing is uploaded. For the radial-velocity side on its own, see [[radial-velocity-fitter]]; for the geometry of an ellipse, [[kepler-orbits]] and [[orbit-elements]].

## How to use it

1. Paste your measurements, one epoch per line: epoch, separation, position angle in degrees, then optional errors in separation and angle. Or open a CSV file. Choose whether epochs are decimal years or Julian dates, and whether separations are in arcseconds or milliarcseconds.
2. The fit runs as you type. Read the period, eccentricity and the other elements with their errors, and check the sky plot: the line is the fitted orbit, dots are your data.
3. Enter a parallax (and its error) for masses. Paste radial velocities (epoch, velocity, error, star 1 or 2) to add them to the fit.
4. Type epochs into the ephemeris box to predict separation and position angle. Copy the result, download the CSV, or save a report as PNG, PDF or Word.

## What each setting does

- **Epochs are**: the unit of your first column. Everything is worked in Julian years inside; JD 2451545.0 is 2000.0.
- **Separations are in**: arcseconds or milliarcseconds.
- **Parallax and error**: needed only for masses. The error is carried into the mass uncertainty together with the orbit's own uncertainty.
- **Radial velocities**: the velocity of star 1 (the bright star) is fitted as γ minus K1 times the orbit's velocity shape, star 2 as γ plus K2 times it. K1 and K2 are solved exactly at each step and must be positive, which picks the right branch of the node.
- **Period guess**: leave blank to search from one fifteenth of your time span up to twenty times it. Enter a guess to search only within 50 % of it.
- **Fix the eccentricity**: hold e at a value, for example 0 for a circular orbit.

## How it works

At fixed P, e and T, the positions are linear in four numbers, the Thiele-Innes constants A, B, F and G: north offset = A x + F y and east offset = B x + G y, where x = cos E − e and y = √(1 − e²) sin E, with E from Kepler's equation. The fit therefore searches only P, e and T (a grid, then Nelder-Mead polishing) and solves A, B, F, G exactly, with radial and tangential errors weighted separately. The elements follow from A, B, F, G: a² = u + √(u² − v²) with u = (A² + B² + F² + G²)/2 and v = AG − BF, cos i = v/a², Ω + ω = atan2(B − F, A + G) and Ω − ω = atan2(B + F, A − G). Uncertainties come from a numerical Jacobian of the residuals; if you give no errors they are scaled by the reduced chi-squared.

## Worked example

The default example is simulated from a = 0.95 arcsec, i = 55 degrees, Ω = 130 degrees, ω = 70 degrees, e = 0.45, P = 38 years and T = 1996.2, with 3 mas and 0.4 degree errors on 16 epochs. The fit returns P = 37.985 ± 0.041 years, e = 0.4503 ± 0.0015, a = 0.9494 ± 0.0015 arcsec, i = 55.02 ± 0.12 degrees and Ω = 130.3 ± 0.17 degrees, reduced chi-squared 1.08. With a parallax of 60 ± 0.6 mas, a = 15.82 AU and the total mass is 2.75 ± 0.08 solar masses. The second example adds radial velocities and returns the two masses (about 2.0 and 1.3 solar masses). The numbers are checked against an independent rotation-matrix calculation and scipy's least-squares in `tests/research2/binary-orbits.mjs`.

## Limits

- It fits one companion and the relative orbit only; it does not fit the primary's wobble against a background (Hipparcos-Gaia accelerations) or relative astrometry of more than two bodies.
- Uncertainties are from the covariance matrix, which is a poor guide for short arcs and high eccentricity (the third example shows the period error is large). orbitize! samples the posterior with MCMC or rejection sampling, which this does not.
- Light-travel time, perspective acceleration and relativistic effects are not modelled.
- Without radial velocities, Ω and ω are known only up to a turn of 180 degrees; the tool reports Ω between 0 and 180.

## FAQs

**Which node is Ω?** The ascending node, where the companion moves away from us. Without radial velocities you cannot tell which node that is, so either Ω or Ω + 180 degrees (with ω turned by the same amount) fits equally well.

**Why is the period so uncertain?** If you have seen only a small part of an orbit, many periods fit. Give a period guess, fix the eccentricity if you know it, or add radial velocities.

**Can I use position angles that jump between 359 and 1 degrees?** Yes. Angles are compared around the circle, so wrapping is handled.

**Is the mass the sum of both stars?** Yes, the total of the pair. Radial velocities (or K1 and K2) split it between the stars.
