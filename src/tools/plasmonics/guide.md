---
name: Plasmonics
num: 4341
shelf: science
code: T2023
section: optics-and-photonics
title: "Plasmonics: surface plasmon resonance, SPR angle and LSPR calculator"
summary: "Gold and silver permittivity, surface plasmon propagation length, Kretschmann and Otto SPR reflectance and sensor sensitivity, and the colour of metal nanoparticles (spheres, rods, discs), all in your browser."
status: live
ads: true
order: 4341
icon: wave
works: offline
updated: 2026-12-08
seoTitle: "Plasmonics calculator: SPR, SPP and LSPR online"
related: [dielectric-function, mie-scattering, thin-film-coating, photonic-bands]
sources:
  - "Rakic, Djurisic, Elazar and Majewski (1998), Optical properties of metallic films for vertical-cavity optoelectronic devices, Applied Optics 37, 5271: Lorentz-Drude parameters for Au, Ag, Cu and Al (numbers read from the Meep materials library and checked against the tabulated Rakic gold n, k of refractiveindex.info)."
  - "Raether (1988), Surface Plasmons on Smooth and Rough Surfaces and on Gratings, Springer; Maier (2007), Plasmonics: Fundamentals and Applications, Springer: SPP dispersion, Kretschmann and Otto geometries, quasistatic particle polarisability. Transfer-matrix reflectance after Born and Wolf, Principles of Optics. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick metal" }
  - { icon: wave, label: "Plasmon" }
  - { icon: curve, label: "Sensor" }
  - { icon: target, label: "Particle" }
---

## What it does

This tool does the everyday jobs people open a plasmonics code or a thin-film package for, without installing anything. It starts from the permittivity of a metal (gold, silver, copper, aluminium from the published Rakic fits, or a Drude metal you describe) and gives you four things:

- the **surface plasmon polariton (SPP)** on a flat metal surface: its effective index, wavelength, how far it travels and how deep its field reaches;
- the **reflectance of a prism-coupled sensor** in the Kretschmann or Otto set-up, worked out by the transfer-matrix method, with the **resonance angle**, dip depth and width, and how far the angle shifts when the sample's refractive index changes (the sensor's sensitivity);
- the best film thickness for the deepest dip;
- the colour of **metal nanoparticles** (localised plasmon resonance, LSPR): extinction, scattering and absorption of spheres, rods and discs in the small-particle (quasistatic) limit, with peak positions and sensitivity in nm per refractive index unit.

Every number comes with a one-line meaning, you can copy it, and the curves download as CSV, PNG, PDF or Word. For the full wave solution of larger spheres use [[mie-scattering]]; to fit or build the metal's permittivity from your own data use [[dielectric-function]]; for non-metal films see [[thin-film-coating]].

## How to use it

1. Pick an example, or choose a metal and a wavelength. The permittivity, its plot and the SPP numbers appear straight away.
2. In the sensor card, choose Kretschmann (prism, thin metal film, sample) or Otto (prism, small gap, thick metal), then set the prism index, film thickness or gap, and the sample index. The dip in the reflectance curve is the resonance.
3. Type a small change in sample index to see the dip move. The ratio is the sensitivity in degrees per refractive index unit.
4. In the particle card choose a sphere, rod or disc, its size and the surrounding medium. Read the peak wavelength and the sensitivity.

## What each setting does

- **Metal**: the built-in fits are valid from about 100 nm to 6 µm. "Your own Drude metal" uses ε = ε∞ − ħωp² / (E(E + iħγ)).
- **Wavelength**: the vacuum wavelength of the light in the sensor and SPP numbers.
- **Prism index**: glass such as BK7 is 1.515 at 633 nm. The critical angle is where total internal reflection begins.
- **Film thickness / gap**: metal film for Kretschmann; air or sample gap for Otto.
- **Coating**: an optional dielectric layer on the metal, such as a biomolecule layer.
- **Aspect ratio**: long over short for a rod, wide over thick for a disc. The size is the radius of the sphere of the same volume, so shapes are compared at equal metal volume.
- **Extra damping**: widens the peak, a stand-in for surface scattering in particles of a few nanometres.

## The method

The metal's permittivity is the Lorentz-Drude sum of Rakic et al. (1998): a free-electron term 1 − f0 Ωp² / (E(E + iΓ0)) plus Lorentz terms. A flat interface carries a plasmon of wavevector k = k0 √(εm εd / (εm + εd)); its imaginary part gives the propagation length L = 1 / (2 Im k). The prism sensor reflectance is the Airy recursion over the layers with p-polarised Fresnel coefficients. A small ellipsoid has the polarisability α = V (ε − εm) / (εm + L (ε − εm)), where L is its depolarisation factor along the field (1/3 for a sphere); the cross sections are σext = k Im α (in suitable units) and σsca = k⁴ |α|² / 6π, and the peak sits near Re ε = −εm (1 − L) / L, the Fröhlich condition.

## Worked example

Gold at 633 nm has ε = −9.811 + 1.964i. A 50 nm gold film on a BK7 prism (n = 1.515) with water (n = 1.33) shows its reflectance dip at 74.33°, with lowest reflectance 0.088 and a width of 9.2°. Raising the water index to 1.335 moves the dip to 75.16°, a shift of 0.82°, or 164 degrees per refractive index unit. The deepest dip for this wavelength comes at about 42 nm of gold. These values match an independent characteristic-matrix calculation in numpy. For silver at 633 nm facing air, ε = −14.49 + 1.095i, the SPP has effective index 1.0362, wavelength 611 nm and travels about 17.5 µm.

A 10 nm gold sphere in water (n = 1.333) peaks at 517.7 nm. A gold rod of aspect ratio 3 at the same volume has a longitudinal peak near 712 nm and a transverse one near 493 nm.

## Limits

This is a basics tool. It does not do full-wave solvers (FDTD, BEM, DDA) for arbitrary shapes, particles above about 40 nm radius (retardation and multipoles; use Mie for spheres), coupled particles, or nonlocal and quantum effects. Built-in permittivities are fits to bulk or thick-film data; your film may differ, so check it against your own measurement. Thin-film SPR sensors usually also need a layer of chromium or titanium, which you can represent as a second metal in a dedicated thin-film tool.

## FAQs

**Why is there no dip with silver or aluminium in some set-ups?** Check the critical angle and the film thickness: a film that is too thick or thin gives a shallow dip. The thickness plot shows the best value.

**Which sign convention is used?** Fields go as exp(−iωt), so loss means a positive imaginary part of ε.

**Why does the particle peak not sit exactly on the Fröhlich wavelength?** Because the imaginary part of ε is not zero, and for gold the interband absorption pulls the peak.

**Is my data sent anywhere?** No. Everything is computed in your browser and works offline.
