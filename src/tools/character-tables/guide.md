---
name: Character tables
num: 4338
shelf: science
code: T2038
section: pure-mathematics
title: "Character tables: point groups, direct products and IR and Raman activity of molecular vibrations"
seoTitle: "Character table generator for point groups"
summary: "Character tables of the 32 crystallographic point groups, any molecular point group (Cn, Cnv, Dnh, Td, Oh, Ih ...) and small finite groups; reduce a representation, multiply irreps, and get the vibrational modes of a molecule with their infrared and Raman activity."
status: live
ads: true
order: 4338
icon: sliders
works: offline
updated: 2026-12-08
related: [point-group-finder, group-explorer, group-maker, vsepr-shapes, crystal-field-calculator, ir-band-finder]
sources:
  - "Character tables are computed here from the symmetry operations, not copied: Burnside, W. (1911), Theory of Groups of Finite Order; Dixon, J. D. (1967), High speed computation of group characters, Numer. Math. 10, 446. They are checked against an independent numpy eigen-solver, the orthogonality relations and the standard textbook results."
  - "Labels and conventions (Mulliken symbols, subscripts 1 and 2, primes, C2' and C2''): Cotton, F. A. (1990), Chemical Applications of Group Theory, 3rd ed., Wiley. Vibrational analysis from unshifted atoms: Wilson, E. B., Decius, J. C. and Cross, P. C. (1955), Molecular Vibrations, McGraw-Hill."
  - "Hermann-Mauguin symbols and crystal systems of the 32 crystallographic point groups: International Tables for Crystallography, Vol. A."
  - "C60 coordinates: the truncated icosahedron, even permutations of (0, 1, 3 phi), (1, 2 + phi, 2 phi), (phi, 2, 2 phi + 1) with all sign changes."
flow:
  - { icon: sliders, label: "Group" }
  - { icon: table, label: "Table" }
  - { icon: flask, label: "Molecule" }
  - { icon: check, label: "IR, Raman" }
---

## What it does

A character table lists, for each symmetry class of a group, the trace of every irreducible representation. It tells chemists which molecular vibrations can be seen in the infrared or Raman spectra, which atomic orbitals mix, and which transitions are allowed; it tells physicists how crystal states split. This tool builds the table for you instead of looking it up. Choose one of the 32 crystallographic point groups, type any molecular point group (C5v, D4d, S8, Ih ...), or pick a small abstract group (cyclic, dihedral, S3 to A5, the quaternion group), and you get the classes, the irreducible representations with Mulliken labels, and for point groups the functions (x, y, z, rotations, quadratics) that transform like each one. It does the everyday jobs people open a computer-algebra system such as GAP for: reduce a reducible representation, multiply representations, take symmetric and antisymmetric squares, and analyse the vibrations of a molecule.

If you only have the shape of a molecule, find its group first with the [[point-group-finder]]; to explore any small group's subgroups and cosets, use the [[group-explorer]].

## How to use it

1. Pick a group from the list, or type a name. Names are a letter, an order and a suffix: C3v, D4h, S6, Td, Oh, Ih. The table appears with one row per irreducible representation and one column per class (the number in front of the class is its size).
2. **Reduce a representation**: type one character per class (in the column order). The tool says which irreps it contains, such as "A1 + E". The buttons fill in the characters of x, y, z or of the rotations.
3. **Products and squares**: choose two irreps to see their direct product, and the symmetric and antisymmetric squares of the first. The product contains the totally symmetric irrep exactly when the two irreps are the same (or conjugate), which is the selection rule for matrix elements.
4. **Vibrations of a molecule**: pick an example or paste atoms (element, x, y, z) in the group's standard orientation, with the main axis along z and the centre at the origin. The tool finds how every operation moves each atom, counts the atoms left in place, builds the reducible representation of all 3N motions, subtracts translations and rotations, and reduces what is left. Modes that transform like x, y or z are infrared active; those that transform like x^2, xy and so on are Raman active. It also lists symmetry-adapted combinations of an s orbital on each atom.

## The method

The classes come from conjugation. The characters come from the Burnside-Dixon method: the class-multiplication numbers a(j,k,l) form commuting matrices whose joint eigenvectors give the characters; a random combination of them is made symmetric and diagonalised, and the two members of a complex-conjugate pair are merged into the real two-dimensional representation chemists write as E. The number of times irrep i appears in a representation with characters chi is the sum over classes of size times chi times chi_i, divided by the order. The 3N representation has character (unshifted atoms) x (chi of a rotation matrix); translations transform as x, y, z, rotations as the axial vector.

## Worked example

Methane has Td symmetry (order 24, five classes: E, 8C3, 3C2, 6S4, 6 sigma_d). The class counts of unshifted atoms are 5, 2, 1, 1, 3, so Gamma(3N) = A1 + E + T1 + 3T2, subtract T2 (translations) and T1 (rotations) to get Gamma(vib) = A1 + E + 2T2: nine vibrations. Only T2 transforms like x, y, z, so there are two infrared bands; A1, E and T2 all transform like quadratic functions, so there are three Raman bands. For C60 (Ih, 120 operations) the tool gives 2Ag + 3T1g + 4T2g + 6Gg + 8Hg + Au + 4T1u + 5T2u + 6Gu + 7Hu: just 4 infrared-active and 10 Raman-active modes among 174 vibrations. Every table was checked against an independent numpy calculation.

## Limits

The point groups are finite (C-infinity v and D-infinity h for linear molecules are not included; use a finite subgroup such as C2v or D2h and expect the degeneracy information to be incomplete). Subscripts and primes follow Cotton's conventions for the standard orientation; textbooks differ for B1 and B2 in some groups (planar C2v, D6h) depending on which axes are chosen, so check the axis convention when you compare with a book. The tool does not do space groups, double groups or spinor representations, and the vibration analysis assumes the molecule is already in the standard orientation.

## FAQs

**Why are some irreps shown as E with characters like -1 for C3?** In C3 the two one-dimensional irreps have complex characters; they always appear together, so they are shown as one real two-dimensional irrep.

**Why can a vibration be both IR and Raman active?** Only in groups without a centre of inversion. With a centre, the two selection rules are mutually exclusive.

**What is the number in front of a class?** How many operations it contains. Each class counts once in a sum, weighted by that number.
