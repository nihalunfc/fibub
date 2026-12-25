---
name: Black hole thermodynamics
num: 4515
shelf: science
code: T2215
section: relativity-and-gravitation
title: "Hawking temperature and black hole entropy calculator: Kerr-Newman, evaporation time, Unruh and de Sitter"
summary: "Hawking temperature, Bekenstein-Hawking entropy and heat capacity of any Kerr-Newman black hole, with the first law and Smarr checks, the Davies point, evaporation power and lifetime, the primordial black hole mass evaporating today, and Unruh and de Sitter temperatures."
seoTitle: "Hawking temperature and black hole entropy calculator"
seoDescription: "Free black hole thermodynamics calculator: Hawking temperature, entropy, heat capacity, Kerr-Newman first law, evaporation time, Unruh and de Sitter."
status: live
ads: true
order: 4515
icon: orbit
works: offline
updated: 2026-12-08
related: [schwarzschild-orbits, kerr-orbits, blackbody-calculator, cosmology-calculator, black-hole-imager, spacetime-diagram]
sources:
  - "Hawking, S. W. (1975), Particle creation by black holes, Communications in Mathematical Physics 43, 199; Bekenstein, J. D. (1973), Black holes and entropy, Physical Review D 7, 2333; Bardeen, Carter and Hawking (1973), The four laws of black hole mechanics, CMP 31, 161; Smarr, L. (1973), PRL 30, 71."
  - "Davies, P. C. W. (1977), The thermodynamic theory of black holes, Proceedings of the Royal Society A 353, 499 (sign change of the heat capacity; a* = 0.6813 and q* = √3/2 here are computed, not typed)."
  - "Evaporation coefficient α = 4.091 × 10⁻⁵ n + 3.755 × 10⁻⁵ (n massless two-component neutrino modes, the rest photons and gravitons) and the 4.80 × 10¹⁴ g hole that evaporates in 13.7 Gyr with the full particle content: Bambeck, D. and Hiscock, W. A. (2005), Effects of nonzero neutrino masses on black hole evaporation, arXiv:gr-qc/0506050, quoting Page, D. N. (1976), Physical Review D 13, 198."
  - "Unruh, W. G. (1976), Physical Review D 14, 870; Gibbons, G. W. and Hawking, S. W. (1977), Physical Review D 15, 2738. Constants: CODATA (ħ, c, G, k_B, ε₀); solar mass from the IAU 2015 nominal GM☉ = 1.3271244 × 10²⁰ m³/s²; Planck 2018 H₀ = 67.4 km/s/Mpc and Ω_Λ = 0.6847 as defaults; CMB temperature 2.7255 K (Fixsen 2009)."
flow:
  - { icon: scale, label: "Set mass" }
  - { icon: orbit, label: "Spin, charge" }
  - { icon: sigma, label: "T and S" }
  - { icon: clock, label: "Evaporate" }
---

## What it does

Black holes have a temperature and an entropy. This tool works out the thermodynamics of any Kerr-Newman black hole (mass, spin and charge): the **Hawking temperature**, the **Bekenstein-Hawking entropy** (area over four Planck areas), the **heat capacity** and where it changes sign (the **Davies point**), the horizon angular velocity and electric potential, and it checks the **first law** c²dM = T dS + Ω dJ + Φ dQ and the **Smarr formula** numerically for your hole. It also gives the **evaporation power and lifetime**, the mass of a **primordial black hole** that evaporates in the age of the universe, and the **Unruh** and **de Sitter** temperatures. These are the sums usually done by hand or in a notebook from a general relativity textbook; it is not affiliated with any package.

For the orbits around the same holes use the [[schwarzschild-orbits]] and [[kerr-orbits]] tools, and compare the Hawking spectrum with an ordinary hot body in the [[blackbody-calculator]].

## How to use it

1. Pick an example (one solar mass, a stellar hole, Sagittarius A*, a primordial hole, a hole as warm as the CMB, a near-extremal hole) or type the mass, choose its unit, and set the spin a* and charge q* (both from 0 to 1 with a*² + q*² ≤ 1).
2. Read the temperature and entropy in the bold line and the details below; the plot shows T against M for this spin and charge, with the CMB temperature for comparison.
3. The second card shows how spin lowers the temperature and raises the entropy, and where the heat capacity turns positive.
4. In the third card choose which particles the hole can emit and the time available. Read the power, the lifetime and the mass that evaporates in that time.
5. The last card gives the Unruh temperature for any acceleration and the temperature and entropy of the cosmological horizon.

## What each setting does

- **Mass and unit**: solar masses, kg, grams or Earth masses.
- **Spin a\***: cJ/(GM²). 0 is Schwarzschild, 1 is extremal Kerr.
- **Charge q\***: Q/(M√(4πε₀G)). Astrophysical holes have q* ≈ 0; charge is here for the theory.
- **Emitted particles**: "photons only, blackbody" treats the horizon as a black body of area 4πr₊² (α = 1/(15360π)); the Page options use Page's greybody numbers for massless particles.
- **H₀ and Ω_Λ**: the late universe tends to de Sitter space with Hubble rate H₀√Ω_Λ.

## Method

With m = GM/c² and a = a*m: r± = m ± m√(1 − a*² − q*²), area A = 4π(r₊² + a²), surface gravity κ = c²(r₊ − r₋)/(2(r₊² + a²)), T = ħκ/(2πck_B), S = k_B A c³/(4Għ), Ω_H = ac/(r₊² + a²) and Φ_H = Q r₊/(4πε₀(r₊² + a²)). For Schwarzschild this gives T = ħc³/(8πGMk_B) and C = −8πGM²k_B/(ħc). The heat capacity at fixed J and Q is c² dM/dT by central differences.

Evaporation: dM/dt = −αħc⁴/(G²M²), so the power is αħc⁶/(G²M²), the lifetime τ = G²M³/(3αħc⁴), and the mass that evaporates in time t is (3αħc⁴t/G²)^(1/3). Unruh: T = ħa/(2πck_B). de Sitter: T = ħH/(2πk_B), S = πc⁵k_B/(ħGH²).

## Worked example

One solar mass, no spin: r₊ = 2953.25 m, T = 6.1703 × 10⁻⁸ K (61.7 nK), S = 1.4482 × 10⁵⁴ J/K = 1.049 × 10⁷⁷ k_B, heat capacity −2.896 × 10⁵⁴ J/K. With a* = 0.7 and 10 solar masses the temperature is 5.141 × 10⁻⁹ K (computed separately with scipy constants). The heat capacity of a Kerr hole turns positive at a* = 0.6813, and of a charged hole at q* = 0.8660 = √3/2. A 10¹¹ kg hole emitting photons, gravitons and three neutrino species lasts 6.16 × 10¹⁵ s (195 million years), and the mass that evaporates in 13.787 Gyr with only those massless particles is 4.13 × 10¹¹ kg; a full calculation (Bambeck and Hiscock 2005, following Page), with electrons and heavier particles switched on as the hole heats up, gives 4.80 × 10¹⁴ g, and a 2025 Standard Model calculation (Perez-Gonzalez, arXiv:2502.04430) gives 5.29 × 10¹⁴ g for 13.796 Gyr.

## Limits

- Evaporation uses a fixed α. Real holes switch on electrons, muons and hadrons as they heat (MacGibbon-Webber, BlackHawk), and spinning holes radiate faster and spin down (Page 1976 b). Use a dedicated code such as BlackHawk for PBH spectra.
- No greybody spectra, only totals; no Hawking radiation of charged particles (Schwinger discharge) or superradiance.
- Semiclassical: meaningless near the Planck mass; no quantum gravity corrections.

## FAQs

**Why is a big black hole colder?** T ∝ 1/M: a bigger horizon has weaker surface gravity, and the temperature is set by surface gravity.

**Do stellar black holes evaporate today?** No: they are far colder than the 2.7 K microwave background, so they absorb more than they emit. Only holes below about 4.5 × 10²² kg are warmer.

**What does negative heat capacity mean?** Losing energy makes the hole hotter, so it radiates faster and faster; a Schwarzschild hole cannot sit in stable equilibrium with a large heat bath.

**Are the first-law and Smarr checks exact?** They are identities; the tool computes both sides numerically and shows the mismatch (rounding only).
