---
name: Hartree-Fock
num: 3950
shelf: science
code: T1651
section: computational-chemistry
title: "Hartree-Fock calculator: RHF, UHF and MP2 with STO-3G online"
summary: "Run restricted and unrestricted Hartree-Fock and MP2 on small molecules (H to Ne) with the STO-3G basis: energies, orbitals, Mulliken charges, dipole moment and bond-length scans, in your browser."
status: live
ads: true
seoTitle: "Hartree-Fock calculator: RHF, UHF, MP2 online"
order: 3950
icon: sliders
works: offline
updated: 2026-12-08
related: [molecular-dynamics, molecule-viewer, bond-enthalpy, thermochemistry-calculator, diatomic-spectroscopy, hydrogen-orbitals, atomic-structure, quantum-monte-carlo]
sources:
  - "Method: Roothaan (1951), Rev. Mod. Phys. 23, 69 (RHF); Pople and Nesbet (1954), J. Chem. Phys. 22, 571 (UHF); Moller and Plesset (1934), Phys. Rev. 46, 618 (MP2); Pulay (1980), Chem. Phys. Lett. 73, 393 (DIIS); McMurchie and Davidson (1978), J. Comput. Phys. 26, 218 (integrals); Hehre, Stewart and Pople (1969), J. Chem. Phys. 51, 2657 (STO-3G); Mulliken (1955), J. Chem. Phys. 23, 1833 (population analysis). Textbook: Szabo and Ostlund (1989), Modern Quantum Chemistry. Checked against an independent numpy/scipy implementation and textbook energies."
flow:
  - { icon: flask, label: "Molecule" }
  - { icon: sliders, label: "Method" }
  - { icon: curve, label: "Solve SCF" }
  - { icon: eye, label: "Read results" }
---

## What it does

This tool does the everyday jobs people open PySCF or Gaussian for when they want a first quantum-chemistry answer on a small molecule. You type the atoms and coordinates (hydrogen to neon, up to 30 basis functions, roughly the size of ethane), the charge and the spin multiplicity, and it runs a restricted (RHF, closed shell) or unrestricted (UHF, open shell) Hartree-Fock calculation in the minimal STO-3G basis, with an optional second-order Moller-Plesset (MP2) correlation correction and, for closed-shell molecules, configuration interaction beyond it: CISD or full CI (FCI). It reports the total energy and its parts, every orbital energy, the HOMO and LUMO, Mulliken atomic charges, the dipole moment and, for UHF, the spin contamination <S squared>. A bond-length scan draws the potential energy curve and finds its minimum.

Everything is computed here in your browser, from the integrals up: nothing is uploaded, and it works offline. The examples include H2 (also stretched, to show how RHF fails and UHF with broken symmetry recovers two hydrogen atoms), HeH+, water, LiH, ammonia, methane, N2, triplet O2 and the methyl radical. To look at a molecule's shape first, use the [[molecule-viewer]]; for bond energies from experiment, the [[bond-enthalpy]] tool; and for vibrations of a diatomic, [[diatomic-spectroscopy]].

## How to use it

1. Choose an example, or type your own atoms one per line as `symbol x y z`. Coordinates are in angstrom by default (switch to bohr if you wish). A standard XYZ file with its two header lines can be pasted as it is.
2. Set the charge and spin multiplicity (1 singlet, 2 doublet, 3 triplet). The method switches to UHF by itself when the molecule is open shell.
3. Tick MP2 for the correlation correction, and Frozen core to leave the 1s orbitals of Li to Ne out of it.
4. For a small closed-shell molecule, pick CISD or Full CI under "Beyond MP2" to get the correlation energy that MP2 only estimates. Full CI is the exact answer for the STO-3G basis, so it is the benchmark for the other methods.
5. Read the energy, orbitals, charges and dipole. For a closed-shell molecule that dissociates into open-shell pieces, choose UHF and tick "Break spin symmetry".
6. Use the bond-length scan to plot energy against the distance between two atoms. Download orbitals or the scan as CSV, copy the results, or download the report.

## What each setting does

- **Charge and multiplicity**: the number of electrons is the sum of the atomic numbers minus the charge; the multiplicity 2S+1 fixes how many are unpaired. An impossible pair (such as two electrons in a doublet) is refused with a message.
- **RHF / UHF**: RHF puts electrons in pairs in the same spatial orbitals; UHF gives up and down electrons their own orbitals, which lowers the energy for open shells and stretched bonds but can mix in higher spin states (the <S squared> value shows how much).
- **MP2**: adds the second-order perturbation energy of electron correlation, usually recovering a good part of the correlation energy near equilibrium; it is not reliable for stretched bonds.
- **Beyond MP2 (CISD, full CI)**: builds the wave function from the RHF orbitals as a mixture of determinants. CISD keeps the single and double excitations; full CI keeps every arrangement of the electrons in the orbitals and is exact for the basis. Full CI is limited to 10 active orbitals and 20,000 determinants (water has 441, ammonia with the core frozen 1,225, methane 15,876, N2 14,400); CISD is limited to the same 20,000 determinants. Tick Frozen core to fit more in. A larger case gets a plain message instead of a result, and open-shell molecules are not offered CI. In the bond-length scan the CI curve is drawn too: for stretched H2 the full CI curve falls to two separate hydrogen atoms (-0.9332 hartree) where RHF stays about 0.23 hartree too high, with no broken symmetry needed.
- **Break spin symmetry**: starts UHF with the HOMO and LUMO mixed so that a singlet can find its lower-energy unrestricted solution.

## The method

The basis functions are contracted Gaussians (three primitives per Slater-type orbital; exponents scaled by the standard STO-3G Slater exponents), s and p only. Overlap, kinetic, nuclear attraction and two-electron repulsion integrals are evaluated with the McMurchie-Davidson scheme and Boys function. The self-consistent field iteration solves F C = S C e with Pulay DIIS acceleration and starts from the better of two initial guesses (core Hamiltonian and generalised Wolfsberg-Helmholz) so that it does not settle on an excited-state solution. The energy is E = sum over occupied orbitals of the one-electron and Fock terms plus the nuclear repulsion. MP2 uses the spin-orbital formula with the transformed integrals. The CI methods transform the integrals to the RHF orbitals, list the determinants as pairs of bit strings (up-spin and down-spin electrons), fill the Hamiltonian with the Slater-Condon rules and find its lowest eigenvalue by Davidson iteration (or a direct diagonalisation for small spaces). The state found is the lowest one with equal numbers of up and down electrons, which for a closed-shell molecule is the singlet ground state. The Mulliken charge on an atom is its nuclear charge minus the gross population of its basis functions, and the dipole moment is the nuclear term minus the electron density times the position operator.

## Worked example

Water at the experimental geometry (O-H 0.9572 angstrom, angle 104.52 degrees), the fourth example: the RHF/STO-3G energy is -74.96293 hartree, MP2 adds -0.03550 to give -74.99843 hartree, the HOMO is at -0.3912 hartree (-10.65 eV), the dipole moment is 1.726 D and the Mulliken charge on oxygen is -0.366. H2 at 0.74 angstrom gives -1.11676 hartree with an MP2 correction of -0.01314 and a full CI energy of -1.13728 (correlation -0.02052); at R = 1.4 bohr the full CI energy is -1.13728 hartree, as PySCF gives. For water, MP2 recovers -0.0355 hartree, CISD -0.0488 and full CI -0.0495 (total -75.01242). These numbers agree with an independent numpy/scipy implementation to better than 1e-7 hartree, and the MP2, CISD and full CI correlation energies of H2, HeH+, LiH, water and ammonia agree with PySCF to 3e-7 hartree. Textbook checks: H2 at 1.4 bohr gives -1.1167143, HeH+ at 1.4632 bohr gives -2.84184 and the hydrogen atom -0.46658 (the STO-3G limit; the exact value is -0.5).

## Limits

PySCF and Gaussian offer many basis sets, polarisation and diffuse functions, density functional theory, coupled cluster, geometry optimisation, frequencies, solvent models and large molecules. This tool has only the minimal STO-3G basis, so absolute energies are well above the true ones and bond lengths and angles are only roughly right; it has no geometry optimisation (use the scan for one distance), no DFT, no coupled cluster, CI only for closed shells within the determinant limit above, and handles at most 30 basis functions and the elements H to Ne. Treat results as a teaching and first-look tool, not for publication-quality chemistry.

## FAQs

**Why is the energy so different from experiment?** The STO-3G basis is minimal. The energy is variational: it can only be above the exact non-relativistic answer for the same method.

**Why does RHF fail for stretched H2?** It forces both electrons into the same spatial orbital, which keeps ionic H+ H- character at any distance. UHF can localise one electron on each atom, and full CI (a mixture of the two electron arrangements) fixes it without leaving the closed-shell picture.

**Why can I not run full CI on my molecule?** The number of determinants grows very fast with orbitals and electrons. Above 10 active orbitals or 20,000 determinants the page says so; freeze the core or pick CISD.

**What does a large <S squared> mean?** The UHF wave function is mixed with higher spin states. Values near S(S+1) (0.75 for a doublet, 2 for a triplet) are fine.

**Why is my SCF not converged?** Try the other method, break the symmetry, or check the geometry (atoms too close or too far apart). The page says plainly when it did not converge.
