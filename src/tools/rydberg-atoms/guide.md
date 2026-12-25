---
name: Rydberg atoms
num: 4330
shelf: science
code: T2030
section: quantum-mechanics
title: "Rydberg atom calculator: energies, matrix elements, lifetimes, C6 and blockade radius online"
summary: "Alkali Rydberg atoms (Li, Na, K, Rb, Cs): quantum-defect energies, radial wavefunctions, dipole matrix elements, radiative lifetimes with blackbody, polarisability, van der Waals C6 and blockade radius."
seoTitle: "Rydberg atom calculator: levels, lifetimes and C6"
status: live
ads: true
order: 4330
icon: sliders
works: offline
updated: 2026-12-08
related: [zeeman-stark, atomic-structure, hydrogen-spectrum, hydrogen-orbitals, schrodinger-solver, quantum-scattering]
sources:
  - "Šibalić, N., Pritchard, J. D., Adams, C. S. and Weatherill, K. J. (2017), ARC: An open-source library for calculating properties of alkali Rydberg atoms, Comput. Phys. Commun. 220, 319 (the package whose everyday jobs this tool covers; BSD-3-Clause). Robertson, E. J. et al. (2021), ARC 3.0, Comput. Phys. Commun. 261, 107814."
  - "Quantum defects, model-potential parameters and measured low levels are those shipped with ARC: Li, W. et al. (2003) Phys. Rev. A 67, 052502 and Han, J. et al. (2006) Phys. Rev. A 74, 054502 (Rb); Afrousheh, K. et al. (2006) Phys. Rev. A 74, 062712; Deiglmayr, J. et al. (2016) Phys. Rev. A 93, 013424 (Cs); Lorenzen, C.-J. and Niemax, K. (1983) Phys. Scr. 27, 300 (Na, K); Goy, P. et al. (1986) Phys. Rev. A 34, 2889 and Sanguinetti, B. et al. (2009) J. Phys. B 42, 165004 (Li); levels from the NIST Atomic Spectra Database."
  - "Model potential: Marinescu, M., Sadeghpour, H. R. and Dalgarno, A. (1994), Phys. Rev. A 49, 982. Lifetimes and blackbody rates: Beterov, I. I. et al. (2009), Phys. Rev. A 79, 052504. Van der Waals coefficients: Walker, T. G. and Saffman, M. (2008), Phys. Rev. A 77, 032723; Saffman, M., Walker, T. G. and Mølmer, K. (2010), Rev. Mod. Phys. 82, 2313. Background: Gallagher, T. F. (1994), Rydberg Atoms, Cambridge University Press."
  - "Checks: tests/research2/rydberg-atoms.mjs against ARC 3.10.2 run with the same settings, for all six atoms."
flow:
  - { icon: flask, label: "Pick atom" }
  - { icon: sliders, label: "Set state" }
  - { icon: curve, label: "Waves" }
  - { icon: eye, label: "Read" }
---

## What it does

A Rydberg atom has one electron in a state with a large principal quantum number n. It is huge (a 50S rubidium atom is about 170 nm across), very sensitive to electric fields, lives for tens of microseconds, and two such atoms push or pull on each other from many micrometres away. That makes them the working parts of quantum simulators, microwave sensors and neutral-atom quantum computers. This tool does the everyday calculations people open the ARC package (the Alkali Rydberg Calculator) for, without installing anything: lithium, sodium, potassium, rubidium-85 and -87 and caesium.

For any state nLj it gives the **energy** from the Rydberg-Ritz formula with published quantum defects, the effective quantum number n*, the **radial wavefunction** (by the Numerov method in a model potential for the ion core), the mean radius, and the **radiative lifetime** at 0 K and at room temperature including blackbody-induced transitions. Add a second state and you get the **transition frequency**, the radial and reduced **dipole matrix elements**, the table of dipole elements for every m_j and light polarisation, the Einstein A coefficient and the **Rabi frequency** for a given power and beam waist. For two atoms in the same state it computes the **polarisability** by a sum over states, the **van der Waals C6 coefficient** with the pair channels that dominate it, and the **blockade radius**. A scaling table shows how radius and lifetime grow with n. To put the same atom in fields, use [[zeeman-stark]]; for the many-electron atoms underneath, [[atomic-structure]]; for the hydrogen levels the quantum defects correct, [[hydrogen-spectrum]].

## How to use it

1. Pick the atom, then n, l and j for the state. The first example (rubidium 50S) loads with all results.
2. Tick "Add a second state" to see the transition between the two states, for example 50S to 50P3/2 (a 30.8 GHz microwave line) or 5S to 5P3/2 (the 780 nm D2 line).
3. Set the temperature for blackbody effects, and the m_j and range for the pair interaction.
4. Read the cards, copy the numbers, or download a PNG, PDF or Word report. The wavefunction and the pair channels can be saved as CSV.
5. Press "Compute scaling table" to see n*, the radius and the lifetime for up to eight values of n.

## What each setting does

- **n, l, j**: the state. For l = 0 only j = 1/2 exists; otherwise j = l ± 1/2.
- **Temperature**: 0 K gives spontaneous decay only. At 300 K the thermal radiation also drives transitions to neighbouring levels and roughly halves the lifetime of a 50S state.
- **Blackbody up to n +**: how far above the state the thermal transitions are summed. About 20 is enough for most states.
- **m_j of both atoms**: the magnetic sublevel of the pair state. The two atoms lie along the quantisation axis; s states are isotropic, other states are not.
- **Pair states within n ±**, **Largest energy gap**: which dipole-coupled pair states enter the second-order sum for C6. Pair states farther than the gap are left out, as in ARC.
- **Rabi frequency Ω/2π**: sets the blockade radius R_b = (|C6| / ħΩ)^(1/6), the distance inside which a second atom is shifted out of resonance by more than the drive.
- **Field power and waist**: give the peak electric field of a Gaussian beam, E = sqrt(4P / (π ε0 c w²)), for the Rabi frequency of the strongest m_j line.

## The method

Energies are E = −Ry / (n − δ)² with the modified Rydberg-Ritz defect δ(n) = δ0 + δ2/(n − δ0)² + δ4/(n − δ0)⁴ + ..., and the measured NIST levels are used for low n where the formula is not accurate (below n = 8 for rubidium, 12 for caesium). States with l above 4 use hydrogenic energies with core-polarisation corrections. The radial equation is integrated by Numerov in the variable x = √r, starting far outside the atom and working inwards with the Marinescu model potential (screened nuclear charge plus core polarisation plus spin-orbit). The dipole matrix element is the integral of u₁ u₂ r dr; the angular parts use Wigner 3j and 6j symbols. The Einstein coefficient is A = ω³ |⟨j‖er‖j′⟩|² / (3π ε0 ħ c³) and the thermal rate multiplies it by 1 + n̄(ω) for downward and n̄(ω) for upward transitions. The static polarisability is α = 2 Σ |⟨k|ez|i⟩|² / (E_k − E_i), and the van der Waals coefficient is C6 = Σ |⟨ab|V_dd|ij⟩|² R⁶ / ΔE with the dipole-dipole operator for atoms along the quantisation axis, so that V(R) = −C6 / R⁶ (positive C6 attracts, negative repels).

## Worked example

Rubidium-87 50S1/2: the quantum defect is 3.1313, n* = 46.869, the binding energy is 0.0061937 eV (49.956 cm⁻¹) and the mean radius is 3295 a₀ (174 nm). The 50S to 50P3/2 line is 30.797 GHz with a radial integral of 2511 a₀. The lifetime of 50S is 128.7 µs at 0 K and 62.5 µs at 300 K; these match ARC's numbers to six digits (checked in the test file). For the pair 70S + 70S the C6 is −863 GHz µm⁶ (repulsive, dominated by the 70P + 69P channels about 0.7 GHz away), which gives a blockade radius of 9.76 µm at Ω/2π = 1 MHz. Rb 5S to 5P3/2 comes out at 780.24 nm.

## Limits

ARC does more: Stark maps with full diagonalisation, pair-state potentials by diagonalising thousands of pair states (the spaghetti region at short range), arbitrary angles between the atoms and the field, hyperfine structure, two-photon and Raman transitions, quadrupole matrix elements, magnetic fields, divalent atoms (Sr, Ca, Yb) and literature values of low-n matrix elements that it prefers over its own numerical ones. Here the C6 is the second-order perturbative value with the axis along z; where pair states lie within a fraction of a GHz of each other it fails and the tool says so. Low-n lifetimes (for example 5P at 22.6 ns, measured 26.2 ns) are the numerical ones, a few percent off the literature. Blackbody photoionisation and level shifts are not included. Energies below the Rydberg-Ritz range are the measured ones, with no uncertainty shown.

## FAQs

**Why does the lifetime drop with temperature?** Thermal photons at room temperature drive transitions between neighbouring Rydberg levels, which have tiny energy gaps, so they add a decay path that grows as n*² at high n instead of the n*³ of spontaneous decay.

**Is the sign of C6 the same as in my paper?** Different papers write V = C6/R⁶ or V = −C6/R⁶. Here V = −C6/R⁶, as in ARC, so a negative value means repulsion.

**Can I trust it at low n?** For n above about 8 the numbers agree with ARC to better than 10⁻⁵. At low n the model potential is less accurate and ARC itself switches to literature values for some matrix elements.

**Is anything uploaded?** No. All of it runs in a Web Worker on your device.
