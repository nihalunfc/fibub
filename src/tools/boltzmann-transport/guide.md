---
name: Boltzmann transport
num: 4317
shelf: science
code: T2017
section: condensed-matter-physics
title: "Boltzmann transport calculator: conductivity, Seebeck, Hall and zT from a band"
summary: "Relaxation-time Boltzmann transport for parabolic or tight-binding bands: conductivity, Seebeck coefficient (full integral and Mott), Hall coefficient, electronic thermal conductivity, Lorenz number and zT, plus Bloch-Grüneisen resistivity with Matthiessen's rule."
status: live
ads: true
order: 4317
icon: sliders
works: offline
seoTitle: "Boltzmann transport: Seebeck, conductivity and zT"
updated: 2026-12-08
related: [band-structure, energy-bands, hall-effect, carrier-concentration, quantum-transport, drift-velocity]
sources:
  - "Transport integrals in the relaxation-time approximation: Ashcroft, N. W. and Mermin, N. D., Solid State Physics (1976), chapters 13 and 16; Madsen, G. K. H. and Singh, D. J. (2006), Computer Physics Communications 175, 67 (the BoltzTraP method)."
  - "Bloch-Grüneisen resistivity: Grüneisen, E. (1933), Annalen der Physik 408, 530; Matthiessen's rule: Matthiessen, A. and Vogt, C. (1864). Constants: CODATA exact SI values."
  - "Checked against scipy quad for parabolic bands and the Bloch-Grüneisen integral, a brute-force numpy sum over the Brillouin zone for tight-binding bands, and textbook limits (non-degenerate Seebeck, Hall factor 3π/8, Sommerfeld Lorenz number, Mott formula)."
flow:
  - { icon: table, label: "Band" }
  - { icon: sliders, label: "Scattering" }
  - { icon: chart, label: "Sweep" }
  - { icon: check, label: "zT" }
---

## What it does

When a solid carries current or heat, the electrons are pushed along by an electric field or a temperature difference and held back by scattering. The Boltzmann transport equation in the relaxation-time approximation turns a band structure into the measurable coefficients: electrical conductivity, the Seebeck coefficient, the Hall coefficient and the electronic part of the thermal conductivity. It is what people open BoltzTraP-style codes for, and this tool does the everyday version in the browser: you give a band (parabolic, or a nearest-neighbour tight-binding chain, square or cubic lattice), a temperature, a scattering law and a Fermi level or doping, and it evaluates the transport integrals exactly rather than by a rough formula.

You get the conductivity, the full-integral Seebeck coefficient next to the Mott formula, the power factor, the electronic thermal conductivity, the Lorenz number against the Sommerfeld value, the Hall coefficient and zT, sweeps against Fermi level, doping or temperature, and a Bloch-Grüneisen card for metals that adds a phonon resistivity to a residual one with Matthiessen's rule. For the bands themselves use [[band-structure]] or [[energy-bands]]; for the Hall measurement see the [[hall-effect]] and [[carrier-concentration]] tools.

## How to use it

1. Pick a preset (n- or p-type semiconductor, metal, tight-binding lattice) or edit any number.
2. Choose how the Fermi level is set: from the carrier density (the tool solves for the Fermi level at your temperature) or directly in eV.
3. Read the facts, then use Sweep to see how everything changes with Fermi level, doping or temperature; two plots with a choice of quantity each, and a CSV.
4. For a metal's resistivity against temperature use the Bloch-Grüneisen card.

## What each setting does

- **Scattering**: the relaxation time grows as a power r of the energy above the band edge: acoustic phonons r = −1/2, constant r = 0, ionised impurities r = +3/2. The size is set by τ at an energy of kT(300 K).
- **Band gap, masses**: a semiconductor has a conduction and a valence band with their own effective masses; the hole relaxation time is a multiple of the electron one.
- **Net doping**: donors minus acceptors per cm³ (negative = p-type); the Fermi level follows from charge neutrality at the chosen temperature.
- **Hopping t, a, c**: the tight-binding band is E = −2t Σ cos(k a); c is the spacing of layers or chains, which sets the volume per site.
- **Lattice thermal conductivity**: added to the electronic part for zT; it is an input, not calculated.

## The method

The transport integrals are K_n = ∫ Σ(E) τ(E) (E − μ)^n (−∂f/∂E) dE, where Σ(E) = (1/V) Σ_k v_x² δ(E − E_k) is the transport distribution. Then σ = e² K0, S = −K1/(e T K0), κ_e = (K2 − K1²/K0)/T (zero-current), and the Hall coefficient R_H = −(1/e) ∫τ² Σ_H(−f′) / (∫τ Σ (−f′))² with Σ_H built from v_x² ∂²E/∂k_y². For parabolic bands Σ(E) is analytic; for tight-binding the three one-dimensional bands are binned in energy and combined by FFT convolution, which gives Σ(E) with no k-grid noise. Bloch-Grüneisen: ρ_ph(T) ∝ (T/Θ)ⁿ ∫₀^{Θ/T} xⁿ / ((eˣ − 1)(1 − e⁻ˣ)) dx.

## Worked example

A free-electron metal with m* = mₑ, n = 8.5 × 10²² cm⁻³ and constant τ = 25 fs at 300 K has Fermi level 7.049 eV above the band bottom. The tool gives σ = 5.99 × 10⁷ S/m (Drude: n e² τ/m), Lorenz number 2.443 × 10⁻⁸ W Ω/K² (the Sommerfeld value π²/3 (k/e)²) and R_H = −7.34 × 10⁻⁵ cm³/C (= −1/(n e)). For the illustrative n-type semiconductor (gap 0.2 eV, m* = 0.2 and 0.3, acoustic-phonon scattering with τ = 20 fs, 3 × 10¹⁹ cm⁻³, κ_L = 1.5 W/m/K) the Seebeck coefficient is −42 µV/K at 300 K, −70 µV/K at 500 K and zT rises from 0.010 to 0.042 to 0.097 at 700 K as σ stays about the same and S grows. Both sets of numbers are reproduced by scipy integrals of the same formulas.

## Limits

Real BoltzTraP-style codes take a band structure from a first-principles calculation (DFT) with thousands of k-points and any number of bands; this tool uses model bands, one scattering time that depends only on energy, and no phonon drag, no energy-dependent mass (non-parabolicity) and no multi-valley anisotropy. The relaxation time is an input, so absolute values depend on it; ratios such as S and the Lorenz number depend only on r. The Mott formula is only valid when the Fermi level lies well inside the band; the tool shows both.

## FAQs

**Why does zT fall at high doping or high temperature?** Heavy doping lowers S faster than it raises σ; at high temperature holes appear in a semiconductor and the Seebeck coefficient collapses (the bipolar effect).

**Why does the metal's Lorenz number equal 2.44 × 10⁻⁸?** For a degenerate metal with energy-independent scattering, the Wiedemann-Franz law holds with the Sommerfeld value.

**What is the Hall carrier density?** 1/(e |R_H|). For a single parabolic band with constant τ it is the true density; for energy-dependent τ it is off by the Hall factor (3π/8 for non-degenerate acoustic-phonon scattering).

**Why is there a minimum temperature for tight-binding bands?** The energy grid has a finite spacing (t/2000); the thermal window must span several grid points.

**Why do my conductivity and Hall numbers differ from a fitting program that uses the same tau(E)?** Some programs write the transport distribution as D(E) v² τ(E), with the full v². The conductivity of a cubic crystal uses only the x component, v_x² = v²/3, which is what this tool uses; with the full v² a program's conductivity comes out three times larger and its Hall coefficient a third as large for the same τ(E). The Seebeck coefficient and Lorenz number do not depend on this choice.
