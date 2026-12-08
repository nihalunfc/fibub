---
name: Neutrino oscillations
num: 3607
shelf: science
code: T1383
section: nuclear-and-particle-physics
title: "Neutrino oscillations calculator: three-flavour PMNS, matter effects and Earth oscillograms online"
summary: "Compute three-flavour neutrino oscillation probabilities in vacuum, constant matter and the layered Earth, with antineutrinos, CP asymmetry, oscillograms and presets for T2K, NOvA, DUNE and JUNO."
status: live
ads: true
order: 3607
icon: sliders
works: offline
updated: 2026-12-07
related: [relativistic-kinematics, decay-chain, invariant-mass, upper-limits, quantum-dynamics]
sources:
  - "Default parameters: NuFIT 6.0 (Esteban, Gonzalez-Garcia, Maltoni, Schwetz and Zhou, 2024, JHEP 12, 216, arXiv:2410.05380), best fit without SK atmospheric data. Check the official source (nu-fit.org) for newer fits."
  - "Method: Wolfenstein (1978), Phys. Rev. D 17, 2369 and Mikheyev and Smirnov (1985), Sov. J. Nucl. Phys. 42, 913 for matter effects; Barger, Whisnant, Pakvasa and Phillips (1980), Phys. Rev. D 22, 2718 for the three-flavour constant-density problem; Dziewonski and Anderson (1981), Phys. Earth Planet. Inter. 25, 297 for the Earth's layers. Checked against scipy's matrix exponential."
flow:
  - { icon: flask, label: "Pick setup" }
  - { icon: sliders, label: "Mixing" }
  - { icon: curve, label: "Plot" }
  - { icon: check, label: "Read out" }
---

## What it does

This tool does the everyday jobs people open GLoBES or nuCraft for when they want a quick answer: the **chance that a neutrino born as one flavour (electron, muon or tau) is found as another** after travelling some distance, using the full three-flavour theory. You give the six mixing parameters (three angles, the CP phase and two mass splittings, with normal or inverted ordering) and choose the setting: empty space, a slab of rock of constant density, or a path through the layered Earth. The result is plotted against energy, distance or L/E, and you can switch on antineutrinos, plot the CP asymmetry, or draw an **oscillogram** (probability as a colour map of energy against zenith angle).

The defaults are the best-fit values from the NuFIT global analysis (October 2024, without Super-Kamiokande atmospheric data); the source and date are shown on the page, and you should check the official source for newer fits. Presets set up the classic cases: T2K (295 km), NOvA (810 km), DUNE (1300 km), JUNO and reactor antineutrinos (52.5 km), atmospheric neutrinos crossing the Earth, and a two-flavour demonstration of the MSW resonance. Work out the energies and kinematics of the beam first with [[relativistic-kinematics]], and compare lifetimes and branching in [[decay-chain]] or limits with [[upper-limits]].

## How to use it

1. Pick an example, or choose what to plot. The default is the DUNE setup: muon neutrinos over 1300 km through rock.
2. Set the matter: vacuum, constant density (type the density and the electron fraction Ye) or the Earth (type the cosine of the zenith angle; edit the layers if you like).
3. Choose the starting flavour. The three curves are the chances of arriving as e, μ and τ and always add up to 1. Tick **Antineutrinos** to switch kind, or leave "Also draw the other kind" ticked to see both.
4. Change any mixing parameter. Press **Reset to NuFIT values** to go back.
5. Type an energy under "Numbers at one point" to read the full 3 x 3 probability tables, the Jarlskog invariant and the oscillation lengths. Download the data (CSV), the plot (SVG or PNG), or a report as an image, PDF or Word file.

## What each setting does

- **Mass ordering**: normal means m3 is the heaviest; inverted means m3 is the lightest. The splitting box follows the NuFIT convention Δm²3ℓ: for normal ordering it is Δm²31 and must be positive (a negative value is refused, because it is an inverted-ordering number and would otherwise quietly run as the wrong ordering). For inverted ordering you can type Δm²32 exactly as papers print it (negative, for example -2.510e-3) or just its size (2.510e-3); both give Δm²32 = -2.510e-3 and Δm²31 = Δm²21 - 2.510e-3 eV². Only these two orderings are supported.
- **δCP**: the phase that makes neutrinos and antineutrinos oscillate differently. 0 and 180 degrees mean no CP violation.
- **CP asymmetry**: P(να→νβ) minus P(ν̄α→ν̄β) for energies you choose, for your δCP and for 0, 90, 180 and 270 degrees. Matter makes a false asymmetry, because the Earth contains electrons but no positrons.
- **Probability against distance** and **against L/E**: fix the energy and vary the distance. In vacuum the result depends only on L/E.
- **Oscillogram**: cos(zenith) = -1 is straight up through the Earth's centre; 0 is horizontal. The layers (outer radius km, density g/cm³, Ye) are PREM-like averages and can be edited.
- **Two-flavour MSW**: a simplified model with one angle and one mass splitting that shows the resonance density, the mixing angle in matter and the levels that almost cross.

## How it works

The state evolves with the Hamiltonian H = (1/2E) [ U diag(0, Δm²21, Δm²31) U† + diag(A, 0, 0) ] in the flavour basis, where U is the PMNS matrix in the standard parametrisation and A = 2√2 G_F N_e E is the matter term (A = 1.5265 x 10⁻⁴ eV² x Ye x ρ[g/cm³] x E[GeV]). For antineutrinos δCP changes sign and A changes sign. The tool diagonalises this 3 x 3 Hermitian matrix exactly (a complex Jacobi method) and forms exp(-i 2.5338 (L/E) X) with L in km, E in GeV and X in eV². For several layers the matrices are multiplied in the order of travel. The probability is P(α→β) = |S_βα|². In vacuum with only two flavours this reduces to P = sin²2θ sin²(1.267 Δm² L/E). The MSW resonance for two flavours occurs when A = Δm² cos 2θ, where the mixing angle in matter reaches 45 degrees.

## Worked example

With the NuFIT normal-ordering values, a 2.5 GeV muon neutrino over 1300 km (DUNE) arrives as an electron neutrino with probability 0.0488 in vacuum, 0.0723 in rock of 2.848 g/cm³ and, as an antineutrino in the same rock, 0.0292. At T2K (0.6 GeV, 295 km, 2.6 g/cm³) the neutrino value is 0.0523. A two-flavour resonance with θ = 33.4 degrees, Δm² = 7.5 x 10⁻⁵ eV² and a 10 MeV neutrino needs 38.71 g/cm³, where the mixing angle in matter is exactly 45 degrees. These match scipy's matrix exponential of the same Hamiltonian to better than 10⁻⁶.

## Limits

The tool computes probabilities, not event rates: there are no fluxes, cross sections, detector responses or fits (GLoBES does those). Matter profiles are layers of constant density; there is no smoothly varying Sun profile (only the adiabatic formula in the MSW demo), no decoherence, no sterile neutrinos and no non-standard interactions. The detector is placed at the surface. Majorana phases do not affect oscillations and are left out.

## FAQs

**Why do neutrinos and antineutrinos differ even when δCP is 0?** Ordinary matter contains electrons and no positrons, so it acts on neutrinos and antineutrinos with opposite sign. Use vacuum to isolate genuine CP violation.

**Why is the oscillogram dark in the middle at high energy?** Above about 10 GeV the oscillation length is longer than the Earth, so little happens except near the vertical.

**Which parameters are known best?** θ12, θ13 and the mass splittings are measured to a few percent; the octant of θ23, the mass ordering and δCP are still open, which is why DUNE and Hyper-Kamiokande exist.

**Are the numbers official?** No. The defaults come from a published fit and the formulas are standard, but check the official source for current values before using them in a paper.
