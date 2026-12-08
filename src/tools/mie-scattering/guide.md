---
name: Mie scattering
num: 3962
shelf: science
code: T1663
section: optics-and-photonics
title: "Mie scattering calculator: Qext, Qsca, Qabs, phase function, size distributions and spectra online"
summary: "Light scattering and absorption by a sphere or a cloud of spheres: efficiencies, cross sections, asymmetry parameter, S1 and S2, phase function, polarisation, lognormal size distributions and spectra with your own n(λ) table."
status: live
ads: true
order: 3960
icon: wave
works: offline
updated: 2026-12-08
related: [beam-propagation, dielectric-function, photon-transport, polarisation-calculator, sellmeier-fitter, small-angle-scattering, plasmonics]
sources:
  - "Bohren and Huffman, Absorption and Scattering of Light by Small Particles (Wiley, 1983), chapters 3 and 4 (coefficients, efficiencies, S1 and S2, the logarithmic-derivative recurrence). Wiscombe (1980), Applied Optics 19, 1505, for the number of terms. Van de Hulst, Light Scattering by Small Particles (1957), for the extinction paradox."
  - "Checked against miepython 3.4 and an independent scipy implementation from spherical Bessel functions, a fine numpy size-distribution average and exact limits (tests/research2/mie-scattering.mjs)."
flow:
  - { icon: sliders, label: "Pick sphere" }
  - { icon: wave, label: "See Q and g" }
  - { icon: curve, label: "Scan" }
  - { icon: check, label: "Check limits" }
---

## What it does

Mie theory is the exact solution of Maxwell's equations for a plane wave hitting a homogeneous sphere. From it come how much light the sphere scatters and absorbs (the efficiencies Qsca, Qabs and their sum Qext), how much goes straight back (Qback), the average direction of the scattered light (the asymmetry parameter g), and the full angular pattern (the amplitudes S1 and S2, the phase function and the polarisation). This tool does the everyday jobs people open MiePlot or the Python package miepython for: one sphere or a size distribution, one wavelength or a whole spectrum, in air, water or any medium, with a constant refractive index or a table of n and k against wavelength. Nothing is installed and nothing is uploaded.

It starts with a 10 µm cloud droplet in air at 550 nm (size parameter 114), where the glory and rainbow ripples show in the angular plot. The examples also include a 20 nm gold nanoparticle in water (the plasmon peak near 520 nm), a polystyrene bead, a soot particle and a lognormal sulfate aerosol with extinction coefficient and mass extinction efficiency. For where the light goes next, see [[beam-propagation]] and [[photon-transport]]; for the optical constants themselves, [[dielectric-function]].

## How to use it

1. Pick an example or type a radius, the wavelength in vacuum (nm) and the medium index. Give the sphere's n and k, or choose "Table" and paste or open lines of wavelength (nm), n, k.
2. Read the facts: size parameter, efficiencies, cross sections, asymmetry and albedo. The check line compares with the Rayleigh limit for small spheres or the extinction paradox for large ones.
3. For a cloud of particles choose Lognormal or Normal sizes. The radius above becomes the median (lognormal) or mean (normal). Add particles per cm³ for the extinction coefficient, and a density for the mass extinction efficiency.
4. Scan against wavelength or radius to get Qext, Qsca, Qabs, g and the albedo, then download the table as CSV or the figures as PNG, PDF or Word.

## What each setting does

- **Radius and wavelength** set the size parameter x = 2π r n_med / λ. Only x and the relative index m = n / n_med matter for the efficiencies; the cross sections also need r.
- **Sphere n and k**: n is the ordinary refractive index and k the absorption (n + ik, with k of 0 or more). A table gives n(λ) and k(λ) by linear interpolation; the tool refuses wavelengths outside it rather than guess.
- **Sizes**: a lognormal number distribution is Gaussian in ln r with geometric standard deviation σg; the average is over 9 widths of ln r with enough points to resolve the ripple.
- **Efficiency vs cross section**: Q = σ / (π r²). For a distribution the mean Q is the averaged σ divided by π times the mean r².

## How it works

The coefficients a_n and b_n come from the Riccati-Bessel functions of x and of m x. The logarithmic derivative of m x is found by downward recurrence from a start well above the last term, which is stable; the Riccati-Bessel functions are found by upward recurrence while n is below x and by a downward continued fraction beyond, so large spheres stay accurate. The number of terms is x + 4 x^(1/3) + 2 (Wiscombe 1980). Then Qext = (2/x²) Σ (2n+1) Re(a_n + b_n), Qsca = (2/x²) Σ (2n+1)(|a_n|² + |b_n|²), Qback = |Σ (2n+1)(−1)^n (a_n − b_n)|² / x², and g follows from the cross terms between neighbouring orders. S1 and S2 use the angular functions π_n and τ_n. The unpolarised phase function is 2(|S1|² + |S2|²) / (x² Qsca), whose average over the sphere is 1.

## Worked example

A sphere of index 1.5 with x = 1 (a 0.16 µm bead at 1 µm light in air) gives Qext = Qsca = 0.2151, Qback = 0.1866 and g = 0.1989. At x = 0.1 the same sphere gives Qsca = 2.308 × 10⁻⁵, the Rayleigh value (8/3) x⁴ ((m² − 1)/(m² + 2))² to 0.1 %. A droplet of index 1.333 at x = 10 gives Qext = 2.158 and g = 0.706. Soot-like material with m = 1.75 + 0.63i at x = 1 gives Qext = 1.861, Qsca = 0.561 and so an albedo of 0.30. These values equal miepython's to better than 10⁻⁷.

## How the maths was checked

The test script compares eleven (m, x) cases from x = 0.01 to 114 with miepython 3.4 and with an independent implementation from spherical Bessel functions in scipy; S1 and S2 at five angles; the integral of the phase function against Qsca and g; a 4000-point numpy lognormal average against the tool's own quadrature; the Rayleigh limit; Qext tending to 2; and energy conservation (Qabs = 0 when k = 0).

## Limits

- Not MiePlot: no coated or multilayer spheres, no cluster or fractal aggregates, no non-spherical particles (use a T-matrix code), no polarisation maps in 2D, no rainbow ray-by-ray analysis.
- Gold's table here is rounded and approximate, for illustration. For real work paste measured optical constants for your material.
- Size parameter is limited to 20 000. Single scattering only: dense clouds need multiple scattering ([[photon-transport]]).
- A size distribution is averaged with equal weight in ln r (lognormal) or r (normal); other distributions can be built by running the scan and weighting the CSV yourself.

## FAQs

**What is the extinction paradox?** A large sphere removes twice the light that falls on it: Qext → 2, because the shadow behind it must be made by removing the light by absorption or scattering plus an equal amount of diffraction around the edge.

**Why is Qext sometimes above 2?** At moderate x, interference gives a broad maximum (about 4 for a droplet near x = 6); it settles to 2 with a ripple.

**Which sign of k does it use?** n + ik with k of 0 or more (time dependence exp(−iωt), as Bohren and Huffman). miepython writes n − ik; flip the sign when comparing.

**How do I get the aerosol optical depth?** Multiply the extinction coefficient by the path length, or use the extinction per particle times the column number.

**Why does the gold peak sit at 520 nm?** The dipole resonance of a small metal sphere occurs where Re ε ≈ −2 ε_medium; in water that is near 520 nm for gold.
