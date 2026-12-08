---
name: Sedov-Taylor blast
num: 4521
shelf: science
code: T2221
section: stellar-astrophysics
title: "Sedov-Taylor blast wave calculator: supernova remnant radius, phases and explosion energy"
seoTitle: "Sedov-Taylor blast wave and supernova remnant calculator"
summary: "Solve the Sedov-Taylor self-similar blast wave for any gamma (xi_0 and the full profile), follow a supernova remnant from free expansion through Sedov-Taylor to the snowplough phases, estimate an explosion's energy from radius and time as G. I. Taylor did, and compare with a 1D spherical hydro run."
status: live
ads: true
order: 4521
icon: sliders
works: offline
updated: 2026-12-08
related: [shock-tube, buckingham-pi, dimensional-analysis, stellar-evolution]
sources:
  - "Taylor, G. I. (1950), The formation of a blast wave by a very intense explosion I and II, Proc. R. Soc. Lond. A 201, 159 and 175 (self-similar solution; the Trinity radius-time data used in the preset). Sedov, L. I. (1959), Similarity and Dimensional Methods in Mechanics (Academic Press)."
  - "Landau, L. D. and Lifshitz, E. M., Fluid Mechanics, section on the strong explosion: similarity variables and strong-shock jump conditions. The tool integrates the similarity equations it derives from the Euler equations itself; xi_0 = 1.15167 (gamma = 5/3) and 1.03278 (7/5) come out of the energy integral."
  - "Truelove, J. K. and McKee, C. F. (1999), Evolution of nonradiative supernova remnants, ApJS 120, 299: characteristic scales R_ch = (M_ej/rho_0)^(1/3), t_ch = E^(-1/2) M_ej^(5/6) rho_0^(-1/3)."
  - "Cioffi, D. F., McKee, C. F. and Bertschinger, E. (1988), ApJ 334, 252: shell formation t_sf = 3.61e4 E51^(3/14) zeta_m^(-5/14) n0^(-4/7) yr and t_PDS = t_sf/e, as written in Leahy, D. A. and Williams, J. E. (2017), AJ 153, 239 (arXiv:1701.05942)."
  - "Pressure-driven and momentum-conserving shells: thin-shell equations d(Mv)/dt = 4 pi R^2 P with an adiabatic interior P ~ R^(-3 gamma) (R ~ t^(2/7)) and P = 0 (R ~ t^(1/4)), as in Ostriker and McKee (1988), Rev. Mod. Phys. 60, 1."
  - "Checked against an independent scipy solve_ivp (DOP853) integration of the same similarity equations written for the tests."
flow:
  - { icon: sliders, label: "Explosion" }
  - { icon: curve, label: "R(t) phases" }
  - { icon: chart, label: "Profile" }
  - { icon: check, label: "Hydro run" }
---

## What it does

A strong explosion in a uniform gas quickly forgets everything except its energy E and the gas density ρ: the shock radius grows as R = ξ₀ (E t²/ρ)^(1/5) and the density, velocity and pressure inside keep the same shape as they grow. This is the Sedov-Taylor solution, and it describes nuclear fireballs, laser-driven blasts and, most famously, supernova remnants a few hundred to tens of thousands of years old. This tool solves the self-similar equations for any adiabatic index, follows a supernova remnant through its phases (free expansion, Sedov-Taylor, pressure-driven snowplough, momentum-conserving shell), estimates an explosion energy from measured radii and times, and runs a small 1D spherical hydro simulation to compare with the exact answer. It covers the everyday jobs people otherwise do with a short Python script or a hydro code such as FLASH or PLUTO set up for a Sedov test.

To see the shock jump conditions in a planar tube use the [[shock-tube]], and to rediscover the R ∝ (Et²/ρ)^(1/5) law from units alone try [[buckingham-pi]] or [[dimensional-analysis]].

## How to use it

1. Pick an **example** or type the explosion **energy** (in 10⁵¹ erg), **ejecta mass**, the surrounding **hydrogen density**, the **metallicity** (sets the cooling, and so when the shell forms) and the **age** you care about. Results update as you type.
2. If the remnant is old, type when the **interior cools**; after that the shell coasts with constant momentum. Leave it blank to keep the hot interior pushing.
3. Change **γ** to see the Sedov profile and ξ₀ for other gases (7/5 for air).
4. Paste **time and radius** pairs into the Taylor box to get the energy. The Trinity photographs are there as an example.
5. Press **Run** to watch a 1D spherical hydro run, either from a point explosion (compared with the exact profile) or from cold ejecta (to see free expansion turn into Sedov-Taylor). **Stop** ends it.
6. Copy the result, download CSV, or save a figure as PNG or SVG; the buttons below make a PNG, PDF or Word report.

## What each setting does

- **Energy E**: kinetic energy of the ejecta, 10⁵¹ erg for a typical supernova.
- **Ejecta mass**: mass thrown out; with E it sets the free-expansion speed v_t = (10E/3M)^½ for uniform ejecta.
- **Hydrogen density n₀**: atoms per cm³; the gas density is 1.4 m_H n₀ to include helium.
- **Metallicity ζ**: scales the cooling rate; shell formation comes sooner for higher ζ.
- **Age now**: where the radius, speed, swept-up mass and shock temperature are read.
- **Interior cools at**: start of the momentum-conserving phase; blank means never.
- **γ**: adiabatic index used for the Sedov profile, the Sedov law and the hydro run.

## The method

With λ = r/R, u = Ṙ f(λ), ρ = ρ₀ g(λ) and p = ρ₀ Ṙ² h(λ), the Euler equations become three ordinary differential equations in λ (mass, momentum and entropy). They are integrated with fourth-order Runge-Kutta in ln λ from the strong-shock values f = h = 2/(γ+1), g = (γ+1)/(γ−1) at λ = 1 down to λ = 10⁻⁴. The energy integral then fixes ξ₀⁵ = 25 / (16π ∫λ²[g f²/2 + h/(γ−1)] dλ), and the mass integral must equal 1/3, a built-in check.

For the remnant, the radius is free expansion v_t t at early times and the Sedov law later, joined smoothly where the swept-up mass equals the ejecta mass (the Truelove-McKee scales R_ch and t_ch are shown). At t_PDS = t_sf/e (Cioffi, McKee and Bertschinger) the gas behind the shock cools into a thin shell. From there the tool integrates the thin-shell equations: the shell sweeps up gas and is pushed by the interior pressure, which starts at the mean Sedov pressure and falls as R^(−3γ). That gives R ∝ t^(2/7); once the interior cools, R ∝ t^(1/4).

The hydro run solves the spherical Euler equations with a second-order MUSCL-Hancock scheme (minmod slopes, HLL fluxes, geometric pressure source), CFL 0.4, a reflecting centre and an open outer edge. Total energy is kept to rounding error.

## Worked example

For γ = 5/3 the tool finds ξ₀ = 1.15167 (α = 0.4936), with 71.7 % of the energy as heat and a central pressure 0.306 of the post-shock value. A Type Ia supernova (10⁵¹ erg, 1.4 M☉) in gas with n₀ = 1 cm⁻³ has a radius of 9.49 pc at 5000 yr, expanding at 743 km/s with a post-shock temperature near 7.5 × 10⁶ K. Its shell forms at t_PDS = 13 280 yr, when the Sedov radius is 14.0 pc. For the Trinity data with ρ = 1.25 kg/m³ and γ = 1.4, the fit gives 6.83 × 10¹³ J, about 16.3 kilotons of TNT, and a free slope of 0.41, close to the self-similar 2/5. The 300-cell hydro run puts the shock within 2 % of the Sedov radius at t = 1.

## Limits

- Uniform surroundings only: no stellar-wind density profile (ρ ∝ r⁻²), no clouds or density gradients, and no reverse-shock tracking.
- The free-expansion to Sedov join is a smooth blend, not the Truelove-McKee fitted solutions, and the shell-formation time is the Cioffi et al. fit for solar-like cooling rather than a radiative hydro run.
- The hydro run is first-order at the centre, has no radiative cooling and no adaptive mesh; a production code such as FLASH or PLUTO does 2D and 3D, cooling, magnetic fields and instabilities.
- The momentum-conserving start is typed by hand; the tool does not compute when the interior cools.

## FAQs

**Why is the radius exponent 2/5?** E and ρ have units that only combine with t into a length one way: (E t²/ρ)^(1/5). Everything else is the dimensionless number ξ₀.

**Why did Taylor get less than the official yield?** The fit uses a sea-level density and γ = 1.4 for hot air, and the early fireball is not yet a pure point blast. Later analyses with better γ and corrections land closer to 20 kt.

**What is the shell formation time?** When the gas just behind the shock cools faster than the remnant ages, it collapses into a dense, cool shell and the remnant stops conserving energy.
