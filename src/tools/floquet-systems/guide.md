---
name: Floquet systems
num: 4041
shelf: science
code: T1741
section: quantum-mechanics
title: "Floquet systems: quasienergies, Rabi, Floquet-Magnus and driven bands online"
seoTitle: "Floquet quasienergy calculator: driven qubits and bands"
summary: "Periodically driven quantum systems: quasienergies, Rabi splitting, coherent destruction of tunnelling, van Vleck and Floquet-Magnus effective Hamiltonians, and Floquet bands of driven chains (SSH, Harper), in your browser."
status: live
ads: true
order: 4041
icon: wave
works: offline
updated: 2026-12-08
related: [quantum-dynamics, bloch-sphere, topological-bands, spin-chains, schrodinger-solver, anderson-localisation]
sources:
  - "Shirley, J. H. (1965), Phys. Rev. 138, B979: solution of the Schrodinger equation with a Hamiltonian periodic in time. Sambe, H. (1973), Phys. Rev. A 7, 2203."
  - "High-frequency expansions: Eckardt, A. and Anisimovas, E. (2015), New J. Phys. 17, 093039; Goldman, N. and Dalibard, J. (2014), Phys. Rev. X 4, 031027; Bukov, D'Alessio and Polkovnikov (2015), Adv. Phys. 64, 139; Magnus, W. (1954), Commun. Pure Appl. Math. 7, 649."
  - "Coherent destruction of tunnelling: Grossmann, Dittrich, Jung and Hanggi (1991), Phys. Rev. Lett. 67, 516. Dynamic localisation: Dunlap and Kenkre (1986), Phys. Rev. B 34, 3625."
  - "One-period propagator by the fourth-order Magnus integrator: Blanes, Casas and Ros (2000), BIT 40, 434. Checked against scipy's DOP853 ODE solver, exact rotating-frame and Bessel-function results."
flow:
  - { icon: flask, label: "Pick system" }
  - { icon: sliders, label: "Set drive" }
  - { icon: wave, label: "Quasienergies" }
  - { icon: chart, label: "Compare" }
---

## What it does

When a quantum system is pushed by a force that repeats every period T = 2 pi / omega, energy is no longer conserved, but a different quantity is: the quasienergy. Floquet's theorem says the states that return to themselves after one period (up to a phase exp(-i eps T)) form a complete set, and the number eps, known only modulo omega, plays the role of the energy. This page computes those quasienergies for the everyday driven problems people write small Floquet scripts for (in the way people use QuTiP or home-made Sambe-space code): a driven two-level system (Rabi oscillations, avoided crossings, multi-photon resonances, coherent destruction of tunnelling, a rotating field), and the Floquet bands of a driven tight-binding chain (single band, SSH, Harper). It also builds the high-frequency effective Hamiltonians (van Vleck to order 1/omega^2 and the Floquet-Magnus series) and compares them with the exact numbers, and shows a wave packet freezing at a zero of the Bessel function J0. It is a free tool with no affiliation to any package. To see the drive-free dynamics first, try [[quantum-dynamics]] and [[bloch-sphere]], and for the band structures of the undriven chains [[topological-bands]].

## How to use it

1. Pick an example, or choose Driven two-level system or Driven lattice and type the numbers.
2. Press Run. The headline gives the two quasienergies and the splitting; the table below compares the exact result with the effective Hamiltonians.
3. Sweep one parameter (amplitude, frequency, splitting, tunnelling) to see the quasienergy diagram with its avoided crossings.
4. Run the time evolution to watch the population oscillate.
5. For a lattice, read the bands, and for the single-band chain run the spreading to see dynamic localisation.
6. Download CSV, an SVG of a plot, or the report as an image, PDF or Word file.

## What each setting does

- **Level splitting delta, tunnelling tun**: the undriven Hamiltonian is H0 = (delta/2) sigma_z + (tun/2) sigma_x.
- **Drive amplitude A and frequency omega**: the drive is A cos(omega t) times sigma_x, sigma_z, or, for circular, A (cos(omega t) sigma_x + sin(omega t) sigma_y).
- **Lattice, J, v, w, V, p, q**: a chain with hopping J, the SSH chain with alternating hops v (inside the cell) and w (between cells), or the Harper chain with on-site V cos(2 pi p j / q) and q sites per cell.
- **Drive (lattice)**: a uniform oscillating force A cos(omega t) per site, put in as the Peierls phase (A/omega) sin(omega t) on every hop, or a staggered on-site potential that alternates in sign.
- **Start time t0** (Floquet-Magnus): the stroboscopic Hamiltonian depends on when the period starts, the quasienergies do not.

## The method

The one-period propagator U(T) is built from 96 or more steps of the fourth-order Magnus integrator (more when the energies are large compared with omega). Its eigenvalues exp(-i eps T) give the quasienergies, folded into -omega/2 to omega/2, and its eigenvectors are the Floquet modes at t0. Writing H(t) = sum over m of H_m exp(i m omega t), the high-frequency van Vleck effective Hamiltonian is H0 + (1/omega) sum for m > 0 of [H_m, H_-m]/m + a second-order term of order 1/omega^2; the Floquet-Magnus stroboscopic Hamiltonian is the time average plus (-i/2T) times the double integral of [H(t1), H(t2)]. For the chain with a force the quasienergy band is exact: eps(k) = -2 J J0(A/omega) cos k, so the band collapses at the zeros of J0.

## Worked example

Take delta = 1.3, tun = 0.4, a sigma_x drive with A = 0.9 and omega = 2.1. The quasienergies are plus and minus 0.5229148, which matches scipy's ODE solution to 7 digits. At resonance, delta = omega = 1 with A = 0.02, the splitting is the rotating-wave value 0.02. A circular drive with delta = 1, A = 0.37 and omega = 2.4 has the exact rotating-frame quasienergies (checked to 1e-8). For coherent destruction of tunnelling with omega = 25, tun = 1 and 2A/omega = 2.405 the splitting falls to about 0.00. For the chain with A/omega = 1.5 the band is -2 J J0(1.5) cos k with J0(1.5) = 0.5118, an error below 1e-15 against the computed propagator.

## Limits

Two-level systems and lattices with up to 8 sites per cell only: there is no many-body Floquet problem, no dissipation (Floquet-Lindblad), no multi-tone drives, no Floquet topological invariants (winding numbers, Chern numbers) and no Sambe-space matrix. Quasienergy plots show points rather than continuous branches, because the folding makes the order ambiguous. The Floquet-Magnus series stops at first order, the van Vleck series at second order, and both converge only for omega larger than the bandwidth.

## FAQs

**Why are quasienergies only defined modulo omega?** Multiplying a Floquet state by exp(i m omega t) gives another periodic solution with eps shifted by m omega, so every quasienergy has copies spaced by omega.

**Why does the first-order van Vleck term vanish for a linear drive?** For a drive A cos(omega t) sigma the Fourier parts H_1 and H_-1 are equal, so [H_1, H_-1] = 0; the circular drive has a nonzero first-order term, -A^2/omega times sigma_z.

**Is anything uploaded?** No. It runs in your browser and works offline once loaded.
