---
name: Beam propagation
num: 3341
shelf: science
code: T1318
section: optics-and-photonics
title: "Beam propagation: Fourier optics simulator for lenses, apertures and laser beams"
summary: "Simulate light on a grid: Gaussian and vortex beams, apertures, lenses, gratings and aberrations, propagated by the angular spectrum or Fresnel method, with PSF, Strehl ratio and M²."
status: live
ads: true
order: 3341
icon: wave
works: offline
updated: 2026-12-07
related: [diffraction-patterns, gaussian-beam, lens-ray-tracer, polarisation-calculator, fdtd-simulator, photonic-bands, zernike-fitter]
sources:
  - "Goodman, J. W. (2017), Introduction to Fourier Optics (4th ed.), W. H. Freeman."
  - "Voelz, D. G. (2011), Computational Fourier Optics: A MATLAB Tutorial, SPIE Press."
  - "Matsushima, K. and Shimobaba, T. (2009), Band-limited angular spectrum method for numerical simulation of free-space propagation in far and near fields, Optics Express 17, 19662."
  - "Schmidt, J. D. (2010), Numerical Simulation of Optical Wave Propagation, SPIE Press."
  - "ISO 11146-1:2021, Lasers and laser-related equipment: test methods for laser beam widths, divergence angles and beam propagation ratios."
flow:
  - { icon: wave, label: "Source" }
  - { icon: sliders, label: "Build bench" }
  - { icon: curve, label: "Propagate" }
  - { icon: download, label: "Save" }
---

## What it does

This is a small Fourier-optics bench in your browser, covering the everyday jobs people open LightPipes or POPPY for. A complex light field lives on a square grid of up to 1024 by 1024 pixels. You pick a source (plane wave, Gaussian beam, Laguerre-Gauss or Hermite-Gauss mode, or your own picture as amplitude or phase), stack elements on a bench (apertures, slits, gratings, a thin lens, an axicon, a spiral phase plate, Zernike aberrations, a random turbulence screen, an opaque disk), and move the light along with propagation rows. You see the intensity and the phase, cross-sections, a side view along the axis, and for a focus the PSF, MTF, Strehl ratio and encircled energy. A beam-quality button estimates M². The light is scalar: polarisation is not modelled.

The tool warns when the sampling cannot be trusted: a lens that is too strong for the grid, a transfer function used beyond its distance, or light reaching the edge of the window and wrapping round. For plain slit patterns use [[diffraction-patterns]], for beam sizes through lenses by matrices use [[gaussian-beam]], and for rays use [[lens-ray-tracer]].

## How to use it

1. Pick an **Example** (the Airy pattern loads first), or set the **grid**, **window width** and **wavelength** yourself. The window must be several times larger than the beam; the pixel pitch is window / grid.
2. Choose the **source** and its numbers.
3. Build the **bench**: add rows in the order the light meets them. Add a **Propagate** row to move the light a distance.
4. Read the **Result**: intensity, phase, cross-section and numbers. Use **Show light after** to look at any row, and **Zoom** to look at the middle.
5. Use the **Analysis** tools: a z-scan (a side view of the beam along the axis), the pupil analysis (Strehl ratio, PSF, MTF, encircled energy) and M².

## What each setting does

- **Angular spectrum**: splits the field into plane waves and delays each one exactly (scalar theory). Best near the object. With "band limit" on it drops the waves that would alias.
- **Fresnel, transfer function**: the paraxial version of the above. Equivalent for small angles.
- **Fresnel, one FFT**: for far from the object. The pixel pitch grows to λ z / (N dx); the window grows with it.
- **Fresnel, two steps**: first an exact step, then a one-FFT step so the output pixel pitch is what you ask for (for example the same as the input). Use it to look at a small focus in a big window.
- **Fraunhofer**: the far field, without the quadratic phase.
- **Zernike**: Noll index j (2 and 3 tilt, 4 defocus, 5 and 6 astigmatism, 7 and 8 coma, 11 spherical). The size is in waves RMS over the pupil radius you give.
- **Random phase screen**: Kolmogorov turbulence with Fried parameter r0; add an outer scale for the von Karman form. The seed makes it repeatable. Very low spatial frequencies (larger than the window) are missing.

## The method

The field is E(x, y) on a centred grid. Angular spectrum: FFT, multiply by exp(i 2π z √(1/λ² − fx² − fy²)), inverse FFT, with the Matsushima band limit |f| < 1 / (λ √((2 Δf z)² + 1)). One-FFT Fresnel: multiply by exp(iπ r²/λz), FFT, multiply by the output chirp, with output pitch λ z / (N dx). Beam widths are second-moment (D4σ) radii. The Strehl ratio is |ΣE|² / (Σ|E|)², the on-axis intensity relative to the same amplitudes with flat phase. The MTF is the modulus of the FFT of the PSF. M² comes from fitting w(z)² = w0² + θ² (z − z0)² to the widths at 11 distances (ISO 11146) and M² = π w0 θ / λ.

## Worked example

With the Airy example (a 2 mm circular aperture, a 500 mm lens, 633 nm, 512 pixels over 8 mm), the intensity 93.75 µm from the axis (6 pixels) is 0.391 of the peak; the Airy formula (2 J1(v)/v)² with v = 1.861 gives 0.3909. The first dark ring sits at 1.22 λ f / D = 193 µm. Load the Gaussian example: after one Rayleigh length (4.963 m) the radius of the 1 mm waist beam is 1.4142 mm, √2 times larger, as w(z) = w0 √(1 + (z/zR)²) says. For a grating of 100 µm period, the Talbot example repeats the pattern at z = 2d²/λ = 31.6 mm. An LG beam with l = 2 gives M² = 3, and a Hermite-Gauss beam with m = 1 gives M² = 3 in x and 1 in y.

## Limits

- Scalar and paraxial-to-moderate angles: no polarisation, no vector effects, no lens thickness. The angular spectrum is exact for the scalar field but only as good as the sampling.
- Square periodic grids: light that leaves the window wraps round. There is no absorbing boundary except the Gaussian apodiser you can add.
- No gain, no non-linear effects, no wavefront sensing, no multi-wavelength or broadband runs.
- 1024 by 1024 runs take a few seconds per propagation step, and the z-scan is limited to 60 steps at that size.

## FAQs

**Why does my result look blocky or strange?** Check the warnings under the images. A strong lens on a coarse grid, or a window that is too small, gives aliasing. Make the window larger, raise the grid, or use a weaker element.

**How do I choose the window?** At least 4 times the largest beam you will see, including the spread after propagation.

**Which method should I use?** Angular spectrum for near distances and general use; one-FFT Fresnel when the distance is more than a few times N dx² / λ (the tool shows this distance); Fraunhofer only far away.

**Can I use my own image?** Yes: choose "My image". It is read on your device and shrunk to 256 by 256; nothing is uploaded.
