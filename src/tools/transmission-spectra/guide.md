---
name: Transmission spectra
num: 4246
shelf: science
code: T1946
section: exoplanets
title: "Transmission spectra: exoplanet atmosphere, scale height and TSM online"
summary: "Build a parametric exoplanet transmission spectrum: scale height, feature size in ppm, a scattering slope, absorption bands, a grey cloud deck, TSM and ESM, and how many transits it takes to see it."
seoTitle: "Exoplanet transmission spectrum, scale height and TSM"
status: live
ads: true
order: 4246
icon: sliders
works: offline
updated: 2026-12-08
related: [transit-fitter, exoplanet-mass-calculator, transit-planner, blackbody-calculator, habitable-zone-calculator]
sources:
  - "Kempton, E. M.-R. et al. (2018), PASP 130, 114401: the Transmission and Emission Spectroscopy Metrics, their scale factors and cut-offs."
  - "Lecavelier des Etangs, A. et al. (2008), A&A 481, L83: the scattering slope, radius change of alpha H per e-fold of wavelength."
  - "Constants: CODATA 2018; nominal radii and GM values: IAU 2015 Resolution B3. Example planets are made up by fibub."
flow:
  - { icon: orbit, label: "Planet" }
  - { icon: curve, label: "Spectrum" }
  - { icon: check, label: "Detect?" }
---

## What it does

When a planet crosses its star, the starlight that passes through the planet's thin atmosphere is absorbed a little more at wavelengths where a molecule absorbs. The planet then looks slightly larger, and the transit slightly deeper, at those wavelengths. Plotting transit depth against wavelength gives a **transmission spectrum**. This tool builds one from a few physical numbers and shows how big the effect is: the **scale height** of the atmosphere, the **feature size** in parts per million, a scattering slope, absorption bands, an optional grey cloud deck, and the Transmission and Emission Spectroscopy Metrics (TSM and ESM) used to rank targets.

It covers the first-pass jobs people open a retrieval or forward-model package for: "is this feature large enough to see?" and "how many transits would I need?". It does **not** contain molecular line lists or opacity tables. Absorbers are **parametric**: you choose each band's centre, width and height in scale heights, and the page labels them that way. The photon-noise estimate then tells you how many standard deviations each band would stand out. To measure a planet's radius ratio from a light curve first, use [[transit-fitter]]; to plan when a transit occurs, [[transit-planner]]; for the planet's mass and density, [[exoplanet-mass-calculator]].

## How to use it

1. Pick a starting case, then type your planet and star: radius, mass, equilibrium temperature, mean molecular weight, the star's radius, temperature, distance and J and K magnitudes.
2. Set the atmosphere: the scattering slope, a cloud top pressure if any, and the absorbers.
3. Set the observation: wavelength range, resolving power, collecting area, efficiency, transit duration, number of transits and any noise floor.
4. Read the big line (scale height and feature size), the spectrum with error bars, the TSM and ESM, and the detection significance of each absorber. Copy the result, download the spectrum as CSV, or save a report.

## What each setting does

- **Mean molecular weight**: 2.3 for a hydrogen-helium atmosphere; much larger for water or CO₂ worlds. A larger value shrinks the scale height and every feature.
- **Scattering slope α**: the radius changes by α times H for each e-fold of wavelength. Rayleigh scattering by small particles or gas gives α = −4. Zero switches it off.
- **Pressure at the base radius**: the pressure where the radius you typed applies. Together with the **cloud top pressure** it sets how high the deck sits: ln(base pressure / cloud pressure) scale heights above the base. Bands are cut off at the deck.
- **Absorbers**: Gaussian bands with a centre, a full width at half maximum, and a height in scale heights. Typical band centres are filled in; the heights are illustrative, since real strengths depend on the abundance and temperature.
- **Efficiency**: the fraction of photons that end up counted, including throughput and detector losses. It is your assumption; the default 0.3 is a round number.
- **Noise floor**: extra scatter in ppm per transit, added in quadrature, for instrument and stellar effects.

## The method

The scale height is H = k T / (μ m_u g) with g = G M / R². One scale height of extra radius changes the depth by 2 H Rp / Rs². The effective radius at wavelength λ is Rp + H [ α ln(λ/λ_ref) + sum of band heights ], raised to at least the cloud deck with a smooth maximum. The metrics are TSM = S Rp³ Teq / (Mp Rs²) × 10^(−mJ/5), with S = 0.190, 1.26, 1.28 or 1.15 for planets under 1.5, 1.5 to 2.75, 2.75 to 4 and 4 to 10 Earth radii, and ESM = 4.29 × 10⁶ B(7.5 µm, 1.10 Teq) / B(7.5 µm, Teff) (Rp/Rs)² 10^(−mK/5), both from Kempton et al. (2018). Kempton's suggested cut-offs are TSM above 10 for planets under 1.5 Earth radii and above 90 for 1.5 to 10. Photon noise per bin uses the star's black-body flux, σ = sqrt(2/N) for N photons in the transit time, equal time out of transit, divided by the square root of the number of transits.

## Worked example

The first example is a made-up hot Jupiter: 1.3 Jupiter radii, 0.8 Jupiter masses, Teq 1400 K, μ = 2.3 around a 1.1 solar radius star. Gravity is 11.73 m/s², the scale height is 431 km, one scale height changes the depth by 137 ppm and the continuum depth is 1.475 %. A 5 H water band is then about 680 ppm tall. With 25 m², 30 % efficiency, a 3 hour transit at 50 pc around a 6000 K star, the photon noise per R = 100 bin is about 10 ppm (about 21 ppm with a 20 ppm floor), so the water band is clearly seen in one transit. The numbers are checked against numpy and scipy in `tests/research2/transmission-spectra.mjs`.

## Limits

- No radiative transfer, chemistry or line lists: it does not retrieve abundances or temperatures. Packages such as petitRADTRANS or POSEIDON do that.
- Features are Gaussians; real bands have many lines and different shapes in wide and narrow windows.
- Stellar contamination (spots and faculae), refraction and 3D effects are not modelled.
- Noise is stellar photon noise from a black body; real stars have lines, and real instruments have systematics. Use the telescope's own exposure-time calculator for proposals.
- The TSM scale factors are not defined above 10 Earth radii; the tool uses the 4 to 10 value and flags it.

## FAQs

**Why are my features so small?** A large μ or low temperature or high gravity makes H tiny. A super-Earth with a CO₂ atmosphere has a scale height of a few kilometres and features of tens of ppm.

**What does a cloud deck do?** It makes the planet opaque below its top, so bands that would reach below it are flattened. Raise the cloud pressure (lower in the atmosphere) to hide less.

**Why is the slope negative?** Shorter wavelengths scatter more, so the planet looks bigger in the blue.

**Is the planet's temperature the temperature at the transit radius?** The equilibrium temperature is a rough stand-in. Real limb temperatures differ.
