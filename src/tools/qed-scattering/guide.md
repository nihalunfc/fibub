---
name: QED scattering
num: 4051
shelf: science
code: T1751
section: nuclear-and-particle-physics
title: "QED scattering: Bhabha, Møller, Compton, Mott and pair annihilation cross sections online"
seoTitle: "QED cross section calculator: Compton, Bhabha, Mott"
seoDescription: "Free QED cross section calculator: e+e- to mu+mu-, Bhabha, Moller, Klein-Nishina Compton, Mott and pair annihilation, with angular plots, totals and CSV."
summary: "Work out the textbook tree-level cross sections of quantum electrodynamics: muon and tau pairs, Bhabha, Møller, Compton (Klein-Nishina), Mott scattering and electron-positron annihilation into two photons, with angular distributions and totals."
status: live
ads: true
order: 4051
icon: curve
works: offline
updated: 2026-12-08
related: [rutherford-scattering, photon-transport, relativistic-kinematics, feynman-diagram, invariant-mass]
sources:
  - "Peskin, M. E. and Schroeder, D. V. (1995), An Introduction to Quantum Field Theory, Addison-Wesley: e+e- to mu+mu- (section 5.1), Bhabha scattering (Problem 5.2), Compton and pair annihilation (sections 5.5 and 5.6, Problem 5.3)."
  - "Halzen, F. and Martin, A. D. (1984), Quarks and Leptons, Wiley, chapters 5 and 6: Mott, Moller and Bhabha cross sections."
  - "Klein, O. and Nishina, Y. (1929), Z. Phys. 52, 853. Mott, N. F. (1929), Proc. R. Soc. A 124, 425. Dirac, P. A. M. (1930), Proc. Camb. Phil. Soc. 26, 361."
  - "Constants: fine-structure constant 1/137.035999, electron mass 0.51099895 MeV, 1 GeV^-2 = 0.3893794 mb (CODATA 2018, PDG 2024)."
  - "Checked in tests/research2/qed-scattering.mjs against a numpy program that builds Dirac spinors and gamma matrices and adds up |M|^2 over all spins and photon polarisations, so no formula is shared with the page."
flow:
  - { icon: sliders, label: "Process" }
  - { icon: curve, label: "Angles" }
  - { icon: check, label: "Total" }
---

## What it does

Quantum electrodynamics (QED) says how charged particles and light scatter. At lowest order in the coupling, every cross section in a textbook is a short formula built from Feynman diagrams. This page evaluates six of them: an electron and positron making a pair of muons, taus or quarks; Bhabha scattering (e⁺e⁻ → e⁺e⁻); Møller scattering (e⁻e⁻ → e⁻e⁻); Compton scattering by the Klein-Nishina formula; Mott scattering of an electron by a point nucleus; and the annihilation of a positron with an electron into two photons. It is the free in-browser version of the calculation people otherwise do by hand or in a short script when they need the numbers of a QED problem set, a detector estimate or a sanity check on a Monte Carlo generator.

You choose the process and the energy, and the page shows the total cross section in sensible units (barn down to attobarn), the angular distribution dσ/dΩ as a plot and a table, and the total against energy over two orders of magnitude. Everything is unpolarised and at lowest order: no radiative corrections, no Z boson and no nuclear structure. The sentence under the result tells you when to stop trusting a number. For the particle bookkeeping before the cross section, see [[feynman-diagram]] and [[relativistic-kinematics]]; for the classical limit of Mott scattering, see [[rutherford-scattering]]; and for what happens to photons after a Compton collision, see [[photon-transport]].

## How to use it

1. Pick a **Process**, or an **Example** (for instance "Caesium-137 gamma ray (662 keV)").
2. Type the **energy**. Its meaning and unit change with the process: the total collision energy √s in GeV for the electron-positron and Møller processes, the photon energy in keV for Compton, the electron's kinetic energy in MeV for Mott, and the positron's kinetic energy in keV for annihilation (the electron is at rest).
3. Read the total, the numbers under it and the plots. Tick **Logarithmic vertical axis** when the distribution is very peaked.
4. **Copy result**, **Download angular distribution (CSV)** or save the whole page as an image, PDF or Word file.

## What each setting does

- **Final fermion** (muon pairs): muon, tau, or your own mass, charge and number of colours. A quark pair has charge 2/3 or −1/3 and 3 colours, which multiplies the rate by 3Q².
- **Nuclear charge Z** (Mott): the point nucleus is assumed heavy, so it does not recoil.
- **Largest |cos θ| for the total** (Bhabha, Møller): the cross sections are infinite straight ahead, so the total is taken over |cos θ| up to this value, as detectors do.
- **Smallest angle** (Mott): the total above this angle, in closed form.

## The formulas

All formulas are shown on the page under "The formula". With s the square of the centre-of-mass energy, α = 1/137.036 and β the speed of the final fermion: e⁺e⁻ → f f̄ gives dσ/dΩ = N_c Q² α² β/(4s) [1 + cos²θ + (1 − β²) sin²θ], and a total of 4πα²/(3s) = 86.8 nb/s[GeV²] for massless particles. Compton scattering has dσ/dΩ = (α²/2m²)(ω′/ω)²[ω′/ω + ω/ω′ − sin²θ] and goes to the Thomson cross section 0.6652 barn at low energy. Mott scattering is Rutherford scattering times 1 − β² sin²(θ/2).

## Worked example

Muon pairs at √s = 10 GeV: β = 0.99994, so the total is 86.8 nb / 100 × β(3 − β²)/2 = 0.8685 nb (the page shows 868.5 pb). Tau pairs at the same energy give 0.8631 nb, a little less because the taus are slower.

Gamma rays of caesium-137 (662 keV) on electrons at rest: the total is 0.2561 barn per electron, which is 0.385 times the Thomson value, and a photon thrown straight back keeps 184.3 keV. Bhabha scattering at 10 GeV with |cos θ| ≤ 0.9 gives 39.46 nb. Gold with 10 MeV electrons, above 5°, gives a Mott total of 1.916 × 10³ barn, and at 90° the Mott cross section is only 0.501 of Rutherford's.

## Limits

This is lowest-order QED. It leaves out radiative corrections (photons radiated or exchanged in loops), which change e⁺e⁻ cross sections by several percent; the Z boson, so the electron-positron formulas stop around 60 GeV; electron mass in the Bhabha and Møller formulas (use √s of at least a few MeV); polarised beams; and nuclear recoil and nuclear size in Mott scattering (use a form factor for real nuclei above a few tens of MeV). Full event generators and loop packages do all of these.

## FAQs

**Why does Bhabha scattering have an angle cut?** The photon exchanged between the two particles reaches infinitely far, so the cross section grows without limit as the scattering angle goes to zero. Real detectors cannot see the beam pipe.

**Why does the muon cross section fall off with energy?** Only the photon has any strength here, and the cross section shrinks like 1/s. That is why muon pairs are used to measure the luminosity of a collider.

**Why two photons and not one in annihilation?** One photon cannot carry away the momentum and energy of the pair in every frame; at least two are needed.

**Is Mott the same as Rutherford?** At low speed, yes. At high speed the electron's spin makes backward scattering rarer by the factor 1 − β² sin²(θ/2).
