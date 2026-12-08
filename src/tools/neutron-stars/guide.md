---
name: Neutron stars
num: 4242
shelf: science
code: T1942
section: stellar-astrophysics
title: "Neutron star calculator: TOV mass-radius curve, maximum mass and tidal deformability online"
seoTitle: "Neutron star TOV solver: mass-radius, free online"
seoDescription: "Solve the TOV equations for polytropic or piecewise-polytropic neutron stars: mass-radius curve, maximum mass, tidal Love number and deformability."
summary: "Solve the Tolman-Oppenheimer-Volkoff equations for a neutron star equation of state: draw the mass-radius curve, find the maximum mass and compactness, and compute the tidal Love number and deformability, alone or for a binary."
status: live
ads: true
order: 4242
icon: sliders
works: offline
updated: 2026-12-08
related: [stellar-structure, kerr-orbits, schwarzschild-orbits, pulsar-timing]
sources:
  - "Tolman, R. C. (1939), Phys. Rev. 55, 364; Oppenheimer, J. R. and Volkoff, G. M. (1939), Phys. Rev. 55, 374. Hinderer, T. (2008), ApJ 677, 1216 (erratum ApJ 697, 964, 2009) and Hinderer, T., Lackey, B. D., Lang, R. N. and Read, J. S. (2010), Phys. Rev. D 81, 123016 (Love number). Read, J. S., Lackey, B. D., Owen, B. J. and Friedman, J. L. (2009), Phys. Rev. D 79, 124032 (piecewise polytropes, SLy crust, Tables II and III). Flanagan, E. E. and Hinderer, T. (2008), Phys. Rev. D 77, 021502 (binary deformability). The closed form for k2 follows Yagi and Yunes (2013), Phys. Rep. 681, 1, Eq. 53. Chen, T.-S., Zhou, X.-D. and Zhang, K. (2026), arXiv:2607.00070 (two-power-law equation of state, Tables 3 and A5). Constants: CODATA 2022 and the IAU nominal solar mass parameter."
  - "Checked in tests/research2/neutron-stars.mjs against an independent scipy DOP853 solver (masses, radii, Love numbers), the Newtonian n = 1 polytrope, quadrature of the neutron Fermi sea and the tabulated maximum masses and R(1.4) of Read et al."
flow:
  - { icon: sliders, label: "Pick EOS" }
  - { icon: curve, label: "Solve" }
  - { icon: check, label: "Read" }
---

## What it does

A neutron star is held up against its own gravity by the pressure of matter at several times nuclear density, and general relativity matters: the **Tolman-Oppenheimer-Volkoff (TOV)** equations give the pressure and enclosed mass from the centre out, once an **equation of state** (EOS, pressure against energy density) is chosen. This tool solves them for seven choices: the three-piece polytropic fits of Read and others to the realistic SLy, AP4 and MS1 equations (joined to a crust), your own piecewise polytrope, a single polytrope P = K ρ^Γ, a two-power-law form ε = a₁P^Γ₁ + a₂P^Γ₂ used in recent fits to observations, and the ideal neutron gas of the original 1939 calculation. For each central density it returns the mass, radius and compactness, then the **tidal Love number k₂** and the dimensionless **tidal deformability** Λ = (2/3) k₂ C⁻⁵, the quantity gravitational-wave detectors measure in a neutron-star merger. It is the first-look job people otherwise do with a small TOV script or a solver such as the ones in LALSuite. Everything runs in your browser in a background worker and nothing is uploaded.

You get the mass-radius curve with its stable and unstable parts, the maximum mass, Λ against mass, the interior profile of a star of the mass you pick, and a binary card that gives Λ₁, Λ₂ and the combined Λ̃ of two masses. For the Newtonian stars that this limits to see [[stellar-structure]]; for orbits around compact objects [[schwarzschild-orbits]] and [[kerr-orbits]]; for the pulsars themselves [[pulsar-timing]].

## How to use it

1. Pick an example equation of state. For your own, choose "Piecewise polytrope" and set log p₁ and Γ₁ to Γ₃, or choose "Polytrope" and set Γ and the pressure at 5×10¹⁴ g/cm³.
2. Set the range of central densities for the scan (the default covers the whole stable branch) and the mass of the star to look at, then press Compute.
3. Read the maximum mass and the 1.4 M☉ numbers at the top, the plots, and the table.
4. In the binary card enter two masses for Λ̃.
5. Download the scan as CSV, the plots as PNG or SVG, or a PNG, PDF or Word report.

## What each setting does

- **Equation of state**: realistic fits give R(1.4) of 11 to 15 km; a stiffer EOS (larger Γ at high density) gives larger radii and a higher maximum mass.
- **Γ and log p₁**: for the piecewise EOS, p₁ is the pressure at 10^14.7 g/cm³; Γ₁ applies from the crust up to 10^14.7 g/cm³, Γ₂ from there to 10^15 g/cm³ and Γ₃ above that. The SLy crust is used at low density.
- **Central density range**: stars at the low end are near the crust-core transition and are unusual; the stable branch ends at the maximum mass.
- **Star of mass**: solves the stable star of that mass and shows its interior.

## The method

With G = c = 1, dm/dr = 4πr²ε and dP/dr = −(ε + P)(m + 4πr³P) / (r(r − 2m)), integrated from the centre with an adaptive Runge-Kutta (Dormand-Prince) step until the pressure drops to the surface value (10⁻¹⁴ of the central pressure, or a density of 10⁶ g/cm³ for the crust fits). The Love number comes from y(r) = r H′/H with the equation r y′ = −y² − y e^λ [1 + 4πr²(P − ε)] − r²Q, where Q = 4π e^λ (5ε + 9P + (ε + P) dε/dP) − 6e^λ/r² − (ν′)², y(0) = 2 and e^λ = (1 − 2m/r)⁻¹; k₂ is then a closed function of y(R) and C = M/R (Hinderer 2008). For C < 0.03 an exact series replaces the closed form, which loses digits there. The maximum mass is refined by golden-section search on central density. For two stars, Λ̃ = (16/13) [(m₁ + 12m₂) m₁⁴ Λ₁ + (m₂ + 12m₁) m₂⁴ Λ₂] / (m₁ + m₂)⁵.

## Worked example

For the SLy fit the maximum mass is 2.048 M☉ at R = 9.97 km, and a 1.4 M☉ star has R = 11.70 km, k₂ = 0.0763 and Λ = 296. Read et al. list 2.049 and 11.736 km for the tabulated SLy equation of state; the same comparison gives 2.188 and 11.32 km for AP4 (tabulated 2.213 and 11.428) and 2.753 and 14.92 km for MS1 (2.767 and 14.918). The two-power-law best-fit model of Chen, Zhou and Zhang (2026) is reproduced to their printed precision: maximum mass 2.444 M☉, R(1.4) = 11.329 km, Λ(1.4) = 514 (they quote 512.1) and compactness 0.182. The ideal neutron gas gives a maximum mass of 0.710 M☉ at R = 9.16 km, the Oppenheimer-Volkoff result of about 0.71. A Γ = 2 polytrope in the weak-field limit has R = √(πK/2G) = 15.34 km whatever its mass, and k₂ → (15 − π²)/(2π²) = 0.2599; the solver gives 15.3386 km and 0.25970 at C = 10⁻⁴. All mass, radius and Love-number values equal an independent scipy solver to 10⁻⁵ or better.

## Limits

Cold, non-rotating, spherical, catalysed matter with a one-parameter EOS. It has no rotation (moment of inertia, Kepler limit), no magnetic fields or superfluids, no hyperons or phase transitions unless you build them into the Γ values, no dynamical tides or elastic crust, and no tabulated EOS files. The piecewise fits describe the real equations of state only to about a percent in M_max and R(1.4). For an equation of state whose energy density falls slowly towards the surface (ε ∝ P^0.19 in the two-power-law fit), Λ depends on where the integration is stopped; at 10⁻¹⁴ of the central pressure it is converged to about 0.4 %. Λ ignores the small density discontinuity correction, which these equations of state do not need because their surface density is zero.

## FAQs

**Why is the radius of a low-mass star so large in the Fermi-gas case?** A free neutron gas is very soft, so nothing stops a low-mass star from being extended and nearly Newtonian.

**What is compactness?** C = GM/(Rc²). It is below 4/9 for any star (Buchdahl) and about 0.15 to 0.3 for neutron stars.

**Which stars are stable?** Those on the rising part of the mass-radius curve, up to the maximum mass; the dashed part beyond is unstable.

**Is anything stored?** No. Everything stays in this tab.
