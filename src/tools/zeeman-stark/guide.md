---
name: Zeeman-Stark
num: 3957
shelf: science
code: T1658
section: quantum-mechanics
title: "Zeeman and Stark effect: Breit-Rabi, Paschen-Back, Landé g and hydrogen Stark maps online"
seoTitle: "Zeeman effect calculator: Breit-Rabi and Stark map"
seoDescription: "Free Zeeman and Stark calculator: Landé g, line patterns, Breit-Rabi and Paschen-Back levels for hyperfine or fine structure, hydrogen Stark maps."
summary: "See what a magnetic or electric field does to an atom: the Zeeman pattern of a spectral line with Landé g-factors, the Breit-Rabi and Paschen-Back levels of any hyperfine or fine-structure pair (hydrogen, rubidium, caesium, sodium), and hydrogen Stark maps with the Inglis-Teller field."
status: live
ads: true
order: 3957
icon: wave
works: offline
updated: 2026-12-08
related: [hydrogen-spectrum, hydrogen-orbitals, diatomic-spectroscopy, spectral-line-identifier, quantum-dynamics, rydberg-atoms]
sources:
  - "Breit and Rabi (1931), Measurement of nuclear spin, Physical Review 38, 2082. Landé (1921), Zeitschrift für Physik 5, 231 (g-factor)."
  - "Bethe and Salpeter, Quantum Mechanics of One- and Two-Electron Atoms (Springer, 1957), sections 51 to 53 (Stark effect, second-order formula); Gallagher, Rydberg Atoms (Cambridge University Press, 1994), chapter 6 (Stark maps, Inglis-Teller)."
  - "Steck, Rubidium 87 D line data, and Cesium D line data (steck.us/alkalidata): hyperfine constants and nuclear g-factors. Constants: CODATA 2018."
  - "Checked against numpy (full-basis diagonalisation), scipy.integrate.quad with exact Laguerre wavefunctions, sympy wigner_3j, the Breit-Rabi closed form and the caesium clock-transition coefficient (tests/research2/zeeman-stark.mjs)."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: wave, label: "Field" }
  - { icon: curve, label: "Levels" }
  - { icon: table, label: "Table" }
---

## What it does

An atom placed in a magnetic field has its energy levels split (the Zeeman effect); in an electric field they are shifted and split too (the Stark effect). This tool does the three calculations people most often need. It draws the weak-field Zeeman pattern of a spectral line, using Landé g-factors and the strengths of each component. It follows every hyperfine or fine-structure level from zero field up to the strong-field (Paschen-Back or hyperfine Paschen-Back) regime by exact diagonalisation, which includes the Breit-Rabi formula as a special case. And it maps the Stark levels of hydrogen around any principal quantum number. It covers the everyday jobs people open a Rydberg-atom or atomic-structure code for, not the heavy ones.

Presets include the hydrogen 21 cm line, rubidium 87 and caesium 133 (the clock states), sodium D lines and lithium 2P, cadmium red and mercury green lines. Next steps: the field-free lines are in [[hydrogen-spectrum]], the orbitals behind the Stark states in [[hydrogen-orbitals]], and a line you measured can be identified with [[spectral-line-identifier]].

## Alkali Rydberg Stark maps

The fourth task draws the Stark map of a rubidium, caesium or sodium Rydberg state. Zero-field energies come from quantum defects (Rb: Li and others 2003, Han and others 2006; Cs: Deiglmayr and others 2016, Weber and Sansonetti 1987; Na: Lorenzen and Niemax 1983), the radial dipole integrals from Numerov integration in the Marinescu model potential, and the field is diagonalised in a basis of n l j m_j states with n near your choice. You get the map with level repulsion, the avoided crossings of your state marked, the Inglis-Teller field 1/(3 n^5) atomic units (535.65 V/cm for n = 20), and the static polarisability by a sum over states. Checks: all 195 levels of an Rb 20S basis agree with the ARC library to 0.013 GHz at 100 V/cm, and the polarisabilities of Rb 20S (0.0720 MHz/(V/cm)^2), Rb 25D5/2 (-0.0188), Cs 30S (1.273) and Na 20P3/2 (-1.342) agree with ARC to 0.2 percent; a positive value means the level moves down. The "Hydrogen" choice has no core and reproduces the 3/2 n k F fan of hydrogen.

## How to use it

1. Choose a task: a line pattern, levels in a magnetic field, or a hydrogen Stark map.
2. For a line pattern, pick the line or type the L, S and J of the upper and lower term and a field. Read the components, their shifts and relative strengths.
3. For levels, pick the atom or type the two angular momenta (J and I for hyperfine, L and S for fine structure), the coupling constant and g-factors. The plot shows every level against field; the table lists each level at the field you choose with the weak-field and strong-field estimates next to the exact value.
4. For a Stark map, set n, |m| and the maximum field. The tool shows the Stark levels of n and its neighbours, the Inglis-Teller field and a table of the linear and quadratic shifts next to the diagonalised values.
5. Copy the result, download the data as CSV, or save the figures as PNG, PDF or Word.

## What each setting does

- **L, S, J**: the terms of the line. The pattern uses g_J = 1 + (g_s - 1)[J(J+1) + S(S+1) - L(L+1)] / 2J(J+1). Components obey ΔM = 0 (π) and ΔM = ±1 (σ).
- **Coupling constant a**: in H = a j1.j2 the hyperfine constant A (for J and I) or the spin-orbit constant zeta (for L and S). The unit follows the unit menu.
- **g1, g2**: the two g-factors in Bohr magnetons. For hyperfine structure g2 is the tiny nuclear g in Bohr magnetons (negative for most nuclei in Steck's sign).
- **Plot up to B** and **table at B**: the range of the plot and the field at which the table is computed.
- **n, |m|, maximum field, extra manifolds**: the Stark map covers the manifolds n - 1, n and n + 1; the basis also includes the extra higher manifolds, which improves the second-order shifts.

## The method

For levels the Hamiltonian H = a j1.j2 + mu_B B (g1 j1z + g2 j2z) is built in the basis of |m1, m2> states. It conserves M = m1 + m2, so it splits into small blocks that are diagonalised exactly (Householder and QL). For j1 = 1/2 the result equals the Breit-Rabi formula E = -dE / (2(2I + 1)) + g2 mu_B B M ± (dE / 2) sqrt(1 + 4 M x / (2I + 1) + x^2), with x = (g1 - g2) mu_B B / dE and dE = a(I + 1/2); the tool shows the difference as a check. For the Stark map the radial integrals of r between hydrogen states are evaluated numerically (Simpson's rule on a logarithmic grid, exact to about 10^-12 for n up to 12) and the angular part is analytic; H0 + F z is diagonalised at each field and each level is followed by the overlap of its eigenvector, so the exact crossings of hydrogen are followed correctly. The first-order shift is (3/2) n k F and the second-order shift -(n^4/16)(17 n^2 - 3 k^2 - 9 m^2 + 19) F^2 in atomic units, with k = n1 - n2. Line strengths use Wigner 3j symbols.

## Second-order Zeeman shift of a clock transition (beta), with its units

For j1 = 1/2 the M = 0 to M = 0 transition between the two hyperfine levels has no first-order shift. From the Breit-Rabi formula above (M = 0) the two levels are at -dE / (2(2I + 1)) ± (dE / 2) sqrt(1 + x²), so the transition frequency is

ν(B) = ν_hfs sqrt(1 + x²) ≈ ν_hfs + β B², with x = (g_J − g_I) μB B / (h ν_hfs), giving **β = (g_J − g_I)² (μB/h)² / (2 ν_hfs)**.

Worked through for caesium-133 with ν_hfs = 9 192 631 770 Hz exactly: μB/h = 1.399624 × 10¹⁰ Hz/T, so (μB/h)² = 1.95895 × 10²⁰ Hz²/T². With g_J = 2.00254032 and g_I = −0.00039885395, (g_J − g_I)² = 4.01177, so β = 4.01177 × 1.95895 × 10²⁰ / (2 × 9.19263 × 10⁹) = **4.27453 × 10¹⁰ Hz/T²**, which is **427.453 Hz/G²** (the tool's caesium preset uses the free-electron g_S for g_J and shows 427.36 Hz/G²). The numbers were computed from the constants; the exact Breit-Rabi clock shift at 1 gauss (427.4534 Hz) agrees with β B² to better than 1 part in 10⁶ in the test file.

**Units, because it is easy to be 10⁸ out:** β in Hz per tesla squared is 10⁸ times β in Hz per gauss squared (1 G = 10⁻⁴ T, so 1 G² = 10⁻⁸ T²). Every quadratic output in the tool says its unit: on the Levels tab the "Second-order Zeeman coefficient" shows both Hz/T² and Hz/G², and the functions are named for it, `secondOrderZeemanHzPerT2(nuHfsHz, gJ, gI)` and `secondOrderZeemanHzPerG2(...)`. If a paper's coefficient differs from yours by exactly 10⁸ (or 10⁴ for a linear coefficient), it mixed gauss and tesla. The Stark table's "quadratic in F" column is in cm⁻¹ at the field you typed; it scales as F², so doubling the field quadruples it.

## Calling breitRabiClosed

`breitRabiClosed` can be called with named fields: `breitRabiClosed({ A, I, gJ, gI, B, unit, M, branch })`, where `branch` is `'upper'` (F = I + 1/2) or `'lower'` (F = I − 1/2). The old eight positional arguments, ending in a sign of +1 (upper) or −1 (lower), still work and give identical results. **A must be in the same unit as `unit`**: for `unit: 'MHz'` give the hyperfine constant in MHz (caesium-133 A = 2298.157943 MHz, so A (I + 1/2) = 9192.631770 MHz); B is always in tesla; the energy comes back in `unit`.

## Worked example

Rubidium 87, ground state 5S1/2, I = 3/2, with A (I + 1/2) = 6834.68 MHz. For F = 2 the Landé factor is 0.49983 (and -0.50182 for F = 1), so at 1 gauss (10^-4 T) the F = 2, M = 2 level moves by +1.3992 MHz, i.e. 0.6996 MHz per gauss per unit of M. At 0.1 T the stretched F = 2, M = 2 state has moved by exactly (g_J / 2 + 3 g_I / 2) mu_B B = +1399.16 MHz (it never leaves the straight line), while the two M = 0 levels, which have no first-order shift, have moved by ±276.39 MHz, a second-order (quadratic in B) effect. For sodium D2 (2P3/2 to 2S1/2) at 1 T the six components fall at ±5/3, ±1 and ±1/3 Bohr magnetons times B (±23.349, ±13.996 and ±4.676 GHz) with strengths 1 : 3 : 2 : 2 : 3 : 1.

## Limits

Hyperfine levels use a pure A j.i coupling: there is no electric-quadrupole (B) hyperfine term, no diamagnetic shift and no hyperfine mixing between different J. The hydrogen Stark map has infinite nuclear mass, no fine structure and bound states only (the continuum is left out, which makes the quadratic shifts a percent or two too small). The alkali Stark map covers Rb 87, Cs 133 and Na 23 with fixed m_j, at most 520 states, no hyperfine structure and no magnetic field; accuracy is that of the quantum defects (Rb nS to nD for n of 8 or more, Cs from 12), and n is limited to 80. Line patterns assume LS coupling and weak fields; use the levels mode for the strong-field regime. There are no hyperfine components inside the line patterns and no transitions between the level curves.

## FAQs

**What are the gauss and tesla conversions?** 1 T = 10,000 G; mu_B / h = 1.3996 MHz per gauss.

**Why do some levels cross and others do not?** Levels with the same M repel each other (they never cross); levels with different M can cross. Hydrogen's Stark levels do cross even for equal m, because the problem separates in parabolic coordinates.

**What is the Inglis-Teller field?** The field at which the Stark manifold of n reaches that of n + 1, roughly 1 / (3 n^5) atomic units. Above it, levels are heavily mixed and the lines of the series merge.

**Is anything uploaded?** No. Everything is computed in your browser and works offline.
