---
name: Gravitational lensing
num: 3427
shelf: science
code: T1361
section: galactic-and-extragalactic-astronomy
title: "Gravitational lensing: lens models, images, critical curves, time delays and microlensing"
summary: "Build a lens from point masses, isothermal spheres and ellipsoids, NFW halos and shear, and see the lensed image, critical curves and caustics, image positions with magnifications and time delays, Einstein radii from mass and redshift, microlensing light curves and magnification maps."
status: live
ads: true
order: 3427
icon: telescope
works: offline
updated: 2026-12-30
related: [cosmology-calculator, redshift-calculator, rotation-curve-fitter, schwarzschild-orbits, fisher-forecast, weak-lensing]
sources:
  - "Schneider, P., Ehlers, J. and Falco, E. E. (1992), Gravitational Lenses, Springer; Narayan, R. and Bartelmann, M. (1996), Lectures on gravitational lensing, arXiv:astro-ph/9606001 (lens equation, Fermat potential, SIS and point lens)."
  - "Keeton, C. R. (2001), A catalog of mass models for gravitational lensing, arXiv:astro-ph/0102341 (the SIE deflection). Bartelmann, M. (1996), Arcs from a universal dark-matter halo profile, Astronomy and Astrophysics 313, 697; Wright, C. O. and Brainerd, T. G. (2000), Gravitational lensing by NFW halos, Astrophysical Journal 534, 34 (the NFW deflection and potential)."
  - "Paczynski, B. (1986), Gravitational microlensing by the galactic halo, Astrophysical Journal 304, 1. Wambsganss, J. (1990), thesis, and Kayser, R., Refsdal, S. and Stabell, R. (1986), Astronomy and Astrophysics 166, 36 (inverse ray shooting)."
  - "Checked against scipy.integrate.quad for the distances, the Einstein radii and the NFW deflection (independent constants), the textbook formulas for SIS images, magnifications and the time delay, and the analytic SIE critical ellipse; see tests/research2/gravitational-lensing.mjs. Example data are made up."
flow:
  - { icon: sliders, label: "Lens" }
  - { icon: telescope, label: "Images" }
  - { icon: check, label: "Delays" }
---

## What it does

A massive galaxy or star bends the light of anything behind it. Depending on the alignment you get a ring, two, four or more images, or just a brightening that rises and falls over days. This tool covers the everyday jobs people open lenstronomy for: build a lens from one or several components (point mass, singular isothermal sphere, elliptical isothermal, NFW halo, external shear, mass sheet), put a Sérsic galaxy, Gaussian blob or point source behind it, and see the image, the critical curves and caustics, every image position with its magnification and parity, and the time delays between images. It is not affiliated with lenstronomy.

Other parts: a distance and Einstein-radius calculator for a flat ΛCDM universe (adjustable H0), a mock observation with a Gaussian point-spread function and photon and read noise, a Paczyński microlensing light-curve fit, and a ray-shooting magnification map for many point lenses with a source track through it. Cosmological distances come from the [[cosmology-calculator]] formulas; for the redshifts themselves see the [[redshift-calculator]], and for mass models of the lens galaxy see the [[rotation-curve-fitter]].

## How to use it

1. Set the lens and source redshifts, H0 and Ωm. The distances and the Einstein radii of your mass or velocity dispersion appear at once.
2. Pick an example in "Lens and source", then edit the table: each row is a lens component with a position, a strength and (for ellipses) an axis ratio and angle. Add or remove components.
3. Set the source: its position, size and type. Move it and watch the images, the caustic crossing and the image count change.
4. Read the image table: position, signed magnification, parity and time delay. Copy it or download the CSV.
5. For a mock observation set the seeing, peak counts, sky and read noise. For microlensing paste a light curve and press Fit, or shoot rays for a magnification map.

## What each setting does

- **θE**: the Einstein radius in arcseconds; for an NFW halo the strength is the deflection at the scale radius.
- **q and angle**: the SIE axis ratio (1 is round) and the direction of its long axis.
- **Shear γ**: the tidal pull of the surroundings; it turns a double into a quad.
- **Source size**: half-light radius (Sérsic) or σ (Gaussian), in arcseconds. A point source gives sharp images and exact magnifications.
- **Stars, κc, γ (map)**: the number of microlenses, the smooth matter and the shear at their position.

## The method

The lens equation is β = θ − α(θ), with α the sum of the components' deflections. The image is made by tracing each pixel to the source plane and reading the source brightness there. The Jacobian A = ∂β/∂θ gives the magnification μ = 1/det A, the critical curves (det A = 0) and, mapped through the lens equation, the caustics. Images of a point source are found by mapping a grid of triangles to the source plane and refining by Newton's method. The Fermat potential φ = ½|θ − β|² − ψ(θ) gives the time delay Δt = (1 + zl)(Dl Ds / (c Dls)) Δφ. For a single point mass, A(u) = (u² + 2)/(u √(u² + 4)). Ray shooting counts how many rays from a fine image-plane grid land in each source-plane pixel.

## Worked example

For zl = 0.5, zs = 2, H0 = 70 and Ωm = 0.3 the distances are 1259.1, 1726.6 and 1097.1 Mpc (scipy quad). A 1e12 solar-mass point mass has θE = 2.027″ and a 250 km/s isothermal galaxy has θE = 1.145″. An SIS with θE = 1.2″ and a source 0.3″ off axis gives two images at +1.5″ and −0.9″ with magnifications 5 and −3 (the signed values add to 2), and the delay between them is 59.9 days, as (1 + zl)/(2c) · Dl Ds/Dls · (θA² − θB²) predicts. A point mass with θE = 1.2″ and the source 0.5″ away gives images at 1.476″ and −0.976″ and a total magnification of 2.554.

## Power-law lens and fitting observed images

The lens table has an EPL row: an elliptical power law (Tessore and Metcalf 2015) with Einstein radius θE, axis ratio q, angle and slope γ′ (density proportional to r to the power −γ′; 2 is isothermal and then it is the SIE). Add a shear row for external shear. The deflection is exact (hypergeometric series) and agrees with a numerical integral of the convergence to better than 1e-8.

"Fit a lens to observed images" takes image positions (x, y, optional σ and flux, in arcseconds from the lens galaxy) and finds the EPL, shear and unlensed source position that put every image on one source. It minimises the offset between each image and its model position (linearised through the Jacobian, so no image search is needed in the loop) and tries several starting angles. Where that shortcut fails, as it does when two images are close to merging, it fits again with the model's true image positions. Four images with a fixed slope leave one degree of freedom; tick "fit the flux ratios" or the slope when you have the fluxes. Uncertainties come from the curvature of χ² and assume your σ. "Use this model above" loads the result into the lens table. A mock quad of θE 1.3″, q 0.7, slope 2.1 and shear 0.06 is fitted back to 1e-6.

## Limits

lenstronomy models many more profiles (Sérsic and Hernquist lenses, multipole terms), fits real images with a PSF reconstruction and pixelated sources, handles multi-plane lensing and does Bayesian sampling; this tool is for forward modelling and understanding. All lens components sit on one plane. The source is analytic, the fit works on image positions and flux ratios only (no pixel-level reconstruction), and the microlensing here has no finite-source effects. The SIE has no core. Mass-sheet and distance degeneracies mean time delays scale with the assumed H0.

## FAQs

**Why do I sometimes see an odd number of images?** A smooth lens always makes an odd number in theory; the extra one near the centre is faint and demagnified, and singular models (SIS, point mass) do not show it.

**What does a negative magnification mean?** The image is mirror-reversed (a saddle point of the arrival time); the size of the brightening is |μ|.

**Why does the time delay depend on H0?** Delays scale as 1/H0, which is why lensed quasars measure it.

**Is anything uploaded?** No. Everything runs in your browser and works offline once the page has loaded.
