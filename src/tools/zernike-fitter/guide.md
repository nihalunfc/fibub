---
name: Zernike fitter
num: 3963
shelf: science
code: T1664
section: optics-and-photonics
title: "Zernike fitter: wavefront and surface map fit, Seidel terms, PSF, Strehl and MTF online"
summary: "Fit Zernike polynomials to a wavefront or surface-height map on a circular or annular pupil. Get coefficients in Noll, OSA or Fringe order, PV and RMS, Seidel terms, the PSF, Strehl ratio and MTF."
status: live
ads: false
order: 3961
icon: target
works: offline
updated: 2026-12-08
related: [beam-propagation, lens-ray-tracer, gaussian-beam, lens-ray-diagram, polarisation-calculator, mie-scattering]
sources:
  - "Noll (1976), Zernike polynomials and atmospheric turbulence, Journal of the Optical Society of America 66, 207 (normalisation and Noll order). OSA/ANSI Z80.28 for the OSA index. Born and Wolf, Principles of Optics (7th ed.), section 9.2 and chapter 9 for Seidel terms and the Strehl ratio. Mahajan, Optical Imaging and Aberrations part II, for annular pupils. Maréchal approximation after Born and Wolf section 9.1."
  - "Checked against an independent numpy and scipy implementation (Jacobi polynomials, lstsq, QR, an FFT PSF and MTF) and exact identities (tests/research2/zernike-fitter.mjs)."
flow:
  - { icon: file, label: "Open map" }
  - { icon: sliders, label: "Fit terms" }
  - { icon: curve, label: "Read Seidel" }
  - { icon: check, label: "PSF, MTF" }
---

## What it does

A Zernike polynomial is a smooth shape over a circular pupil, and a wavefront or a mirror surface is nearly always described as a sum of them: piston, tilt, defocus, astigmatism, coma, spherical aberration and their higher relatives. This tool does the everyday jobs people open an interferometer package such as MetroPro, Zemax, or the Python package aotools for: fit Zernike terms to a map, remove piston, tilt and defocus, report PV and RMS, turn the low-order terms into Seidel aberrations, and then predict how the optic images, with the point spread function, the Strehl ratio and the MTF. Everything runs in your browser; the map is read locally and never uploaded.

It starts with a synthetic test wavefront so you see a full result at once, and also has an obstructed (annular) mirror measured as surface height and a thermal lens. Paste a grid of numbers, a list of x y height points, or open a CSV or text file. For where the beam goes next, see [[beam-propagation]] and [[gaussian-beam]]; to design the optic itself, [[lens-ray-tracer]].

## How to use it

1. Paste or open your map. A grid has rows along y and columns along x; leave cells outside the pupil blank or write nan. Three columns of numbers are read as x, y, height points. Choose the unit, the wavelength, and whether the values are wavefront error or the height of a mirror (a reflection doubles it).
2. The pupil is the smallest circle around the valid points, centred on their bounding box; type a centre and radius to override it. A hole in the middle is detected as an obstruction, or type the fraction yourself.
3. Choose the highest radial order (7 gives 36 terms), the numbering (Noll, OSA or Fringe) and which of piston, tilt and defocus to remove.
4. Read the facts, the maps, the coefficient table, the Seidel table, the Strehl ratio and the MTF. Download coefficients, the fitted samples or the MTF as CSV, or the whole report as PNG, PDF or Word.
5. To try the tool on a known shape, use "Make a test map": type terms such as Z4 = 20, Z11 = 30 (in the unit chosen above), a grid size, an obstruction and noise.

## What each setting does

- **Basis.** Standard Zernike polynomials are orthonormal only on a full circle. On an annulus they are still valid, but coefficients depend on which terms are fitted. "Orthonormalised on this pupil" applies Gram-Schmidt on your own samples, so the squared coefficients add up to the variance exactly (the annular Zernike idea).
- **Terms up to radial order.** More terms follow the shape better but chase noise; check the residual map.
- **Numbering.** Noll starts at 1 for piston and goes by order (4 defocus, 5 and 6 astigmatism, 7 and 8 coma, 11 spherical). OSA/ANSI starts at 0 with index (n(n+2)+m)/2 (4 is defocus, 12 is spherical). Fringe (Arizona) starts at 1 (9 is spherical). Coefficients are always orthonormal (RMS) values; the last column gives the peak amplitude each term has when its radial polynomial is 1 at the edge, which is the convention of unnormalised tables.
- **Remove piston, tilt, defocus.** Subtracts those fitted terms from the data, the fit, the PSF and the MTF. Tilt only shifts the image, so remove it before judging image quality.
- **F-number.** Converts the MTF axis to cycles per mm: the cutoff is 1 / (λ F).

## How it works

With the pupil radius scaled to 1, each point has polar coordinates (ρ, θ). Term Z(n, m) is N R(n, |m|; ρ) times cos(mθ) or sin(|m|θ), with N = √(2(n+1)) (√(n+1) when m = 0), so that the mean of Z² over the disc is 1 and the RMS of a wavefront is the square root of the sum of squared coefficients (piston excluded). The fit is ordinary least squares, solved by modified Gram-Schmidt with re-orthogonalisation. Seidel coefficients come from expanding the Zernike terms up to order 4 in powers of ρ: spherical W040 = 6√5 c11, coma W131 = 3√8 times the coma amplitude, and so on. The PSF is |FFT(pupil function)|² with the pupil on 128 samples in a 512 array (a PSF pixel is a quarter of λ/D) and phase 2π × wavefront / λ. The exact Strehl ratio is the PSF peak over the aberration-free peak. The MTF is the modulus of the Fourier transform of the PSF.

## Worked example

A pure spherical aberration of 0.1 waves RMS (a Z11 coefficient of 0.1 waves) has a Seidel coefficient W040 = 6√5 × 0.1 = 1.342 waves. The Maréchal approximation gives Strehl = exp(−(2π × 0.1)²) = 0.674; the FFT PSF gives 0.664. At 0.05 waves RMS the two are 0.906 and 0.905. The default example, with 20 nm of defocus, 35 nm of astigmatism, 25 nm of coma, 30 nm of spherical aberration and 12 nm of trefoil at 633 nm, has an RMS of √(20² + 35² + 25² + 30² + 12²) = 56.4 nm = 0.089 waves, and the fit returns 56.4 nm.

## How the maths was checked

The test script compares the first 36 polynomials at 12 points with scipy's Jacobi form, checks orthonormality, fits two noisy 41 by 41 maps (a full circle with 36 terms and an annulus with 28) against numpy lstsq and QR to 10⁻⁶ or better, recovers Seidel coefficients from a map built from the Seidel formula, and compares the Strehl ratio, the central intensity and the MTF with a numpy FFT. It also checks the Airy pattern (84 % encircled energy at 1.22 λ/D) and the circular-aperture MTF at three frequencies.

## Limits

- Not MetroPro or Zemax: no phase unwrapping or stitching, no filtering of the raw interferogram, no ray tracing, no non-circular (elliptical, hexagonal) pupils beyond what the Gram-Schmidt basis handles on the samples you give it, no Zernike gradient or slope fits (Shack-Hartmann), no multi-field Seidel sums.
- Seidel coefficients here describe the single wavefront you give: they do not separate the field dependence of coma, astigmatism and defocus.
- The PSF assumes uniform amplitude over the pupil, a single wavelength and a monochromatic point source.
- The map is fitted at the points you give; a very sparse or lopsided map can make high-order terms unreliable, and the tool says so instead of fitting.

## FAQs

**What is the difference between Noll and OSA numbering?** Both order the same terms, but Noll starts at 1 and pairs terms by cos and sin with the even index cosine; OSA starts at 0 and counts through each order from m = −n to +n. Terms are the same shapes either way.

**Why are my coefficients different from my interferometer software?** Most software gives peak-normalised or Fringe values. Use the peak amplitude column, or choose Fringe numbering.

**Why does the Strehl ratio differ from the Maréchal value?** Maréchal's formula is a small-aberration approximation: it is accurate above about 0.8 and optimistic below.

**Should I remove defocus?** For a flat or a mirror, usually yes (a measuring distance error). For a lens or a beam path, defocus is a real aberration that can be refocused away: removing it shows the best-focus quality.
