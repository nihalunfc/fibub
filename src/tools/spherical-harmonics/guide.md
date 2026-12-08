---
name: Spherical harmonics
num: 3906
shelf: science
code: T1394
section: applied-mathematics
title: "Spherical harmonics: Ylm plots, a_lm, power spectrum C_l and map rotation online"
seoDescription: "Plot spherical harmonics Ylm, get a_lm and the angular power spectrum C_l of any map on the sphere, rotate maps, and make random CMB-like maps. Free."
summary: "Plot real and complex Y_lm up to l = 200, expand a function or a pasted lat-lon map into a_lm, see its power spectrum C_l, filter, smooth and rotate it (Wigner D), or make a random map from a C_l with a seed."
status: live
ads: false
order: 3906
icon: sliders
works: offline
updated: 2026-12-08
related: [wigner-symbols, hydrogen-orbitals, special-functions, matter-power-spectrum, sky-coordinates]
sources:
  - "Conventions: Condon-Shortley phase and orthonormal Y_lm as in scipy.special.sph_harm_y (Abramowitz and Stegun 8; DLMF section 14.30). Stable recursion for normalised Legendre functions: Holmes and Featherstone (2002), J. Geodesy 76, 279."
  - "Quadrature: Gauss-Legendre in colatitude and an FFT around each ring (Healy, Rockmore, Kostelec and Moore 2003, J. Fourier Anal. Appl. 9, 341, for the sampling idea); Clenshaw-Curtis-type weights for equiangular rings. Rotation by Wigner D: Edmonds (1957), Angular Momentum in Quantum Mechanics. Power spectrum and cosmic variance: standard cosmology texts, for example Dodelson, Modern Cosmology. Checked against scipy and exact identities."
flow:
  - { icon: pencil, label: "Map" }
  - { icon: sigma, label: "a_lm" }
  - { icon: curve, label: "C_l" }
  - { icon: compass, label: "Rotate" }
---

## What it does

This tool does the everyday jobs people open healpy for when they work with maps on a sphere: draw a **spherical harmonic** Y_lm, expand any function or map into harmonics (the coefficients **a_lm**), see how much power the map has at each angular scale (the **power spectrum C_l**), cut or smooth it, **rotate** it, and make a **random Gaussian map** from a chosen C_l with a seed, the way simulated cosmic microwave background skies are made. Maps are drawn as a **Mollweide projection** and on a globe you can turn.

The input can be one harmonic (real or complex), a formula in the colatitude theta and longitude phi (or lat, lon, x, y, z), a pasted latitude-longitude grid or a list of lon, lat, value lines (read from a text or CSV file too), or a typed C_l. Nothing leaves your browser. To look at the quantum-mechanical side of the same functions use [[hydrogen-orbitals]] and [[wigner-symbols]]; for the sky positions behind a map use [[sky-coordinates]], and for power spectra of the matter in the universe see [[matter-power-spectrum]].

## How to use it

1. Pick an example. The default is a smooth bump on the sphere.
2. Choose the **Source**, set the **largest l** (up to 200) and type the formula, harmonic or map. For a pasted grid, rows run from the north pole to the south pole and columns from the first longitude eastwards; say whether the first row sits half a cell below the pole or on it.
3. Optionally keep only l from some value, smooth with a Gaussian beam, remove the monopole and dipole, or rotate with three Euler angles.
4. Read the largest coefficients, the checks, the maps and the spectrum. Download a_lm or C_l as CSV, the map as PNG, or a PDF or Word report.

## What each setting does

- **Largest l**: the sharpest detail kept; the angular scale is about 180 degrees divided by l.
- **Smallest l kept**: removes the large scales. Setting it to 2 removes the monopole (average) and dipole.
- **Smoothing FWHM**: multiplies each a_lm by exp(-l(l+1) sigma squared / 2) as a telescope beam would.
- **Rotate alpha, beta, gamma**: turns the map by a rotation about z, then y, then z, using the Wigner D matrices on the coefficients.
- **Plot l(l+1)C_l/2 pi**: the usual flattened way to show a nearly scale-invariant spectrum.

## The method

A map f has a_lm equal to the integral of f times the conjugate of Y_lm over the sphere. The tool does this with Gauss-Legendre quadrature in cos(theta) and an FFT around each ring of constant theta, which is exact for functions with no power above lmax. Y_lm is built from fully normalised associated Legendre functions by a recursion in l that stays stable to l = 200. C_l is the average of |a_lm| squared over m. A random map draws a_l0 from a Gaussian of variance C_l and the other a_lm with variance C_l/2 in the real and imaginary parts. Rotation acts on each l separately by a (2l+1) by (2l+1) Wigner matrix; the middle factor d(beta) is applied as exp(-i beta Jy) with a short Taylor series, which is exact to rounding.

## Worked example

Choose **Real harmonic Y(4, 3)**: exactly one coefficient appears, of size 1/sqrt 2 = 0.7071 (a real map stores only m of 0 or more; the mirror m = -3 follows by symmetry). Choose **CMB-like random map** with C_l = 1/(l(l+1)) up to l = 64 and seed 7: the recovered C_l scatters about the input by the cosmic variance sqrt(2/(2l+1)), which is 18 percent at l = 30 and 40 percent at l = 6, and the average over l = 2 to 64 is within about 2 percent of the input. The test files check Y_lm against scipy up to l = 100 (worst difference 3e-15), orthonormality at l = 200, the addition theorem, round trips to 1e-15, and rotation against scipy's rotation of points.

## Limits

healpy works on equal-area HEALPix pixels, with spin-2 (polarisation) transforms, masks and pseudo-C_l, and maps with millions of pixels. This tool works on rings of constant colatitude: Gauss-Legendre rings for its own maps and equally spaced rings for pasted ones, up to l = 200 (a pasted grid needs about 2l + 1 rows for exact results; the tool reduces lmax for you). It has no HEALPix pixel format, no spin-weighted harmonics, no masks and no cross-spectra of two maps in the interface.

## FAQs

**Which convention does it use?** Orthonormal Y_lm with the Condon-Shortley phase, theta the angle from the north pole and phi the longitude; the same as scipy. The real harmonics use sqrt(2) cos(m phi) for m above 0 and sqrt(2) sin(|m| phi) below 0.

**Why does a sharp edge ring?** A map with a step has power at every l. Cutting at lmax leaves the Gibbs ringing; smoothing reduces it.

**What is cosmic variance?** For one sky there are only 2l+1 independent values of m at each l, so C_l can only be known to a relative error of sqrt(2/(2l+1)), even with perfect data.

**Can I paste a map in galactic coordinates?** Yes, the harmonics do not care about the frame. Convert frames with [[sky-coordinates]] first if you need another.
