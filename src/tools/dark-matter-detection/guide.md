---
name: Dark matter detection
num: 4050
shelf: science
code: T1750
section: nuclear-and-particle-physics
title: "Dark matter detection: WIMP recoil spectra, event rates and exclusion limits online"
seoTitle: "WIMP direct detection calculator: spectra and limits"
seoDescription: "Free WIMP direct detection calculator: recoil spectra with the Helm form factor, event rates for xenon, argon and germanium, annual modulation and limits."
summary: "Work out what a dark matter detector should see: the recoil energy spectrum of WIMPs on xenon, argon, germanium, silicon, sodium iodide or tungstate, event rates in a window, annual modulation, and the cross-section limit that a given exposure and event count would set."
status: live
ads: true
order: 4050
icon: curve
works: offline
updated: 2026-12-08
related: [relativistic-kinematics, nuclear-levels, invariant-mass, galactic-orbits, upper-limits, counting-statistics]
sources:
  - "Lewin, J. D. and Smith, P. F. (1996), Astropart. Phys. 6, 87: spin-independent rate, kinematics and the Helm form factor with s = 0.9 fm, a = 0.52 fm, c = 1.23 A^(1/3) - 0.60 fm."
  - "McCabe, C. (2010), Phys. Rev. D 82, 023530: closed form of the velocity integral for the truncated Maxwell-Boltzmann halo. Halo model: the older standard values (v0 = 220 km/s, Sun at 232 km/s) are the tool's defaults; Baxter et al. (2021), Eur. Phys. J. C 81, 907 (arXiv 2105.00599) recommend v0 = 238 km/s (Sun at 250.2 km/s), escape speed 544 km/s, density 0.3 GeV/cm^3 and Earth's orbital speed 29.8 km/s, loadable with one button."
  - "Poisson upper limits with a known background: Helene, O. (1983), Nucl. Instrum. Meth. 212, 319; Read, A. L. (2002), J. Phys. G 28, 2693 (CLs)."
  - "Checked in tests/research2/dark-matter-detection.mjs against scipy: two-dimensional numerical integration of the halo distribution, a separate numpy implementation of dR/dE with the Helm form factor from spherical Bessel functions, scipy quad for window rates, and chi-square and brentq for the Poisson limits."
flow:
  - { icon: sliders, label: "WIMP" }
  - { icon: curve, label: "Spectrum" }
  - { icon: check, label: "Limit" }
---

## What it does

If dark matter is made of weakly interacting massive particles (WIMPs), a few of them should hit an atomic nucleus in a detector each year and give it a kick of a few keV. Experiments built deep underground look for those recoils in tonnes of liquid xenon or argon, germanium crystals or sodium iodide. This page calculates what the particle physics and the galaxy predict: the spectrum of recoil energies, how many events to expect in a window, how the rate changes through the year because the Earth moves, and the limit on the cross section that a result would set. It covers the everyday jobs people open codes such as DDCalc or WIMpy for in a first estimate: the standard spin-independent rate with the standard halo model, for a single target and a flat efficiency.

Pick an example or type your own mass, cross section, target and energy window, then read the expected number of events, the spectrum on 2 June and 2 December, the yearly swing, and a limit curve for the exposure you give. For the kinematics behind it, see [[relativistic-kinematics]] and [[invariant-mass]]; for what to do with a count of events, see [[upper-limits]] and [[counting-statistics]].

## How to use it

1. Choose an **Example**, such as "100 GeV WIMP on xenon" or "5 GeV light WIMP on germanium".
2. Change the **WIMP mass**, the **cross section per nucleon** (spin-independent, in cm², for example 1e-45), the **target**, the **recoil window** and the **exposure** in tonne-years.
3. Read the big number (signal events expected) and the facts: the rate per tonne-year, the highest possible recoil, the size and phase of the annual modulation, and the limit for the events you say you saw.
4. Open **Halo model and counting (advanced)** to change the density, speeds, the number of events seen, the expected background and the confidence level.
5. Copy the result, download the spectrum as CSV, or save the figures as an image, PDF or Word file.

## What each setting does

- **WIMP mass**: lighter WIMPs give smaller kicks, so the spectrum falls faster and may sit below the detector threshold; the rate follows 1/mass at fixed cross section.
- **Cross section σ**: the spin-independent WIMP-nucleon cross section, as the experiments quote it. The rate is scaled by A² (A = number of nucleons), so heavy nuclei like xenon are favoured.
- **Target**: xenon, argon, germanium, silicon, sodium iodide or calcium tungstate. Compounds add the rates of their nuclei, weighted by mass share.
- **Window and efficiency**: only recoils inside the window are counted, multiplied by a flat efficiency.
- **Events seen and background**: with 0 and 0 you get the usual 90% limit of 2.3 events. A background raises the bar for the limit.

## The method

For a WIMP of mass m on a nucleus of mass m_N, the rate per kilogram is dR/dE = (ρ/m) · σ₀ F²(E) / (2 μ²) · η(v_min), with σ₀ = σ_n A² (μ/μ_n)², reduced masses μ and μ_n, the Helm form factor F, and v_min = √(m_N E / (2 μ²)) the slowest WIMP that can give a recoil E. η is the average of 1/v over WIMPs faster than v_min, for the Maxwell-Boltzmann halo cut at the escape speed and seen from the moving Earth, and it has a closed form with error functions. The Earth's speed through the halo is 232 + 29.8 × 0.49 × cos(2π (t − 2 June)/365.25) km/s. Window counts add up the spectrum with Simpson's rule on a log grid.

## Worked example

A 100 GeV WIMP with σ = 10⁻⁴⁵ cm² on xenon, counted from 3 to 50 keV for one tonne-year at 100% efficiency, gives 198 events a year on average (0.00054 per kg per day). The highest possible recoil is 344 keV. The slowest WIMP that can give 10 keV has v_min = 135 km/s, and the Helm form factor at that recoil is 0.78. The rate is 1% lower on 2 June than on 2 December in this window: below roughly 25 keV the modulation phase flips (December becomes the peak), and above that the June peak returns. With 0 events and no background the 90% limit at this mass is σ < 1.2 × 10⁻⁴⁷ cm². Five tonne-years give a best limit of about 1.6 × 10⁻⁴⁸ cm² at around 45 GeV in the same window.

## Limits

This is the simple textbook calculation. The research packages also handle spin-dependent and effective-operator interactions, isotope mixtures, detector resolution and energy-dependent efficiency, light yield or ionisation conversions, the neutrino background ("fog"), other halo shapes and uncertainties from the halo parameters, and full likelihood limits that use each event's energy. The limit here is a counting limit (events in a window), which is weaker than a likelihood fit. The mean A is used per element rather than every isotope. The numbers are not a substitute for an experiment's published limits.

## FAQs

**Why does the rate change through the year?** The Sun moves through the halo and the Earth's orbit adds or subtracts about 15 km/s. At low energy the effect reverses because only fast WIMPs reach high recoils, but slow ones dominate low recoils.

**Why does xenon beat argon at high mass?** A² enhancement: a larger nucleus has a bigger coherent cross section. Argon wins when the WIMP is light and recoils must be big enough to see.

**What is the neutrino fog?** Solar and atmospheric neutrinos also scatter coherently off nuclei and look like WIMPs, so below a certain cross section a detector cannot tell them apart by counting. This page does not model it.

**Is 0.3 GeV/cm³ right?** It is the convention used for comparing experiments; measurements range from about 0.2 to 0.6 GeV/cm³. Change it in the advanced settings.
