---
name: Stellar structure
num: 3428
shelf: science
code: T1362
section: stellar-astrophysics
title: "Stellar structure: Lane-Emden polytropes, white dwarf mass-radius and neutron star TOV online"
summary: "Solve the Lane-Emden equation for any polytropic index, build white dwarfs from Chandrasekhar's equation of state, integrate the Tolman-Oppenheimer-Volkoff equations for neutron stars with your own piecewise polytrope, and compare main-sequence scaling laws."
status: live
ads: true
order: 3428
icon: star
works: offline
updated: 2026-12-07
related: [blackbody-calculator, hr-diagram, magnitude-flux-converter, ode-solver, plasma-parameters, radiative-transfer, accretion-disks, asteroseismology, neutron-stars, stellar-evolution, nuclear-burning, stellar-ionisation]
sources:
  - "Chandrasekhar, S. (1939), An Introduction to the Study of Stellar Structure, University of Chicago Press (Lane-Emden equation, white dwarf equation of state, the limiting mass)."
  - "Chandrasekhar, S. (1931), The maximum mass of ideal white dwarfs, Astrophysical Journal 74, 81."
  - "Tolman, R. C. (1939), Phys. Rev. 55, 364; Oppenheimer, J. R. and Volkoff, G. M. (1939), Phys. Rev. 55, 374 (the equations of hydrostatic equilibrium in general relativity)."
  - "Read, J. S., Lackey, B. D., Owen, B. J. and Friedman, J. L. (2009), Constraints on a phenomenologically parameterized neutron-star equation of state, Phys. Rev. D 79, 124032 (piecewise polytropes; parameters for many equations of state are in its tables)."
  - "Kippenhahn, R., Weigert, A. and Weiss, A. (2012), Stellar Structure and Evolution, Springer (homology relations)."
  - "Checked against scipy.integrate.solve_ivp (DOP853, rtol 1e-12) for xi1 and omega of n = 1.5, 3, 4, 4.5, white dwarf masses and radii, and TOV masses and radii of the gamma = 2 polytrope; the exact solutions for n = 0, 1 and 5; and homology exponents solved with sympy."
flow:
  - { icon: sliders, label: "Star type" }
  - { icon: curve, label: "Equation" }
  - { icon: star, label: "Structure" }
  - { icon: download, label: "Export" }
---

## What it does

A star is a ball of gas held up by pressure against its own gravity. If you know how the pressure depends on the density you can work out its whole structure from one number, the central density. This page does that for four kinds of star: a **polytrope** (pressure proportional to a power of density, solved with the Lane-Emden equation for any index n), a **white dwarf** (a cold gas of degenerate electrons with Chandrasekhar's exact equation of state, which gives the mass-radius curve and the Chandrasekhar mass), a **neutron star** (the Tolman-Oppenheimer-Volkoff equations of general relativity with an equation of state you type in) and a **main-sequence star** (how luminosity and radius scale with mass).

It covers the textbook jobs people otherwise write a short script or a notebook for: the first zero of the Lane-Emden function and the mass integral, density, pressure and mass profiles in physical units, the ratio of central to mean density, the binding energy, a white dwarf mass and radius for a given density, the maximum mass of a neutron star and how far Newtonian gravity is off. It does not model nuclear burning or a real stellar interior the way a stellar evolution code does.

Pair it with [[blackbody-calculator]] to turn a radius into a luminosity, with [[hr-diagram]] to place the result, and with [[ode-solver]] to see the same integration step by step.

## How to use it

1. Pick a tab: Polytrope, White dwarf, Neutron star or Main sequence. A result is already on screen for a standard example.
2. Change the numbers. Results update as you type; a one-line meaning is written under the big result.
3. Read the key numbers, look at the plots, and use Copy result, Download data (CSV), the SVG of the first plot or the Image, PDF or Word report.

## What each setting does

- **Polytropic index n** sets how compressible the gas is: P = Kρ^(1+1/n). n = 0 is a uniform ball, 1.5 a convective star or non-relativistic degenerate gas, 3 the Eddington standard model and ultra-relativistic degenerate gas, and 5 a star of infinite radius.
- **You know** chooses which pair of mass, radius, K and central density you have; the rest are worked out.
- **μ** turns pressure and density into a temperature for an ideal gas.
- **Central density (white dwarf)** with **μₑ** (mean molecular weight per electron; 2 for carbon-oxygen) sets the star; the curve shows every white dwarf for that μₑ.
- **Equation of state (neutron star)**: a single polytrope, the Γ = 2, K = 100 test problem, a piecewise polytrope in the form of Read et al. (log p₁ and three Γ), or your own pieces as lines of lower density, Γ and (first line) K. Pressure and energy density are kept continuous.
- **Opacity** and **energy source** pick the exponents a, b, λ and ν for the homology relations; you can also type your own.

## Method and equations

The Lane-Emden equation θ″ + (2/ξ)θ′ + θⁿ = 0 with θ(0) = 1 is started from its series at ξ = 0.01 and integrated with an adaptive Dormand-Prince RK45; the surface ξ₁ is where θ reaches zero. The mass integral is ω = −ξ₁²θ′(ξ₁), the density ratio is ρc/ρ̄ = ξ₁³/(3ω) and the gravitational energy is −3GM²/((5−n)R). White dwarfs integrate dy/dr = −2(Gμₑmᵤ/mₑc²) m √(1+y)/r² and dm/dr = 4πr²ρ for y = (p_F/mₑc)², using the exact electron pressure; the limiting mass is ω₃√(3π)/2 (ħc/G)^(3/2)/(μₑmᵤ)², about 5.83/μₑ² solar masses. Neutron stars use dP/dr = −(ε+P)(m+4πr³P)/(r(r−2m)) and dm/dr = 4πr²ε. Homology uses ρ ∝ M/R³, T ∝ μM/R, radiative transport L ∝ RT⁴/(κρ) and nuclear L ∝ Mρ^λT^ν.

## Worked example

The Sun as an n = 3 polytrope (the default): ξ₁ = 6.89685, ω = 2.01824, so the central density is 54.18 times the mean, 76.4 g/cm³ (the real Sun, 150, is more centrally condensed). With M = 1 M☉ and R = 1 R☉ the central pressure is 1.24×10¹⁷ dyn/cm² and, for μ = 0.6, the central temperature is 1.2×10⁷ K, within a factor of 1.3 of the true 1.57×10⁷ K. A white dwarf of central density 3×10⁶ g/cm³ and μₑ = 2 has M = 0.588 M☉ and R = 8950 km. For the Γ = 2, K = 100 neutron star at 7.9×10¹⁴ g/cm³ the TOV result is 1.400 M☉ and 14.16 km, against a Newtonian 3.2 M☉ and 18.5 km; the maximum mass of that equation of state is 1.637 M☉. All of these are checked against scipy.

## Limits

White dwarfs are cold, fully degenerate and Newtonian, with no Coulomb correction, so very heavy ones (above about 1.3 M☉) are a little off compared with a full treatment with general relativity and inverse beta decay. Neutron stars need an equation of state you supply; there is no built-in tabulated equation of state, no crust-core detail, no rotation, no tidal deformability. The main-sequence part gives power laws only, not a stellar model. Codes such as MESA solve the full evolution; this page is for the structure of simple models.

## FAQs

**Why does n = 5 give no radius?** The Lane-Emden solution (1 + ξ²/3)^(-1/2) never reaches zero, so the star extends forever, though its mass is finite (ω = √3).

**What is the Chandrasekhar mass?** The mass above which the pressure of degenerate electrons cannot hold up a white dwarf. The integration with the full equation of state approaches it from below as the central density grows.

**Where do I find neutron star equation of state parameters?** In Read et al. (2009), Table III, and in public equation-of-state libraries. Type the log p₁ and three Γ values into the boxes.

**Why does the Newtonian neutron star curve never turn over?** Without general relativity, more mass always means a bigger central density and a larger star; the turn-over and maximum mass are relativistic effects.

**Is the data uploaded?** No. Everything is computed in your browser.
