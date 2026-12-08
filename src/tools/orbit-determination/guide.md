---
name: Orbit determination
num: 3904
shelf: science
code: T1504
section: spaceflight-and-astrodynamics
title: "Orbit determination: Gauss and Laplace methods, differential correction and ephemeris online"
seoDescription: "Find an orbit from three or more RA/Dec observations: Gauss and Laplace preliminary orbits, least-squares fit, elements with errors and an ephemeris. Free."
summary: "Turn three or more astrometric observations (RA, Dec, time, place; MPC 80-column lines accepted) into an orbit: Gauss and Laplace first guesses, a least-squares fit, orbital elements with uncertainties, residuals, predicted positions and an orbit plot."
status: live
ads: false
order: 3904
icon: orbit
works: offline
updated: 2026-12-08
related: [orbit-elements, satellite-tracker, kepler-orbits, nbody-simulator, sky-coordinates]
sources:
  - "Gauss's method with the eighth-degree equation: Bate, Mueller and White (1971), Fundamentals of Astrodynamics, Dover, section 5.8; Curtis (2020), Orbital Mechanics for Engineering Students, 4th ed., algorithm 5.5. Laplace's method: Danby (1988), Fundamentals of Celestial Mechanics, 2nd ed., chapter 8. Universal-variable propagation: Bate, Mueller and White, chapter 4."
  - "Least squares: Marquardt (1963), SIAM J. Appl. Math. 11, 431 (damped Gauss-Newton). Earth's position and time scales come from astronomy-engine (Cosine, MIT licence). Checked against scipy's DOP853 integrator and an independent numpy implementation of the elements."
  - "Observatory positions in the built-in list are approximate (a few kilometres). For exact work type your own site, and check the official source (Minor Planet Center observatory codes)."
flow:
  - { icon: pencil, label: "Paste obs" }
  - { icon: curve, label: "Fit" }
  - { icon: orbit, label: "Elements" }
  - { icon: telescope, label: "Predict" }
---

## What it does

This tool does the first jobs people open Find_Orb or a script around the Minor Planet Center software for: take a handful of **angles-only observations** of a moving object (the right ascension and declination at a known time from a known place) and work out the **orbit around the Sun**. You get a first guess from Gauss's method and from Laplace's method, then a **least-squares fit to every observation**, the six orbital elements with their **uncertainties**, the **residuals in arcseconds**, a **prediction of where the object will be** on later dates, and a picture of the orbit with the Earth's.

It starts on an example you can read: a small near-Earth asteroid seen from Mt. Lemmon on six nights, built from a known orbit so you can see how close the answer lands. Other examples are a main-belt asteroid, a long-period comet and a distant object, with or without noise. Paste your own lines, or open a text file; everything is worked out in your browser and nothing is sent anywhere. To change an orbit into a position, or look at the elements in detail, use [[orbit-elements]]; to see how the object really moves under many bodies, try [[nbody-simulator]] or the sky maths in [[sky-coordinates]].

## How to use it

1. Pick an example, or clear the box and paste observations, one per line: `2026-12-08 04:00:00, 00:11:35.01, +43:04:52.6, G96` (date in UTC, RA, Dec, site code). RA can be hh:mm:ss or degrees; Dec as ±dd:mm:ss or degrees. Lines from the Minor Planet Center in the 80-column format work as they are.
2. Choose the default observing site for lines with no code, or type a latitude, longitude and height. A line can also end with three numbers (latitude, longitude, height in metres) for its own site.
3. Set the error on each position (arcseconds). It weights the fit and sets the size of the error bars. A good survey gives about 0.3 to 1 arcsecond.
4. Read the elements, the Gauss, Laplace and least-squares comparison, the residual plot and the orbit. Choose a start date under the ephemeris to see predicted RA, Dec, distance and elongation.
5. Download the residuals or the ephemeris as CSV, the orbit as PNG, or a report as PDF or Word.

## What each setting does

- **Error on each position**: the one-sigma error you believe in. Make it larger and the error bars grow; the fit itself barely moves if all observations share it.
- **Epoch of the elements**: leave empty for the middle observation, or type a date to get the elements and their errors for that day.
- **Scale the errors by the square root of chi-squared per degree of freedom**: use it if your errors are guesses. If the fit is poorer than the errors say, the error bars grow to match.
- **Zoom and View**: look from above, from the side, or turn a 3D view; zoom to the observations or the whole orbit.

## The method

Each observation gives a line of sight L (a unit vector) from the observer's position R, so the object is at R plus rho times L, where rho is the unknown distance. **Gauss** takes three observations and writes the middle position as a mix of the other two using the f and g series of two-body motion; that gives an eighth-degree equation for the middle distance, solved for every positive root. Each root is refined by repeating with exact f and g functions and by correcting the times for light travel (rho divided by the speed of light). **Laplace** fits RA and Dec with a quadratic in time about the middle observation, which gives the line of sight and its first two derivatives; the equation of motion then gives the distance and its rate directly (the observer's own acceleration, including the Earth's rotation, comes from the ephemeris). Both are only first guesses. **Differential correction** then adjusts the six numbers of the state (position and velocity at the epoch) by damped least squares until the sum of squared residuals, divided by sigma squared, is smallest; the covariance matrix is carried to the elements by numerical derivatives. The model is, by default, two-body motion about the Sun with light-time, in J2000 equatorial coordinates, and elements are given in the ecliptic.

**Planets and your own observatory.** The *Gravity of* box can add the pull of Jupiter and Saturn, or of all eight planets, to the differential correction: the motion is then integrated numerically with planet positions from the same ephemeris that gives the Earth's position, including the Sun's reflex motion. This matters once an arc is longer than a few weeks: for a made-up main-belt asteroid observed over 200 days, the two-body fit leaves 1.5 arcsec residuals, while the fit with planets reaches the 0.1 arcsec noise. Sites that are not in the code list can be typed straight on an observation line as `lon=-155.47 lat=19.82 alt=4205` (degrees east, degrees north, metres), or in the longitude, latitude and altitude boxes; no observatory list is downloaded.

## Worked example

Open **Same asteroid with 0.5 arcsec noise** (the orbit was set to a = 1.35 AU, e = 0.42, i = 8.5 degrees; eight positions over eleven days, random errors of 0.5 arcsec from seed 7). The fit gives a = 1.3558 ± 0.0057 AU, e = 0.4227 ± 0.0027, i = 8.56 ± 0.05 degrees, with a residual rms of 0.26 arcsec and 10 degrees of freedom: each element is within about one sigma of the truth, as it should be. With the **noise-free** version the fit returns a = 1.35000, e = 0.42000, i = 8.5000 and residuals below 10 to the minus 9 arcsec; the test files check this, and that Gauss alone gives the exact answer from three exact observations.

## Limits

Full packages of that kind integrate with the planets' pull, non-gravitational forces and relativity, handle thousands of observations with outlier rejection and star-catalogue bias corrections, and know every observatory. This tool uses two-body motion by default, or the Sun with Jupiter and Saturn or all eight planets if you ask (no asteroid perturbers, no Yarkovsky or other non-gravitational forces, no relativity; the two-body Gauss and Laplace first guesses are unchanged), a short list of observatory codes, constant weights and no outlier rejection. Aberration of starlight is not applied separately: the predicted direction is the geometric one with light-time, which suits catalogue-reduced astrometric positions. Gauss fails when the three observations are too close together or too far apart; the fit then uses other triples.

## FAQs

**How many observations do I need?** Three is the minimum, but with three the fit has no spare information: residuals are zero and error bars are not a real test. Five to eight positions over several days give a meaningful fit.

**Why did Laplace give a very different orbit?** Laplace needs the curve of the sky path, which noise hides on short arcs. It is shown as a comparison; the least-squares result does not depend on it.

**Which time and coordinates?** Times are UTC; positions are J2000 right ascension and declination. The elements are for the ecliptic and equinox J2000.

**Can I use it for a satellite?** Not for an Earth orbit: this is heliocentric. See [[satellite-tracker]] for satellites.
