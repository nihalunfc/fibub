---
name: Superfluid helium
num: 4512
shelf: science
code: T2212
section: thermodynamics-and-statistical-physics
title: "Superfluid helium calculator: two-fluid model, rotons, second sound and vortices"
summary: "Work out Landau's two-fluid model of superfluid helium-4 in your browser: normal fraction from phonons and rotons, second and fourth sound, Landau critical velocity, fountain pressure and quantised vortices, compared with measured data."
seoTitle: "Superfluid helium calculator: rotons and second sound"
status: live
ads: true
order: 4512
icon: wave
works: offline
updated: 2026-12-08
related: [quantum-statistics, ginzburg-landau, superconductor-calculator, ising-model]
sources:
  - "Landau (1941), J. Phys. USSR 5, 71, and (1947), J. Phys. USSR 11, 91: the two-fluid model and the phonon-roton spectrum. Tisza (1938), Nature 141, 913. London (1954), Superfluids, vol. 2: the fountain pressure. Onsager (1949), Nuovo Cimento 6 Suppl. 2, 279, and Feynman (1955), Prog. Low Temp. Phys. 1, 17: quantised vortices and the critical velocity."
  - "Brooks and Donnelly (1977), J. Phys. Chem. Ref. Data 6, 51: roton parameters Δ/k = 8.68 K, p₀/ħ = 1.91 per ångström, μ = 0.16 m₄ near 1.1 K. Donnelly and Barenghi (1998), J. Phys. Chem. Ref. Data 27, 1217: first sound, density, normal fraction, second sound, dispersion points and core parameter at saturated vapour pressure (pages.uoregon.edu/rjd, checked 2026-12-08). Roberts and Donnelly (1970), Phys. Lett. A 31, 137: vortex rings. Helium-4 mass 4.00260325413 u (NIST). Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set T" }
  - { icon: curve, label: "Spectrum" }
  - { icon: wave, label: "Sound" }
  - { icon: orbit, label: "Vortices" }
---

## What it does

This calculator puts Landau's two-fluid model of liquid helium-4 in one place, with the numbers people otherwise look up in the Donnelly-Barenghi tables or work out in a short script. Below the lambda point (2.1768 K at saturated vapour pressure) helium-4 behaves as two interpenetrating fluids. The superfluid flows with no friction and carries no entropy. The normal fluid is a gas of excitations: phonons (sound quanta) and rotons.

From the phonon-roton spectrum the tool computes:

- the normal and superfluid fractions;
- the entropy and heat capacity;
- the speeds of second sound (a temperature wave) and fourth sound;
- the Landau critical velocity;
- the fountain pressure.

It also works out the numbers of quantised vortices: the circulation h/m₄, the flow around a vortex, line energy, vortex rings, the Feynman critical velocity and the vortex lattice in a rotating bucket. Where measurements exist, the model is drawn against them. For the ideal Bose gas, which condenses without any interactions, see [[quantum-statistics]]; for the order-parameter theory used for superconductors and superfluids near their transition, the [[ginzburg-landau]] tool, and for superconductors themselves the [[superconductor-calculator]].

## How to use it

1. Type a temperature in kelvin. Every number and plot updates at once.
2. Change the Landau parameters (roton gap, momentum and mass, sound speed, density) to explore, for example values under pressure; the button resets them to helium-4 at vapour pressure.
3. In the fountain card give a temperature rise across a superleak.
4. In the vortex card set the core radius, a ring radius, a channel width and a rotation speed.
5. Copy the result, download the tables as CSV, or save the report as PNG, PDF or Word.

## What each setting does

- **Temperature**: where the two-fluid numbers are worked out; a dashed line marks it on the plot.
- **Roton gap Δ/k, momentum p₀/ħ, mass μ**: the roton branch ε = Δ + (p − p₀)²/2μ.
- **First sound u₁**: the slope of the phonon branch ε = u₁p, and the ordinary speed of sound.
- **Density ρ**: the liquid density, used to turn densities into fractions.
- **ΔT**: the temperature difference across the superleak.
- **Core radius a₀**: the size of the vortex core, where the flow formula breaks down. **Core model**: hollow or rotating solid core, which changes the constants in the ring formulas slightly.
- **Channel width, rotation, bucket radius**: for the Feynman critical velocity and the rotating-bucket vortex count.

## Method

The excitations are treated as an ideal gas. Phonons follow Bose statistics with a linear dispersion. They give ρn = 2π²(kT)⁴/(45ħ³u₁⁵), entropy S = 2π²k⁴T³/(45ħ³u₁³) per volume and heat capacity 3S. Rotons are rare enough for Boltzmann statistics. Their number density is N = 2μ^½ p₀² (kT)^½ e^(−Δ/kT)/((2π)^{3/2}ħ³), with ρn = p₀²N/(3kT), S = kN(3/2 + Δ/kT) and C = kN(3/4 + Δ/kT + (Δ/kT)²). Second sound is u₂² = (ρs/ρn) T s²/c, with s and c per unit mass. Fourth sound uses Atkins' approximation u₄² = (ρs/ρ)u₁² + (ρn/ρ)u₂². The Landau critical velocity is the minimum of ε(p)/p, at p* = √(p₀² + 2μΔ). The fountain pressure integrates ρs over the temperature step. A vortex ring has E = ½ρsκ²R(ln(8R/a₀) − 2) and v = (κ/4πR)(ln(8R/a₀) − ½) for a hollow core (7/4 and 1/4 for a solid core). The Feynman velocity is (κ/2πd) ln(d/a₀), and a rotating bucket holds 2Ω/κ vortices per unit area.

## Worked example

At 1.2 K with the default parameters the normal fraction is 0.0239: 0.00025 from phonons and 0.0237 from rotons. The measured value is 0.026. Entropy is 46.96 J/(kg K), second sound 19.72 m/s (measured 18.51 m/s) and fourth sound 235.4 m/s. The Landau critical velocity is 58.59 m/s, a little below the estimate Δ/p₀ = 59.50 m/s. A 10 mK temperature step at 1.2 K gives a fountain pressure of 69.8 Pa, enough to hold 4.91 cm of helium. The circulation quantum is κ = 9.9693 × 10⁻⁸ m²/s, so the flow 1 µm from a vortex is 15.87 mm/s. A hollow-core ring of radius 1 µm moves at 8.30 cm/s with an energy of 39.4 eV. A 1 µm channel has a Feynman critical velocity of 14.1 cm/s. A bucket turning at 1 rad/s holds 2006 vortices per cm², spaced 240 µm apart.

At 1.6 K the model gives ρn/ρ = 0.126 against 0.162 measured, and second sound of 22.6 against 20.3 m/s. Near the lambda point the dilute-gas model fails, as Landau expected.

## Limits

Reference tables and full theories do more:

- **Temperature dependence**: the roton parameters change with temperature, and the excitations interact near Tλ. The tool keeps Δ, p₀ and μ fixed, so it is reliable to about 1.2-1.5 K and only qualitative near 2 K.
- **Pressure**: there is no equation of state.
- **Missing physics**: there is no maxon branch in the thermodynamics, no critical behaviour at the lambda point, and no mutual friction, vortex dynamics or turbulence.
- **Other fluids**: helium-3 and mixtures are not covered.

The measured points shown are a few values from the Donnelly and Barenghi tables for comparison; use those tables, or the HEPAK software, for engineering numbers.

## FAQs

**Why is the Landau critical velocity so much higher than what experiments see?** Real flows create quantised vortices long before they can make rotons. The Feynman estimate for channels of micrometre size gives centimetres per second, much closer to what experiments see.

**Why does second sound go up at low temperature?** Below about 0.6 K the normal fluid is mostly phonons, and for a phonon gas second sound tends to u₁/√3 ≈ 137 m/s.

**Is my data sent anywhere?** No. Everything runs in your browser and works offline.
