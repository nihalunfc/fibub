---
name: Madelung energy
num: 4123
shelf: science
code: T1823
section: crystallography
title: "Madelung energy: Ewald sum, Madelung constant and lattice energy online"
seoTitle: "Madelung constant calculator: Ewald sum, lattice energy"
seoDescription: "Free Madelung constant and lattice energy calculator: Ewald sum for any typed crystal, Born-Landé, Born-Mayer, Kapustinskii and the Born-Haber cycle."
summary: "Type a crystal (cell and charged ions) or pick NaCl, CsCl, zinc blende, fluorite, rutile or perovskite, and get its Ewald energy, Madelung constant, ion potentials, Born-Landé, Born-Mayer and Kapustinskii lattice energies and a Born-Haber cycle."
status: live
ads: true
order: 4123
icon: sigma
works: offline
updated: 2026-12-08
related: [cif-viewer, lattice-packings, bond-enthalpy, thermochemistry-calculator, xrd-peak-calculator, band-structure]
sources:
  - "Ewald, P. P. (1921), Annalen der Physik 369, 253: the Ewald summation. Formulation with the self term and the neutralising background: de Leeuw, S. W., Perram, J. W. and Smith, E. R. (1980), Proceedings of the Royal Society A 373, 27."
  - "Born, M. and Landé, A. (1918), Verhandlungen der Deutschen Physikalischen Gesellschaft 20, 210; Born, M. and Mayer, J. E. (1932), Zeitschrift für Physik 75, 1 (the exponential repulsion, rho about 0.345 Angstrom)."
  - "Kapustinskii, A. F. (1956), Quarterly Reviews of the Chemical Society 10, 283: K = 1.2025e-4 J m/mol and d = 3.45e-11 m, as given on the Kapustinskii equation page of Wikipedia. Ionic radii: Shannon, R. D. (1976), Acta Crystallographica A 32, 751 (six-fold coordination)."
  - "Checked against an independent numpy/scipy Ewald sum with different splitting parameters and cutoffs, the tabulated Madelung constants of NaCl, CsCl, zinc blende, wurtzite and fluorite, and the Wigner constant of a lattice of point charges in a uniform background (tests/research2/madelung-energy.mjs)."
flow:
  - { icon: sliders, label: "Crystal" }
  - { icon: sigma, label: "Ewald sum" }
  - { icon: check, label: "Energies" }
---

## What it does

The Madelung energy is the electrostatic energy of the ions in a crystal, treated as point charges. It is the biggest single term in the lattice energy of a salt, but the sum is awkward: the Coulomb potential falls off as 1/r, so adding up shells of ions gives a result that depends on the order and on the shape of the shells. Ewald's method cures that by splitting each charge into a sharp part and a smooth Gaussian cloud. The sharp part converges fast in real space, the smooth part converges fast in reciprocal space, and the answer does not depend on how you cut the sum. This tool does the Ewald sum for any periodic arrangement of charges you type, so you are not limited to a table of constants. It does the everyday jobs people write a short Ewald script for, or open a materials package for: the Madelung constant of a structure, the lattice energy by the Born-Landé, Born-Mayer and Kapustinskii equations, the Madelung potential at each ion, and a Born-Haber cycle to compare with experiment. It is not affiliated with any package.

Pick an example (NaCl, KCl, MgO, CsCl, zinc blende, wurtzite, fluorite, antifluorite, rutile, SrTiO3) or edit the cell and the ions. For the step before, read the structure in [[cif-viewer]] and get packing ideas from [[lattice-packings]]; for the step after, compare with the energies in [[bond-enthalpy]] and [[thermochemistry-calculator]].

## How to use it

1. Choose an example. The Madelung constant, energies and ion potentials appear at once.
2. Or enter the cell (lengths in Å, angles in degrees) and one ion per line: name, charge in units of e, then x y z as fractions of the cell. You can type 1/3 or 0.3333.
3. Read the Madelung constant and the electrostatic lattice energy. The table gives the potential at each kind of ion.
4. Set the Born exponent n, the Born-Mayer ρ and the two ionic radii. The lattice-energy table compares the models.
5. Type the five Born-Haber numbers (or keep the typical values filled in for the example) to close the cycle and see how far the models are from the measured lattice enthalpy.
6. Copy the result, download the ions as CSV, or download the report.

## What each setting does

- **Cell and ions**: the structure. Charges are oxidation states you choose; the cell must add up to zero charge, or a uniform neutralising background is added and the tool warns that the number is not a lattice energy.
- **Born exponent n**: how steeply the repulsion between touching ions rises, as 1/r^n. Average the noble-gas cores of the two ions (He 5, Ne 7, Ar 9, Kr 10, Xe 12): 8 for NaCl.
- **Born-Mayer ρ**: the softness of the exponential repulsion. 0.345 Å works for most halides and oxides.
- **Radii**: only for Kapustinskii's equation, which needs no structure. Shannon radii for six neighbours are filled in for the examples.
- **Born-Haber values**: formation enthalpy, sublimation, total ionisation energy, atomisation of the non-metal and total electron affinity, all in kJ/mol per formula unit.

## How it works

The energy of the cell is E = E_real + E_recip + E_self + E_bg, with E_real = ½ Σ q_i q_j erfc(α r)/r over all pairs and images within a cutoff, E_recip = (2π/V) Σ over k ≠ 0 of exp(−k²/4α²)/k² times |S(k)|², S(k) = Σ q_j exp(i k·r_j), E_self = −(α/√π) Σ q_i² and E_bg = −π Q²/(2Vα²) for a net charge Q. The splitting α is chosen to balance the two sums and the cutoffs keep the first neglected terms below 1e-14; the page runs a second α as a check and shows the difference. The Madelung constant is defined here by the energy per formula unit E = −M |z⁺z⁻| e²/(4πε₀ r₀), with r₀ the shortest distance between a cation and an anion. The lattice energy is U = U_el (1 − 1/n) (Born-Landé), U = U_el (1 − ρ/r₀) (Born-Mayer), and Kapustinskii's U = K ν |z⁺z⁻|/(r⁺ + r⁻) (1 − d/(r⁺ + r⁻)). The Born-Haber cycle closes as ΔHf = sublimation + atomisation + ionisation + electron affinity + U.

## Worked example

NaCl (a = 5.64 Å, Z = 4) gives M = 1.747565 with r₀ = 2.820 Å, in agreement with the textbook value and with the exact sum; the energy per formula unit is −8.9235 eV, or −861.0 kJ/mol. Born-Landé with n = 8 gives −753.4 kJ/mol, Born-Mayer with ρ = 0.345 Å gives −755.7 kJ/mol, and Kapustinskii with radii 1.02 and 1.81 Å gives −746.2 kJ/mol. The typical Born-Haber numbers (−411.2, 107.5, 495.8, 121.7, −348.6) give a measured lattice enthalpy of −787.6 kJ/mol, so the models are about 4 to 5 % low, as is usual for point-ion models. Other values reproduced: CsCl 1.762675, zinc blende 1.6381, ideal wurtzite 1.6413, fluorite 2.51939 (with r₀ the Ca-F distance). The same sums were done by an independent numpy/scipy program and agree to 1e-14.

## Limits

This is the ionic point-charge model. It has no polarisation, covalency, van der Waals terms, zero-point energy or thermal correction (the difference between lattice energy and lattice enthalpy, a few kJ/mol, is ignored), and charges are whole oxidation states you choose, not computed. Real packages (GULP, pymatgen) also fit shell models and relax the structure. Madelung constants of low-symmetry crystals depend on the length used; the energy does not.

## FAQs

**Why is the Madelung constant not unique?** The energy is, but M divides it by a length and a charge product. Books use r₀, a, or the cube root of the cell volume, and 2, ν or per-ion-pair charges. This tool shows M for r₀ and for the cell edge a, and states its convention.

**Why does CsCl have a bigger M than NaCl but a smaller energy per ion?** M is per unit of distance: CsCl has more neighbours (8) at a longer r₀.

**Why do the models fall short of the Born-Haber value?** They leave out dispersion and covalent bonding, which add several percent for heavier halides.

**Can I paste a CIF?** Not directly: copy the cell and the fractional coordinates from [[cif-viewer]] and add the charges.
