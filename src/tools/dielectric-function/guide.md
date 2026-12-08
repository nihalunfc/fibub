---
name: Dielectric function
num: 3610
shelf: science
code: T1386
section: optics-and-photonics
title: "Dielectric function calculator: Drude, Lorentz and Tauc-Lorentz, n and k, reflectance, Kramers-Kronig fit"
summary: "Build a dielectric function from Drude, Lorentz, Tauc-Lorentz, Cauchy and Sellmeier parts. Get n, k, absorption, reflectance and film transmittance, fit measured spectra with bounds, and turn a reflectance into n and k by Kramers-Kronig."
status: live
ads: true
order: 3610
icon: sliders
works: offline
updated: 2026-12-07
related: [fdtd-simulator, thin-film-coating, sellmeier-fitter, polarisation-calculator, tauc-plot, curve-fitter, mie-scattering, plasmonics]
sources:
  - "Drude and Lorentz models: Dressel and Gruner, Electrodynamics of Solids (Cambridge University Press, 2002); Fox, Optical Properties of Solids (Oxford, 2010). Tauc-Lorentz: Jellison and Modine (1996), Applied Physics Letters 69, 371 (erratum 69, 2137)."
  - "Kramers-Kronig analysis of reflectance: Lucarini, Saarinen, Peiponen and Vartiainen, Kramers-Kronig Relations in Optical Materials Research (Springer, 2005); extrapolations after Dressel and Gruner, chapter 4. Transfer matrix for films: Born and Wolf, Principles of Optics (7th ed.), section 1.6. Sum rule: Dressel and Gruner section 5.2."
  - "Checked against numpy complex arithmetic, an independent Airy-sum film formula, scipy.integrate.quad principal values for Tauc-Lorentz, the analytic Lorentz oscillator, the exact sum rule and the fdtd-simulator transfer matrix (tests/research2/dielectric-function.mjs)."
flow:
  - { icon: sliders, label: "Build model" }
  - { icon: curve, label: "See n, k, R" }
  - { icon: wave, label: "Fit data" }
  - { icon: check, label: "KK analysis" }
---

## What it does

The dielectric function ε(ω) = ε₁ + iε₂ says how a material answers light of every colour: ε₁ is how strongly it polarises, ε₂ how much light it swallows. From it come the refractive index n and extinction coefficient k (N = n + ik = √ε), the absorption coefficient, the reflectance of a polished surface and the transmittance of a thin film. This tool does the everyday jobs people open RefFIT for: build ε(ω) from standard parts, see every optical quantity at once, fit the parts to a measured spectrum, and run a Kramers-Kronig analysis on a reflectance. No installation; your data never leaves the page.

The parts you can add are Drude (free carriers in a metal or doped semiconductor), Lorentz oscillators (bound electrons, phonons, excitons), Tauc-Lorentz (amorphous semiconductors with a gap), and the transparent-material forms Cauchy and Sellmeier. They add up, on top of a constant ε∞. To fit transparent glass over the visible alone, see [[sellmeier-fitter]]; to check a coating design layer by layer, try [[thin-film-coating]] and [[fdtd-simulator]].

## How to use it

1. Pick an example (a metal, an infrared phonon, an amorphous semiconductor film, fused silica) or start blank and add parts. Edit any value; the plots update as you type.
2. Choose the unit (eV, cm⁻¹, nm or THz) and the range. The unit for ωp, γ and the other frequency-type values has its own box (eV, THz, rad/s or cm⁻¹; see "Which unit is your paper using?" below). Set an angle and polarisation for oblique incidence; tick "Thin film on a substrate" to get R, T and absorption of a film.
3. To fit: paste a table (x, then R, T, ε₁ and ε₂, or n and k), tick "Fit" on the values that may move, set their min and max, and press Fit. "Make example data from the model" shows how it works with 1 % noise.
4. For Kramers-Kronig: paste x and R, choose the extensions below and above your data, press Transform to get the phase, n, k, ε₁ and ε₂.

## What each setting does

- **ε∞** is the constant from all absorption above your range. It moves the plasma edge: a Drude metal's ε₁ crosses zero at ωp/√ε∞.
- **Drude ωp, γ**: plasma frequency and scattering rate. ε = −ωp² / (ω² + iγω).
- **Lorentz Ωp, ω0, γ**: strength, centre and width. ε = Ωp² / (ω0² − ω² − iγω). Its low-frequency value is Ωp²/ω0².
- **Tauc-Lorentz A, E0, C, Eg**: ε₂ is zero below the gap Eg and follows a Lorentz peak above it; ε₁ is computed from ε₂ by the Kramers-Kronig integral, so it is causal by construction.
- **Cauchy, Sellmeier** add n² − 1 for a transparent material; keep ε∞ at 1 when you use them.
- **Angle and polarisation**: s light has its electric field along the surface, p light in the plane of incidence. Unpolarised is their average.
- **Fit min and max**: a fitted value is kept inside these limits at every step, so a width can never become negative.
- **Relative errors**: weights every point by 1/|value|, useful when R spans orders of magnitude.

## Which unit is your paper using?

The Drude parameters ωp and γ are typed in eV, but papers quote them in eV, THz, rad/s or cm⁻¹, and often leave the unit out. Use the **unit for frequency-type values** box above the parts: pick the paper's unit, type its numbers as printed, and every label, table and fitted result then shows that unit. Inside, the tool always works in eV. The four conversion factors, per 1 eV:

- **241.799 THz** (the ordinary frequency ν = E/h, "cycles per second")
- **1.51927 × 10¹⁵ rad/s** (the angular frequency ω = 2πν, which is exactly 2π times the THz number)
- **8065.54 cm⁻¹** (wavenumber, 1/λ)
- **1239.84 / λ(nm)** for the wavelength

Traps to watch: some papers write "THz" or "rad/ps" for ω (angular, 2π larger); γ is sometimes quoted as a scattering time τ = ħ/γ in femtoseconds (γ = 0.02 eV is τ = 32.9 fs); and "cm⁻¹" values around 10⁴ to 10⁵ for ωp mean a metal, not a phonon. For example ωp = 9 eV is 2176 THz = 1.367 × 10¹⁶ rad/s = 72 590 cm⁻¹. In code the converters are exported as `evToTHz`, `thzToEv`, `evToRadPerS`, `radPerSToEv`, `evToWavenumber`, `wavenumberToEv`, and `energyFromUnit(x, 'eV' | 'THz' | 'rad/s' | 'cm-1')` / `energyToUnit`.

## Carrier density from a printed plasma frequency

"A paper printed ωp: what carrier density is that?" The plasma frequency is ωp² = n e² / (ε₀ m* mₑ), so n = ε₀ m* mₑ ωp² / e². In code, `densityFromPlasma(omegaP_eV, effectiveMass, epsInf)` gives n in m⁻³ (divide by 10⁶ for cm⁻³), and `plasmaFromDensity(n, mStar, epsInf)` is its inverse; `massFromPlasmaAndDensity` solves for m* when the density is known. With the default epsInf = 1 the number is the bare Drude ωp that you type into the tool; if the paper printed the *screened* plasma frequency (where ε₁ crosses zero), pass the background ε∞ as the third argument. Examples computed from the physical constants: ωp = 9 eV and m* = mₑ gives n = 5.874 × 10²⁸ m⁻³ (5.87 × 10²² cm⁻³); a screened ωp of 2.5 eV with m* = 0.3 mₑ and ε∞ = 4 gives 5.439 × 10²⁷ m⁻³. The tool shows the first one under "Plasma frequency ωp". (The sum-rule constant used here was corrected from 4.6176 to 4.61706 × 10²⁶ m⁻³ per eV², a 0.012 % change, to match the exact constants.)

## D.c. resistivity: the four-probe check

Matching a four-probe resistivity is the standard sanity check on a Drude fit. As ω goes to zero the Drude conductivity tends to σ_dc = ε₀ ωp² / γ (with ωp and γ in rad/s), so ρ = γ / (ε₀ ωp²). `rhoDC(model)` returns it in ohm metres and `rhoDCMicroOhmCm(model)` in µΩ·cm, adding every Drude part in parallel (Lorentz and other bound parts do not conduct at d.c.); the tool shows it as "d.c. resistivity from the Drude part". The older recipe, `rhoDC(model, 'recipe')`, evaluates σ₁ (`sigma1`, in Ω⁻¹cm⁻¹) at a deliberately tiny photon energy (one thousandth of the smallest γ) and inverts it; it agrees with the analytic value to 1 part in 10⁶ (checked in the tests, which pin better than 1 in 10⁴).

Worked example: ωp = 9 eV and γ = 0.02 eV give ρ = 1.836 µΩ·cm (σ = 5.45 × 10⁷ S/m), which is the order of magnitude of a good room-temperature metal such as silver, copper or gold; γ = 0.07 eV gives 6.42 µΩ·cm, a poorer conductor. If your fit gives a resistivity far from the four-probe value, the Drude part is probably absorbing something else (a low-energy interband band) or the units are wrong by 2π or 10³.

## How it works

Time dependence is exp(−iωt), so ε₂ ≥ 0 for absorbing media. The film uses the characteristic-matrix method with a thick substrate (the back surface is ignored, so there are no extra reflections from it). Fits use Levenberg-Marquardt with each bounded value mapped to an unbounded one, so the search can never leave its box; errors come from the Jacobian at the solution, scaled by the residual. The Kramers-Kronig phase is θ(ω) = −(ω/π) P∫₀^∞ ln R(ω′)/(ω′² − ω²) dω′, evaluated with the principal value handled by subtracting the value at ω and with the infinite range mapped onto a finite one. Then N = (1 + r)/(1 − r) with r = √R e^{iθ}. The sum rule counts the electrons that respond up to an energy: n_eff = (2ε₀mₑ/πħ²)∫E ε₂ dE.

## Worked example

Take ε∞ = 4 and one Drude part with ωp = 9 eV and γ = 0.02 eV. Then ε₁ = 4 − 81/E² (nearly), so it crosses zero at E = 9/√4 = 4.5 eV, the screened plasma edge. At 3 eV, ε = −5 + 0.06i, so N = 0.013 + 2.236i and R = 0.991: a good mirror. At 4.5 eV, N = 0.094 + 0.094i and R = 0.69, already falling; the reflectance reaches its minimum where ε₁ = 1, at ωp/√(ε∞ − 1) = 5.196 eV, where R is below 10⁻⁴. At 6 eV, ε = 1.75 + 0.0075i, n = 1.32, and R is 0.019 at normal incidence. At 45° the p reflectance is only 0.0026 while s is 0.051, since 6 eV is near the Brewster angle. All of these were checked with numpy complex arithmetic.

## How the maths was checked

The test file compares ε, R, α and oblique R with numpy complex arithmetic, the film with an independent Airy-sum formula for s and p, the Tauc-Lorentz ε₁ with scipy's principal-value integral, and the numerical Kramers-Kronig of a Lorentz oscillator with its analytic ε₁. It also checks that a reflectance computed from a two-oscillator model returns the model's n and k through the transform (to 0.02), the Drude plasma edge, the sum rule (a 9 eV Drude metal counts 5.87 × 10²⁸ electrons per m³), that a fit recovers injected parameters and respects bounds, and the film transfer matrix against the fdtd-simulator one.

## Limits

- Not RefFIT: no variational (free-form) dielectric function, no Gaussian or Voigt line shapes, no multi-layer stacks beyond one film, no back-surface reflections, no anisotropic or magneto-optic tensors.
- Kramers-Kronig needs R at all frequencies; the extensions are guesses. Always test how much n and k change when you change them.
- Tauc-Lorentz uses a numerical Kramers-Kronig integral rather than the closed form, accurate to about 10⁻³ in ε₁.
- Fitting too many parts to one spectrum has several answers. Start with few parts, fix the ones you know and watch the error column.

## FAQs

**What is the difference between ε and N?** ε = N². Optics software shows n and k; solid-state physicists often quote ε₁ and ε₂ or σ₁.

**Why does ε₁ go below zero?** Free or loosely bound charge answers so strongly that it screens the field; the wave cannot enter and the surface reflects it.

**Can I enter the data in wavelength?** Yes, choose nm in the unit box; it is converted to energy using 1239.84 eV·nm.

**How do I get the plasma frequency of my sample?** Fit a Drude part to the reflectance or ε of the metal and read ωp; the sum-rule plot gives the number of carriers and the facts box the density for the effective mass of an electron.
