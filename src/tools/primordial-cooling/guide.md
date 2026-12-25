---
name: Primordial cooling
num: 4411
shelf: science
code: T2111
section: galactic-and-extragalactic-astronomy
title: "Primordial cooling: hydrogen and helium cooling function, ionisation equilibrium and t_cool vs t_ff online"
seoTitle: "Primordial gas cooling function calculator and cooling time"
summary: "Cooling function of hydrogen and helium gas in collisional ionisation equilibrium, split into excitation, ionisation, recombination, free-free and Compton cooling, with cooling time against free-fall time."
status: live
ads: true
order: 4411
icon: sliders
works: offline
updated: 2026-12-08
related: [cosmic-recombination, cooling-curves, cosmology-calculator, blackbody-calculator]
sources:
  - "Katz, N., Weinberg, D. H. and Hernquist, L. (1996), Cosmological simulations with TreeSPH, The Astrophysical Journal Supplement Series 105, 19: Tables 1 and 2 (rate fits after Black 1981 and Cen 1992), equation 23 (free-free Gaunt factor), equation 24 (Compton cooling)."
  - "Black, J. H. (1981), The physical state of primordial intergalactic clouds, Monthly Notices of the Royal Astronomical Society 197, 553; Cen, R. (1992), A hydrodynamic approach to cosmology: methodology, The Astrophysical Journal Supplement Series 78, 341."
  - "Rees, M. J. and Ostriker, J. P. (1977), Cooling, dynamics and fragmentation of massive gas clouds, Monthly Notices of the Royal Astronomical Society 179, 541 (cooling time against free-fall time); Compton cooling coefficient from the Thomson scattering energy exchange, 4 k σT a T_CMB^4 / (m_e c)."
  - "Checked against an independent scipy implementation of the same rate fits in tests/research2/primordial-cooling.mjs."
flow:
  - { icon: sliders, label: "Gas" }
  - { icon: curve, label: "Λ(T)" }
  - { icon: target, label: "t_cool" }
  - { icon: check, label: "t_cool/t_ff" }
---

## What it does

Before the first stars, the only coolants were hydrogen and helium. Whether a lump of gas could lose its heat fast enough to collapse into a galaxy depended on one number: the cooling function Λ(T), the energy radiated per second per unit volume divided by n_H². This tool gives Λ(T) for gas of hydrogen and helium in collisional ionisation equilibrium (collisions balance recombinations, no ultraviolet background), split into its parts: collisional excitation of hydrogen and ionised helium, collisional ionisation, recombination (including dielectronic), free-free emission and Compton cooling off the cosmic microwave background at any redshift. It then compares the cooling time with the free-fall time, draws the line t_cool = t_ff in the density-temperature plane and shows where your gas sits. It does the quick jobs people open Grackle or Cloudy for when they only want primordial gas: the shape of Λ(T), the ionisation fractions and the cooling criterion of Rees and Ostriker. Nothing is uploaded.

It uses the rate fits of Katz, Weinberg and Hernquist (1996) that many simulation codes still use. It leaves out metals, molecular hydrogen, photoionisation and the density dependence at very high density (the collisional-equilibrium assumption). The recombination of the universe itself is in [[cosmic-recombination]], and the age and density scale of the universe are in the [[cosmology-calculator]].

## How to use it

1. Pick a preset or type a temperature, a hydrogen number density n_H, a redshift and the helium fraction. The baryon fraction f_b says how much dark matter adds to the gravity (the default 0.156 is Planck's Ωb/Ωm).
2. The headline says whether the gas cools in time. The table gives Λ and the share of each process, the electron fraction, the cooling time, the free-fall time and the Hubble time at that redshift.
3. Read the three plots: Λ(T) by process, the ionisation fractions, and the cooling-time line in the n-T plane for your redshift and for z = 0, 5 and 20.
4. Copy the result, download Λ(T) and the ionisation fractions as CSV, the cooling plot as SVG, or a PNG, PDF or Word report.

## What each setting does

- **Temperature, density**: the state of the gas. The ionisation balance depends on temperature only (collisions balance recombinations at any density); cooling time falls as 1/n_H.
- **Redshift**: sets the CMB temperature T_CMB (1+z) for Compton cooling, which grows as (1+z)⁴, and the mean density to compare against. Gas colder than the CMB is heated by it (a negative Compton term).
- **Helium fraction Yp**: mass fraction of helium (0.245 is the big-bang value).
- **Baryon fraction**: the free-fall time uses the total density, ρ = ρ_baryon / f_b.
- **Cosmology (h, Ωm, Ωb)**: for the mean density and the Hubble time (flat, with a cosmological constant).

## The method

Equilibrium: n(H II)/n(H I) = Γ_eHI / α_HII (collisional ionisation over recombination) and the same chain for He I, He II and He III, with the dielectronic recombination added for He II. The electron density cancels from these ratios in collisional equilibrium. The cooling rates per volume are the entries of Table 1 of Katz et al. (1996): excitation of H I (7.5 × 10⁻¹⁹ e^(−118348/T) / (1 + √(T/10⁵)) n_e n_HI) and of He II, ionisation of H I, He I and He II, recombination of H II, He II and He III, dielectronic recombination and free-free emission with the Gaunt factor g_ff = 1.1 + 0.34 exp[−(5.5 − log T)²/3]. Compton cooling off the CMB is 4 k σ_T a_rad T_CMB⁴ (1+z)⁴ n_e (T − T_CMB(1+z)) / (m_e c). With T_CMB = 2.70 K this gives the 5.41 × 10⁻³⁶ of Katz et al. The cooling time is t_cool = (3/2) n k T / (n_H² Λ) with n the total particle density, the free-fall time is t_ff = √(3π / 32 G ρ). Since t_cool ∝ 1/n_H and t_ff ∝ n_H^(−1/2), the density where they match has a closed form, which draws the line.

## Worked example

Gas at 2 × 10⁴ K and n_H = 0.2 cm⁻³ at z = 10 (the first preset): hydrogen is 87 percent ionised, Λ = 1.59 × 10⁻²² erg cm³ s⁻¹ (mostly hydrogen excitation), t_cool = 0.008 Myr and t_ff = 39 Myr: the gas cools almost instantly and can collapse. Drop it to 10⁴ K and Λ falls to 5 × 10⁻²⁷, the cooling time becomes 70 Myr, longer than t_ff: with no molecules gas below about 10⁴ K simply does not cool. Cluster gas at 3.2 × 10⁷ K and n = 10⁻³ cm⁻³ at z = 0 has t_cool of about 30 Gyr against t_ff 0.56 Gyr, so it stays hot.

## Limits

- No metals (the biggest coolants above 10⁴ K in real gas) and no molecular hydrogen (which lets gas reach about 200 K in the first minihalos). Cloudy and Grackle include both, plus photoionisation and a UV background that changes ionisation at low density.
- Collisional ionisation equilibrium only: gas that cools faster than it recombines (non-equilibrium) has a different state. At high density the real fraction of excited states changes.
- The fits are good to a few tens of percent; they are not the most recent atomic data.
- Helium excitation from neutral He is left out, as in the fits.

## FAQs

**Why does Λ drop so sharply below 10⁴ K?** Cooling needs electrons energetic enough to excite hydrogen (10.2 eV), and there are almost none when the gas is neutral.

**What is the second hump around 10⁵ K?** Helium (He II excitation and He II ionisation), peaking near 8 × 10⁴ K in the fits.

**Why is the cooling time infinite sometimes?** When Compton heating from a warmer CMB wins, or the gas is neutral and cold, there is no net cooling.

**Can I add metals?** Not here; scale from a metal-cooling table or use Cloudy for that.
