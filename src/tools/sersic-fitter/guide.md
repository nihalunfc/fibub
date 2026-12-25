---
name: Sersic fitter
num: 4247
shelf: science
code: T1947
section: galactic-and-extragalactic-astronomy
title: "Sersic fitter: fit galaxy profiles and FITS images online"
summary: "Fit a Sersic, exponential, de Vaucouleurs or bulge + disc model to a pasted galaxy profile or a FITS image: n, effective radius, b_n, axis ratio, bulge-to-total ratio and half-light radius."
seoTitle: "Sersic profile fitter for galaxy images (FITS)"
status: live
ads: false
order: 4247
icon: sliders
works: offline
updated: 2026-12-08
related: [aperture-photometry, rotation-curve-fitter, fits-viewer, curve-fitter, star-fwhm-checker]
sources:
  - "Sersic, J. L. (1963), Boletin de la Asociacion Argentina de Astronomia 6, 41: the profile."
  - "Ciotti, L. and Bertin, G. (1999), A&A 352, 447: b_n and its series."
  - "Peng, C. Y. et al. (2002), AJ 124, 266: GALFIT, the program whose basic jobs this follows."
  - "de Vaucouleurs (1948) and Freeman (1970): the n = 4 and n = 1 special cases. Example data: simulated by fibub."
flow:
  - { icon: file, label: "Open image" }
  - { icon: curve, label: "Fit model" }
  - { icon: check, label: "Read n, re" }
---

## What it does

The light of a galaxy falls off with distance from its centre in a way that the Sersic law describes well: I(R) = Ie exp(−b_n [(R/re)^(1/n) − 1]). Here re is the **effective (half-light) radius**, Ie the brightness at re, and the **Sersic index n** sets the shape: n = 1 is an exponential disc, n = 4 is the classic de Vaucouleurs profile of giant ellipticals, and values in between describe bulges and dwarfs. The number b_n is chosen so that half of the light lies inside re; the tool computes it exactly and shows it.

You can fit a profile you paste (radius, brightness, error), or open a FITS image of one galaxy and fit it in two dimensions: a model with a centre, an axis ratio b/a and a position angle, blurred by a Gaussian star profile that you set, and compared with the pixels. It offers a single Sersic, an exponential disc, a de Vaucouleurs bulge, or a **bulge plus disc** with the bulge-to-total ratio B/T. These are the basic jobs people open GALFIT for; everything runs in the page and the file never leaves your device. For the pixel work that comes first, see [[aperture-photometry]] and [[fits-viewer]]; the circular-speed side of a galaxy is in [[rotation-curve-fitter]].

## How to use it

1. **Profile**: paste radius, brightness and error, one point per line (or open a CSV). Choose linear brightness or magnitudes per arcsec², a model, and optionally a smallest radius to fit (to skip the blurred core).
2. **Image**: open a FITS file (or load the example). The centre is set to the brightest smoothed spot; change it if needed. Choose the box size, the blur (FWHM of a star in pixels, from [[star-fwhm-checker]] or the header), the gain and the model, then press Fit the image. A Stop button ends a long fit.
3. Read the components, the profile plot (data in elliptical rings, model with blur, each component without blur) and the data, model and residual panels. Copy the result, download the CSV, or save a report.

## What each setting does

- **Model**: Sersic (n free), exponential disc (n = 1), de Vaucouleurs (n = 4), or bulge + exponential disc. The bulge can be fixed to n = 4.
- **Fit only beyond radius** (profiles): leave out the inner points that seeing has smoothed, since profiles are fitted without blur.
- **Axis ratio** (profiles): converts the profile to a total flux, which scales with b/a.
- **Box half-size**: the area around the centre that is fitted. The sky and its scatter are measured from the box edge, so keep some empty sky inside it.
- **Blur (PSF FWHM)**: the star profile that smears the model. The tool uses a Gaussian; 0 means none.
- **Gain**: adds the galaxy's own photon noise to the weights. Use 0 to ignore it.
- **Zero point and pixel scale**: turn fluxes into magnitudes and brightness per pixel into mag/arcsec².

## Method

The fit minimises chi-squared by Levenberg-Marquardt with a numerical Jacobian. Positive quantities are fitted in log space and n and b/a are kept in range, so the fit cannot wander into nonsense. The 2D model is evaluated on the pixel grid with the central pixels sampled 5 by 5, then smoothed by a separable Gaussian. Total flux is 2π n e^(b_n) b_n^(−2n) Γ(2n) Ie re² (b/a). Uncertainties come from (JᵀJ)⁻¹, scaled by the reduced chi-squared when it is above 1.

## Worked example

The first image example is a simulated elliptical (Ie = 40 per pixel, re = 14 px, n = 4, b/a = 0.7, position angle 30 degrees, sky 100) blurred by 3 pixels with Poisson and read noise. The fit gives re = 14.6 ± 0.7 px, n = 4.45 ± 0.21 and b/a = 0.679 ± 0.008 with reduced chi-squared 0.91; n and re are strongly tied together, so their errors are correlated. The simulated bulge + disc profile (bulge n = 4 fixed, re = 2, disc h = 12) returns re = 1.99 ± 0.05, h = 11.8 ± 0.14 and B/T = 0.29. The b_n values (7.6692 for n = 4, 1.6783 for n = 1) and the 1D and 2D fits are checked against scipy in `tests/research2/sersic-fitter.mjs`.

## Limits

- Not GALFIT: one galaxy at a time, a Gaussian blur rather than a measured star image, no neighbour masking by shapes (only NaNs are skipped), no Fourier modes, no spiral or bar components, no fitting of the sky gradient.
- The fit assumes the model is a good description. Sersic n and re are strongly degenerate, and real galaxies have structures that a smooth model leaves in the residual.
- Errors from the covariance matrix treat pixels as independent; image pixels are correlated by the blur, so real errors are larger.
- Images that are tile-compressed (fpack) must be unpacked first; only the first image in the file is read.

## FAQs

**Why does my n come out at the edge, 0.3 or 10?** The data cannot tell: usually the blur is wrong, the sky is off, or the box is too small. Try a larger box and check the blur.

**Is re along the major axis?** Yes. The tool also gives the radius of the circle that holds half the light, which is smaller for a flattened galaxy.

**Which way is the position angle?** Anticlockwise from the image's x axis (to the right). To convert to a sky position angle, use the image's own orientation.

**Why is the disc's n fixed?** An exponential disc is n = 1 by definition. If you want a free second Sersic, fit it as a single Sersic first and compare.
