---
name: Aperture photometry
num: 3331
shelf: science
code: T1308
section: astrophotography
title: "Aperture photometry: measure star brightness and light curves from FITS images online"
summary: "Open FITS images, pick or auto-detect stars, measure flux with a sky ring, get magnitudes and CCD-equation SNR, then build a differential light curve from a target and comparison stars. Nothing is uploaded."
status: live
ads: false
order: 3331
icon: sliders
works: offline
updated: 2026-12-07
related: [fits-viewer, star-fwhm-checker, image-stacker, calibration-frames, variable-star-log, period-finder, sersic-fitter]
sources:
  - "Howell, S. B. (2006), Handbook of CCD Astronomy (2nd ed.), Cambridge University Press: the CCD equation."
  - "Collins, K. A. et al. (2017), AstroImageJ: image processing and photometric extraction for ultra-precise astronomical light curves, AJ 153, 77."
  - "Numerical cross-check: an independent numpy implementation of the same steps (exact sub-pixel overlap, clipped ring sky, CCD equation), in tests/research2."
  - "Mighell, K. J. (1999), Algorithms for CCD stellar photometry, ASP Conf. Ser. 172, 317."
flow:
  - { icon: file, label: "Open FITS" }
  - { icon: search, label: "Pick stars" }
  - { icon: curve, label: "Measure" }
  - { icon: download, label: "Save" }
---

## Aperture photometry in a browser tab

Aperture photometry adds up the light inside a circle around a star and subtracts the sky seen in a ring around it. It is the core job of AstroImageJ and of the photutils package, and this tool does the everyday version: open one FITS image to measure a few stars, or open a whole night's frames to build a differential light curve of a variable star or a transiting planet. Everything runs locally, so your images are never uploaded.

You get the flux, instrumental magnitude, signal-to-noise ratio from the CCD equation, saturation warnings and a light curve you can download as CSV with AstroImageJ-like column names. It expects calibrated frames (bias, dark and flat corrected). To look at an image first use the [[fits-viewer]]; to measure focus and seeing use the [[star-fwhm-checker]]; to combine frames before measuring use the [[image-stacker]]; to fit a transit in the light curve you make here, use the [[transit-fitter]].

## How to use it

1. **Choose FITS images** (or the built-in synthetic demo). Gzipped files work. Frames are sorted by time from the header.
2. **Choose stars.** Press **Find stars** to detect them (dashed yellow), or just click. Choose "set the target" and click the star you want the light curve of; choose "add a comparison star" and click several steady, unsaturated stars of similar brightness. Clicks snap to the nearest detected star or are centred automatically.
3. **Check the table.** Each star shows its position, FWHM, peak, sky, flux, SNR, magnitude and any warning (saturated, near the edge).
4. **Set the aperture.** A good radius is about 1.5 to 2 times the FWHM; the sky ring should start outside the star's wings and hold at least a few hundred pixels. You can give sizes in pixels or as multiples of each star's own FWHM.
5. **Measure all frames.** The target and comparison stars are followed through the run: the pointing shift of each frame is found from the star pattern and every star is re-centred. Press Stop to end early.
6. **Read the light curve.** Relative flux (or differential magnitude), optional polynomial detrending, scatter against the predicted noise, and a steadiness check of every comparison star. Download the CSV or a report.

## What each setting does

- **Aperture radius, sky ring**: the circle that collects the star's light and the ring that measures the sky. Sizes are in pixels or in units of the star's FWHM.
- **Gain, read noise, dark current, exposure**: used by the CCD equation for the errors. Filled from the header when it has GAIN, RDNOISE and EXPTIME.
- **Zero point**: the magnitude is zero point minus 2.5 log10(flux per second), where the flux is in the units of your image (usually ADU). Papers that define an instrumental magnitude from electrons per second (for example m = 25 - 2.5 log10(g F / t)) give a value 2.5 log10(g) lower; add that to your zero point, or give the zero point for ADU.
- **Saturation**: a peak at or above this level is flagged; above 85 percent a warning of nonlinearity is shown.
- **Re-centre each star**: a Gaussian-windowed centre of mass above the sky, repeated until it settles.
- **Follow pointing shifts**: finds the offset between frames from the star pattern, so stars are found even when the telescope drifts several pixels.
- **Detrend**: divides the light curve by a polynomial in time. Tick the baseline box to fit only the start and end of the run so a transit is not fitted away.

## The method

Sky is the sigma-clipped median (3 sigma) of the pixels whose centres lie in the ring. The aperture sum weights every pixel by its exact overlap with the circle. Flux = sum - (area x sky). With flux N in electrons (ADU times gain), n pixels in the aperture and n_sky in the ring, SNR = N / sqrt(N + n (1 + n/n_sky)(S + D t + R^2)), where S is the sky electrons per pixel, D the dark current, t the exposure and R the read noise (Howell 2006). Magnitude error is 1.0857 / SNR. FWHM is twice the radius that holds half of the light. The differential flux is the target flux divided by the summed flux of the comparison stars, as AstroImageJ does, with errors propagated from every star.

## Worked example

The demo is a synthetic run of 60 frames of 192 by 192 pixels: nine Gaussian stars (FWHM about 3.6 px), pointing drifting by several pixels, seeing that changes, a 7 percent loss of transparency during the run and a 2 percent transit on the target. With an aperture of 7 px and a sky ring of 12 to 18 px, the target gets a signal-to-noise ratio of about 253 per frame. The raw target flux falls by about 6 percent as the sky clouds over, but target divided by four comparison stars is flat apart from the transit, and the scatter outside the transit (5.5 parts per thousand) is close to the 4.8 predicted from the CCD equation (an 80-frame version of the same test agrees to 4 percent). The same pipeline run through a separate numpy implementation (200 by 200 sub-pixel overlap, same ring and clipping) agrees on the sky to 1e-6, the flux to 5e-5 and the SNR to 5e-4 for two stars of a test image; the checks are in the repository.

## Limits

- Circular apertures only, no PSF fitting, no crowded-field deblending, no elliptical or curve-of-growth correction.
- No calibration (bias, dark, flat) and no stacking here; use calibrated frames.
- Times are mid-exposure Julian dates in UTC (or the BJD in the header). Barycentric correction is not computed: convert with the target's coordinates before timing work.
- One target at a time, up to a few hundred frames in memory. Only the first image plane is read.
- Tile-compressed FITS (fpack) files must be unpacked first.

## FAQs

**Why is my target flagged as saturated?** A pixel reached the saturation level, so some light was lost and the flux is too low. Use a shorter exposure or a defocus, or measure another star. Do not use saturated comparison stars.

**How many comparison stars?** Three to six steady stars of similar brightness. The check table flags any that vary more than their noise.

**Why do the errors look too big?** An uncorrected bias or a wrong gain inflates the sky term. Use calibrated frames and the right gain.

**Can I compare with AstroImageJ?** Yes: the CSV uses its column names for flux, error, SNR, position and the relative flux of T1.
