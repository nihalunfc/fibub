---
name: Stellar ionisation
num: 4412
shelf: science
code: T2112
section: stellar-astrophysics
title: "Stellar ionisation: Saha-Boltzmann ionisation fractions, Balmer line strength and spectral type online"
seoTitle: "Saha equation stellar ionisation and Balmer strength tool"
summary: "Ionisation fractions of hydrogen, helium, calcium, iron and 13 more elements from the Saha equation with real partition functions, the hydrogen n = 2 population that peaks near 9 to 10 thousand kelvin, and Ca II against H."
status: live
ads: false
order: 4412
icon: sliders
works: offline
updated: 2026-12-08
related: [stellar-structure, blackbody-calculator, spectral-line-identifier, cosmic-recombination]
sources:
  - "Saha, M. N. (1920), Ionization in the solar chromosphere, Philosophical Magazine 40, 472; Payne, C. H. (1925), Stellar atmospheres, Harvard Observatory Monographs."
  - "Barklem, P. S. and Collet, R. (2016), Partition functions and equilibrium constants for diatomic molecules and atoms of astrophysical interest, Astronomy and Astrophysics 588, A96, Table 8 (atomic partition functions, 500 to 10 000 K)."
  - "NIST Atomic Spectra Database, ionisation energies form, January 2022 release (physics.nist.gov/PhysRefData/ASD/ionEnergy.html)."
  - "Asplund, M., Amarsi, A. M. and Grevesse, N. (2021), The chemical make-up of the Sun: a 2020 vision, Astronomy and Astrophysics 653, A141 (solar photospheric abundances)."
  - "Pecaut, M. J. and Mamajek, E. E. (2013), Intrinsic colors, temperatures and bolometric corrections of pre-main-sequence stars, The Astrophysical Journal Supplement Series 208, 9 (dwarf effective temperature scale)."
  - "Checked against an independent scipy.constants implementation reading the same tables in tests/research2/stellar-ionisation.mjs."
flow:
  - { icon: sliders, label: "T and P_e" }
  - { icon: curve, label: "Stages" }
  - { icon: wave, label: "Payne curves" }
  - { icon: check, label: "Table" }
---

## What it does

The lines you see in a star's spectrum depend on how many atoms are in the right ionisation stage and the right energy level. The Saha equation gives the balance between ionisation stages in a gas in thermal equilibrium, and the Boltzmann factor gives the population of excited levels. Together they explain why hydrogen's Balmer lines are strongest in A stars near 9 to 10 thousand kelvin even though hydrogen is the same everywhere in a star: cooler, too few atoms are excited to n = 2; hotter, too few are neutral. Cecilia Payne's 1925 thesis used exactly this to show that the spectral sequence is a temperature sequence. This tool does that calculation with real data: partition functions of Barklem and Collet (2016) for 17 elements, NIST ionisation energies and solar abundances.

Give a temperature and an electron pressure (or a total gas pressure and let the tool find the electron pressure from the solar mix). You get the ionisation fractions of any of the 17 elements, the hydrogen n = 2 fraction, the Balmer strength relative to its peak, the Ca II against H population ratio and the Payne curves of several lines against temperature. A table mode takes a list of temperatures. It does not model line shapes or opacities (use [[radiative-transfer]] ideas for that), and the recombination of the early universe is a different problem in [[cosmic-recombination]]. Related tools: [[spectral-line-identifier]], [[blackbody-calculator]] and [[stellar-structure]].

## How to use it

1. Pick a spectral-type preset or type a temperature (2500 to 100 000 K).
2. Choose whether you give the electron pressure P_e or the total gas pressure P_g (as a log10 in dyn cm⁻²) and type it. Typical visible-layer values are log P_e of 1 to 2.5.
3. Pick the element for the stage plot and, if you like, a metal content [M/H].
4. Read the headline (nearest main-sequence spectral type and how strong the Balmer lines are compared with their peak), the table of fractions, and the three plots.
5. Under the plots paste a list of temperatures (each optionally followed by its own log pressure) and download the table as CSV.

## What each setting does

- **Temperature**: the Saha ratio rises steeply with it.
- **Electron pressure P_e**: more electrons push the equilibrium back toward the neutral stage (the ratio falls as 1/P_e). With P_g the tool solves for P_e so the electrons from all 17 elements are consistent with the gas pressure.
- **Metals [M/H]**: scales all abundances above helium; it matters for P_e at cool temperatures where metals supply the electrons.
- **Element**: which element's I, II and III fractions are plotted.

## The method

For stage i, N(i+1)/N(i) = (2 U(i+1)/U(i)) (2π m_e kT / h²)^(3/2) (kT / P_e) exp(−χ_i / kT), with partition functions U(T) interpolated in ln T from the tables of Barklem and Collet and χ_i from NIST. Excited levels follow N_n/N = (g_n / U) exp(−E_n / kT); for hydrogen n = 2 has g = 8 and E = 10.2 eV. The Payne curves show each lower level's population divided by its maximum over temperature.

## Worked example

At 9700 K (A0V) and P_e = 100 dyn cm⁻², hydrogen is 27 percent neutral and 73 percent ionised, the n = 2 fraction is 5.5 × 10⁻⁶, and the Balmer population peaks at 9520 K, just below this star. Lower the pressure to P_e = 10 and the peak slides to 8500 K; raise it to 300 and it moves to 10 100 K. Calcium is 92 percent doubly ionised at 9700 K but 99.7 percent singly ionised at 5770 K, which is why the Ca II H and K lines are strong in the Sun and weak in A stars.

## Limits

- The table stops at 10 000 K; above that ln U is extended along its last slope (flagged on the page), which is rough for the hottest stars. Ionisation-potential lowering (pressure ionisation) is not included.
- One zone at one T and P_e: a real atmosphere has a range of both. H⁻ and molecules are not included (they matter below about 5000 K for P_e).
- Line strengths also depend on oscillator strengths, damping and the number of absorbers, which this tool does not model; it gives populations.
- Local thermodynamic equilibrium only. Hot stars and giants depart from it.

## FAQs

**Why do the Balmer lines peak near 9 500 K?** The n = 2 fraction is neutral fraction times a Boltzmann factor; the first falls with temperature, the second rises. Their product peaks. The peak moves with pressure.

**Why is the Sun's Ca II so strong?** At 5770 K calcium is almost all singly ionised, and each ion has a ground state that is the lower level of the H and K lines, while hydrogen has very few atoms in n = 2.

**Where do the spectral types come from?** The dwarf sequence of effective temperatures of Pecaut and Mamajek (2013).
