---
name: Relic abundance
num: 3973
shelf: science
code: T1674
section: galactic-and-extragalactic-astronomy
title: "WIMP relic abundance calculator: freeze-out, Omega h^2 and the thermal cross section online"
summary: "Solve the Boltzmann equation for a thermal dark matter particle: the abundance Y(x) against equilibrium, the relic density Omega h^2, the freeze-out point, the Kolb-Turner estimate and the cross section needed for the observed 0.12."
status: live
ads: true
order: 3973
icon: orbit
works: offline
updated: 2026-12-08
related: [matter-power-spectrum, cosmology-calculator, neutrino-oscillations, stellar-structure]
sources:
  - "Kolb, E. W. and Turner, M. S. (1990), The Early Universe, Addison-Wesley, chapter 5 (Boltzmann equation, freeze-out, the approximate solution)."
  - "Gondolo, P. and Gelmini, G. (1991), Cosmic abundances of stable particles: improved analysis, Nuclear Physics B 360, 145 (the g* with its temperature derivative; thermal averages)."
  - "Steigman, G., Dasgupta, B. and Beacom, J. F. (2012), Precise relic WIMP abundance and its impact on searches for dark matter annihilation, Physical Review D 86, 023506 (the thermal cross section of about 2.2e-26 cm^3/s)."
  - "Jungman, G., Kamionkowski, M. and Griest, K. (1996), Supersymmetric dark matter, Physics Reports 267, 195. Planck Collaboration (2020), Planck 2018 results VI, Astronomy and Astrophysics 641, A6 (Omega_c h^2 = 0.1200 +- 0.0012)."
  - "Effective degrees of freedom g_rho(T) and g_s(T): computed here from the free-gas thermodynamics of all Standard Model particles with a smooth QCD crossover; same physics as Drees, Hajkarim and Schmitz (2015, JCAP 06, 025), Husdal (2016, Galaxies 4, 78) and Saikawa and Shirai (2018, JCAP 05, 035), whose lattice-based tables differ near the QCD transition by up to about 10 to 15 percent."
  - "Checked against scipy.integrate.solve_ivp (Radau) on the same equation, scipy.special Bessel K2 and brentq; see tests/research2/relic-abundance.mjs."
flow:
  - { icon: sliders, label: "Particle" }
  - { icon: curve, label: "Freeze-out" }
  - { icon: target, label: "Omega h2" }
---

## What it does

If dark matter is a particle that was once in thermal equilibrium with the hot early universe, its abundance today was set by "freeze-out": as the universe cooled below the particle's mass the equilibrium density dropped exponentially, annihilations could no longer keep up with the expansion, and the comoving number stopped changing. This tool does the freeze-out part of what people open micrOMEGAs or DarkSUSY for, for a single simple WIMP (weakly interacting massive particle). It solves the Boltzmann equation dY/dx = −sqrt(π/45) M_Pl m g*^(1/2) ⟨σv⟩ (Y² − Y_eq²)/x² in x = m/T with a stiff implicit integrator, uses the exact Bessel-function equilibrium abundance with g internal states and the Standard Model effective degrees of freedom g_ρ(T) and g_s(T), allows an s-wave plus p-wave cross section ⟨σv⟩ = a + 6b/x, and returns the relic density Ω h², the freeze-out point, the textbook Kolb-Turner estimate and the cross section that gives the observed Ω h² = 0.12. Everything runs in your browser in a background thread; nothing is uploaded.

It is deliberately the simple case: coannihilation, resonances and other complications are listed under Limits. To see how such dark matter clusters use the [[matter-power-spectrum]]; for the cosmological parameters and distances use the [[cosmology-calculator]]; for another relic species see [[neutrino-oscillations]].

## How to use it

1. Pick an example or type the mass in GeV and the cross section in cm³/s.
2. Choose the particle type: it sets g (2 for a Majorana fermion, 4 for a Dirac fermion, 1 or 2 for scalars) and whether the annihilation rate carries a factor 1/2 because particle and antiparticle are different.
3. Read Ω h² and the verdict against the target, then the facts table: freeze-out x_f, the Kolb-Turner estimate, and the cross section you would need. Press "Set a to the required value" to adopt it.
4. Press "Compute both curves" for Ω h² against mass and the required cross section against mass.

## What each setting does

- **Mass m**: the WIMP mass. Freeze-out happens at T ≈ m/20.
- **g**: internal degrees of freedom of all kept states. A larger g means more particles to annihilate away at the same temperature.
- **a, b**: ⟨σv⟩ = a + 6b/x. a is velocity independent; b grows with velocity squared (p-wave, relevant when s-wave annihilation is suppressed, for example a Majorana fermion into light fermions).
- **Target**: the density to match; Planck 2018 gives 0.1200.

## Method

Y = n/s is the number per entropy, so cosmic expansion drops out. With T = m/x, s = (2π²/45) g_s T³ and H = sqrt(8π³ g_ρ/90) T²/M_Pl, the equation above follows, where g*^(1/2) = g_s/√g_ρ (1 + dln g_s/3 dln T) carries the temperature dependence of the plasma. Y_eq = 45 g x² K₂(x)/(4π⁴ g_s). The integration starts at x = 1 in equilibrium and uses the 3-stage Radau IIA method (order 5) with step doubling and relative tolerance 1e-9, to a temperature of 0.2 MeV, then adds the small analytic tail. Ω h² = m s₀ Y∞/(ρ_c/h²) with s₀ = 2891 cm⁻³ and ρ_c/h² = 1.054e-5 GeV cm⁻³. The required cross section is found by a secant search on log a. The Kolb-Turner estimate uses x_f = ln[0.038 g M_Pl m ⟨σv⟩/sqrt(g* x_f)] and Y∞ = x_f/[sqrt(π/45) M_Pl m g*^(1/2) (a + 3b/x_f)].

## Worked example

A 100 GeV Majorana WIMP with a = 2.2e-26 cm³/s has Ω h² = 0.1103, freeze-out at x_f ≈ 22.6 (T_f ≈ 4.4 GeV) and Y∞ = 4.02e-12; the Kolb-Turner estimate gives 0.1083 (1.8% lower). Solving for the target 0.12 gives a = 2.01e-26 cm³/s. A scipy Radau run on the same equation reproduces Y∞ and Ω h² to 5e-6. Across 10 GeV to 10 TeV the required cross section stays between 2.0e-26 and 2.2e-26 cm³/s, within 10% of the often-quoted 2.2e-26 of Steigman, Dasgupta and Beacom (2012; their value is for a Majorana particle, a Dirac particle needs twice as much); below about 5 GeV it rises to roughly 4e-26 because freeze-out happens during the QCD transition.

## Limits

- Single species, no coannihilation, no resonance or threshold treatment, no Sommerfeld enhancement, no non-relativistic velocity-distribution corrections beyond a + 6b/x, no kinetic decoupling and standard radiation-dominated cosmology only (no early matter domination, no extra relativistic species).
- g_ρ(T) and g_s(T) near the QCD transition (0.1 to 0.3 GeV) are a smooth interpolation, uncertain by about 10 to 15%; this matters for masses below about 10 GeV.
- Cross sections are inputs: the tool does not derive them from a particle model, as micrOMEGAs does.

## FAQs

**Why 2.2e-26 and not 3e-26?** The older "3e-26" is a rough estimate. Solving the equation numerically with the right number of relativistic species gives about 2 to 2.2e-26 cm³/s for a Majorana particle with Ω h² = 0.12.

**What is x_f?** The value of m/T at which the abundance leaves its equilibrium curve; here the first point where Y exceeds 1.5 Y_eq.

**Dirac or Majorana?** A Dirac particle has distinct antiparticles; only particle-antiparticle pairs annihilate, which doubles the cross section needed. Choose the type in the list.

**Is anything sent to a server?** No. It works offline once the page has loaded.
