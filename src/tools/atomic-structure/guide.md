---
name: Atomic structure
num: 4128
shelf: science
code: T1828
section: quantum-mechanics
title: "Atomic structure: orbital energies, radial densities, Slater's rules and ionisation energies for H to Kr"
seoTitle: "Atomic structure calculator: orbitals, Slater's rules, IE"
summary: "Solve the self-consistent central-field (Hartree-Fock-Slater or LDA) equations for any atom or positive ion from hydrogen to krypton: orbital energies, radial densities, effective nuclear charge, total energy, Slater's rules and first ionisation energies against NIST."
status: live
ads: true
order: 4128
icon: orbit
works: offline
updated: 2026-12-08
related: [hartree-fock, hydrogen-orbitals, hydrogen-spectrum, build-an-atom, diatomic-spectroscopy, rydberg-atoms]
sources:
  - "Slater, J. C. (1951), A simplification of the Hartree-Fock method, Physical Review 81, 385 (the X-alpha exchange); Kohn, W. and Sham, L. J. (1965), Self-consistent equations including exchange and correlation effects, Physical Review 140, A1133 (alpha = 2/3)."
  - "Herman, F. and Skillman, S. (1963), Atomic Structure Calculations, Prentice-Hall (the logarithmic radial variable and the Hartree-Fock-Slater scheme); Latter, R. (1955), Atomic energy levels for the Thomas-Fermi and Thomas-Fermi-Dirac potential, Physical Review 99, 510 (the tail correction)."
  - "Vosko, S. H., Wilk, L. and Nusair, M. (1980), Accurate spin-dependent electron liquid correlation energies for local spin density calculations, Canadian Journal of Physics 58, 1200 (correlation fit V); Slater, J. C. (1930), Atomic shielding constants, Physical Review 36, 57 (the screening rules)."
  - "Checked by fibub against an independent SciPy implementation (sparse shift-invert eigensolver on a finer grid), exact hydrogenic energies, the virial theorem, the NIST LDA total energies of He, Ne and Ar (Kotochigova, Levine, Shirley, Stiles and Clark, 1997), Hartree-Fock energies (Clementi and Roetti, 1974) as a sanity bound, and NIST first ionisation energies; see tests/research2/atomic-structure.mjs."
flow:
  - { icon: sliders, label: "Atom" }
  - { icon: calculator, label: "Solve" }
  - { icon: chart, label: "Shells" }
  - { icon: check, label: "Compare" }
---

## What it does

In an atom with many electrons, each electron feels the nucleus and the average field of the others. The **central-field** picture solves for one electron at a time in that spherical field, then rebuilds the field from all the orbitals, and repeats until it stops changing (a **self-consistent field**). It is the method behind the classic Hartree-Fock-Slater tables and the atomic part of density-functional codes, and it is what people mean by "atomic structure codes" for orbital energies and radial densities.

Choose any neutral atom or positive ion from hydrogen to krypton and you get:

- the **orbital energies** (1s, 2s, 2p, ...), their mean radius and the radius where each orbital peaks;
- the **total energy** split into kinetic, nuclear attraction, electron repulsion and exchange-correlation;
- the **radial distribution** of every subshell and of all the electrons, which shows the shell structure, and the **effective nuclear charge** Z_eff(r) felt at each radius;
- **Slater's rules**: his screening constant, effective charge Z*, orbital energy and radius for each subshell, beside the self-consistent numbers;
- the **first ionisation energy** two ways, compared with the measured value, and a scan of all 36 elements.

For molecules and Gaussian basis sets, use [[hartree-fock]]; for the shapes of the single-electron orbitals that these atoms are built from, see [[hydrogen-orbitals]], and for the spectral lines of the simplest atom [[hydrogen-spectrum]].

## How to use it

1. Pick the element and, for an ion, its charge. The standard ground-state configuration is shown (the Madelung order with the chromium and copper exceptions; cations lose their outermost electrons first, so Fe²⁺ is 3d⁶).
2. Choose the model. LDA (Dirac exchange plus Vosko-Wilk-Nusair correlation) is the usual choice. The X-alpha options are exchange-only: α = 2/3 is the local-density value, α = 0.7 gives total energies closest to Hartree-Fock, and α = 1 is the original Slater and Herman-Skillman choice.
3. Read the result, the orbital table and the plots. Type your own configuration such as `1s2 2s2 2p5` or `[Ne] 3s2 3p4` for excited or unusual states.
4. Press "Compute H to Kr" to compare the model's ionisation energies with the NIST values for the whole first four rows.

## What each setting does

- **Charge**: 0 for the atom, 1 for the singly charged ion, and so on up to Z − 1. Negative ions are not supported (local models do not bind the extra electron).
- **Latter tail correction**: far from the atom a real electron sees −(charge + 1)/r, but local models fall off too fast. The correction switches to that form beyond the point where the two cross. It moves the outer orbital energies much closer to measured ionisation energies and no longer obeys the virial theorem.
- **Configuration box**: overrides the standard configuration. Open shells are spread evenly over all their orbitals (a spherical average), so no term splitting is shown.

## The method

The radial equation for P(r) = r R(r) is −½ P'' + [l(l+1)/(2r²) + V(r)] P = ε P, with V = −Z/r + V_H + v_xc. In the variable x = ln r and with P = e^(x/2) y it becomes −½ y'' + [(l+½)²/2 + r² V] y = ε r² y, which is solved by second-order finite differences on a uniform grid in x (step 0.008, from 10⁻⁶/Z to 60 bohr). The k-th eigenvalue is found by Sturm-sequence bisection and the eigenvector by inverse iteration. The Hartree potential comes from the radial charge inside and outside r, and the exchange potential is v_x = −(3α/2)(3/π)^(1/3) ρ^(1/3). The density is mixed linearly (with a step that shrinks if the change grows) until it and the energy are stable to 10⁻⁸. The total energy is E = Σ f ε − E_H − ∫ρ v_xc + E_xc.

## Worked example

Neon with LDA: the 1s, 2s and 2p energies are −30.31, −1.323 and −0.498 hartree, and the total energy is −128.233 hartree, which agrees with the NIST local-density table value (−128.2335) to 0.0003 hartree and with an independent SciPy solution to 0.0002. The energy of Ne⁺ minus the energy of Ne gives 22.68 eV for the ionisation energy (measured 21.56 eV), while minus the 2p orbital energy gives only 13.55 eV, which is how local functionals typically behave. Slater's rules give Z* = 5.85 for 2p. For sodium, Slater's 3s effective charge is 11 − (8 × 0.85 + 2 × 1.00) = 2.20, and the model's energy difference gives 5.16 eV against the measured 5.14 eV. For helium with X-alpha 2/3, E = −2.72363 hartree and the virial ratio is 1.000002.

## Limits

Production atomic codes also treat spin polarisation and individual terms of open shells (the multiplet structure), relativistic effects (important past about Z = 30 for inner shells), Hartree-Fock and configuration-interaction correlation, and elements beyond krypton. Here the density is spherical and spin-unpolarised, so open-shell atoms such as carbon or iron have ionisation energies off by 1 to 2 eV, and negative ions are left out. The LDA total energies for He, Ne and Ar match NIST to 0.0003 hartree, but correlation here is the VWN fit only.

## FAQs

**Why is the outer orbital energy so different from the ionisation energy?** In exact density-functional theory the highest orbital energy equals the ionisation energy, but local functionals have the wrong tail and a self-interaction error, so their outer orbitals are too weakly bound. The Latter correction repairs the tail, and the energy-difference ("ΔSCF") method does not use the orbital energy at all.

**Why does Cu have 4s¹ and Cr 4s¹ 3d⁵?** Half-filled and filled 3d shells are extra stable. The tool uses these textbook exceptions for the starting configuration; you can type any other configuration to compare.

**How accurate is Slater's rule?** Roughly 10 to 30 percent in orbital energy. It is a quick estimate that explains trends such as why the effective charge felt by an outer electron grows across a period.

**Is anything uploaded?** No. The calculation runs in a Web Worker on your device.
