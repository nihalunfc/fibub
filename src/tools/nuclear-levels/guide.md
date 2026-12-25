---
name: Nuclear levels
num: 3612
shelf: science
code: T1388
section: nuclear-and-particle-physics
title: "Nuclear shell model levels: Woods-Saxon energy levels, magic numbers and the mass formula"
summary: "Compute nuclear single-particle levels in a Woods-Saxon potential with spin-orbit and Coulomb terms, see the magic numbers appear, compare with the harmonic oscillator, estimate separation energies, and chart binding energy per nucleon with drip lines."
status: live
ads: true
order: 3612
icon: sliders
works: offline
updated: 2026-12-07
related: [binding-energy, decay-chain, schrodinger-solver, invariant-mass, bbn-network, dark-matter-detection, nuclear-pairing]
sources:
  - "Shell model and magic numbers: Mayer (1949), Physical Review 75, 1969 and Haxel, Jensen and Suess (1949), Physical Review 75, 1766 (spin-orbit coupling); Bohr and Mottelson, Nuclear Structure, vol. I (1969), chapter 2 (Woods-Saxon form and typical sizes: V0 about 51 MeV, symmetry term 33 (N-Z)/A MeV, r0 1.27 fm, a 0.67 fm); Woods and Saxon (1954), Physical Review 95, 577."
  - "The spin-orbit strength (37 MeV fm2) is a typical value chosen here so that the closed shells come out right; check the source before using other numbers in your own work. Mass formula: von Weizsacker (1935), Zeitschrift fur Physik 96, 431; coefficients from Rohlf (1994), Povh et al., Particles and Nuclei; check the source."
  - "Checked against scipy solve_ivp shooting for seven (l, j) channels, spherical Bessel zeros from scipy for the infinite well, the exact harmonic oscillator spectrum, and the mass formula coded separately in python (tests/research2/nuclear-levels.mjs)."
flow:
  - { icon: orbit, label: "Pick nucleus" }
  - { icon: chart, label: "Levels" }
  - { icon: check, label: "Magic shells" }
  - { icon: coin, label: "Binding" }
---

## What it does

Protons and neutrons in a nucleus move in the average attraction of all the others. Put that attraction into a Woods-Saxon well (flat inside, rounded edge), add the spin-orbit force that pulls a nucleon with spin parallel to its orbital motion lower, and give protons their Coulomb repulsion, and the energy levels group into shells. Fill them from the bottom with your protons and neutrons and the big gaps appear at the **magic numbers** 2, 8, 20, 28, 50, 82 and 126. This tool solves the radial Schrödinger equation for each (l, j) channel, draws the level diagram with the filling, lists shell closures with and without the spin-orbit term, compares with the harmonic oscillator, and estimates separation energies. A second part uses the semi-empirical mass formula to chart the binding energy per nucleon for the whole table of nuclei with drip lines. It does the everyday jobs of a nuclear-structure course lab without any installation. For the school-level picture of binding energy and fission, start with [[binding-energy]]; for the decay side see [[decay-chain]]; for the same radial method on atoms see [[schrodinger-solver]].

## How to use it

1. Choose an example nucleus (lead-208, calcium-48, tin-132 ...) or type Z and N.
2. Read the facts: the Fermi level of neutrons and protons (the highest filled level, whose negative is a rough separation energy), the gap above it, and the shell closures found.
3. Switch the diagram to "with and without spin-orbit, and the oscillator" to see the magic numbers emerge.
4. Open "Potential parameters" to change the well; the table lists every level with its energy, capacity and filling.
5. Scroll to the mass formula: choose a coefficient set, see the five terms for your nucleus, and the chart of nuclei.

## What each setting does

- **V₀, κ**: depth of the well and the symmetry term; neutrons see V₀ − κ(N−Z)/A, protons V₀ + κ(N−Z)/A, so the proton well is deeper in neutron-rich nuclei.
- **r₀, a**: radius R = r₀A^⅓ and the width of the rounded edge.
- **Spin-orbit V_so**: strength of the l·s term; set it to 0 to see the oscillator-like numbers 2, 8, 20, 40, 70, 112.
- **Coulomb radius, Z − 1**: protons feel the potential of a uniformly charged sphere; the box makes the proton feel Z − 1 other protons.
- **Smallest gap**: how big (MeV) a jump between neighbouring levels must be to count as a shell closure.

## How it works

For each l and j the radial equation u″ = [l(l+1)/r² + (V(r) − E)/(ħ²/2μ)] u, with ħ²/2μ = 20.7355 MeV fm², is integrated outward with the Numerov method. The number of nodes of the solution tells how many levels lie below an energy (the oscillation theorem), so a bisection on the node count finds every bound level in order without missing or doubling any. Spin-orbit adds V_so (1/r) df/dr ⟨l·s⟩ with ⟨l·s⟩ = [j(j+1) − l(l+1) − 3/4]/2. A level holds 2j+1 particles. Only levels with E < 0 are counted as bound. The mass formula and drip lines (where adding two nucleons stops releasing energy) come from the usual five terms.

## Worked example

Lead-208 (Z = 82, N = 126) with the default set. The neutron levels close at 2, 8, 20, 28, 50, 82 and 126, with gaps 3.8, 4.0, 2.8, 2.0, 3.3, 4.7 and 3.2 MeV. The last filled neutron level is 3p½ at −7.16 MeV and the last proton level is 3s½ at −7.09 MeV, near the measured separation energies of about 7.4 and 8.0 MeV. Without the spin-orbit term the neutron closures become 2, 8, 20, 34, 40, 58, 70, 92 and 112: 28, 50, 82 and 126 vanish, as the oscillator predicts. The mass formula (Rohlf coefficients) gives B = 1634.3 MeV (B/A = 7.857; measured 1636.4 MeV) and S_n = 6.91 MeV. Along the valley of stability B/A peaks at A = 58 with 8.87 MeV, the iron-nickel region.

## How the maths was checked

Numerov levels are compared with scipy solve_ivp shooting (DOP853) for seven channels, neutron and proton, to 10⁻³ MeV or better (usually 10⁻⁷). The infinite square well gives hb2m x²/R² with x the zeros of spherical Bessel functions to 2 × 10⁻⁴. The oscillator reproduces E = ħω(2n + l + 3/2) and the degeneracies 2, 6, 12, 20, 30, 42. The mass formula equals a separate python implementation to 10⁻⁹, and B/A peaks at A = 56 to 62 for all three coefficient sets.

## Limits

- A mean-field picture: no pairing, deformation, correlations or continuum. Real levels near the Fermi surface are shifted by these, so separation energies from the levels are rough.
- Spherical nuclei only; deformed nuclei need a Nilsson or deformed Woods-Saxon code.
- Weakly bound neutron levels sit in a finite box (24 fm or more), so levels within about 0.1 MeV of zero are approximate. Protons above zero energy are not listed (unbound or resonances).
- The mass formula has no shell effects; real masses differ by up to several MeV near magic numbers.
- The parameter sets are textbook starting points, not fits; check the source before quoting them.

## FAQs

**Why do the magic numbers need spin-orbit?** A central well gives groups at 2, 8, 20, 40, 70, 112. Spin-orbit splits the high-j level of each big shell (1f₇/₂, 1g₉/₂, 1h₁₁/₂, 1i₁₃/₂) down into the shell below, creating the closures 28, 50, 82 and 126.

**Why do protons and neutrons differ?** Protons feel the Coulomb repulsion, so their well is shallower at the edge, and the symmetry term changes the depth in nuclei with extra neutrons.

**What is a drip line?** The edge of nuclear existence: past it, a nucleus can lower its energy by releasing a neutron or proton.

**Can I trust the drip lines?** They are the formula's, with no shell effects; real drip lines (known only for light elements) differ.
