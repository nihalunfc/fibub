---
name: Nuclear pairing
num: 4413
shelf: science
code: T2113
section: nuclear-and-particle-physics
title: "Nuclear pairing: exact pairing Hamiltonian, BCS gap, seniority and mass staggering online"
seoTitle: "Nuclear pairing calculator: BCS, exact and seniority"
summary: "Solve the nuclear pairing problem exactly for your own levels, compare it with BCS and number-projected BCS, see the seniority scheme of a j shell, and measure odd-even mass staggering from masses you paste."
status: live
ads: false
order: 4413
icon: sliders
works: offline
updated: 2026-12-08
related: [nuclear-levels, binding-energy, spin-chains, decay-chain, hubbard-model]
sources:
  - "Pairing Hamiltonian and exact solution: Richardson (1963), Physics Letters 3, 277; Richardson and Sherman (1964), Nuclear Physics 52, 221; review Dukelsky, Pittel and Sierra (2004), Reviews of Modern Physics 76, 643. The exact energies here come from diagonalising H in the space of paired states (seniority zero), which is the space Richardson's equations solve."
  - "BCS and number projection: Bardeen, Cooper and Schrieffer (1957), Physical Review 108, 1175; Ring and Schuck, The Nuclear Many-Body Problem (1980), chapter 6; projected BCS after Dietrich, Mang and Pradal (1964), Physical Review 135, B22."
  - "Seniority scheme: Racah (1943), Physical Review 63, 367; Talmi, Simple Models of Complex Nuclei (1993): for a pairing force in one j shell E = -(G/4)(n - v)(2j + 3 - n - v)."
  - "Odd-even staggering: Satula, Dobaczewski and Nazarewicz (1998), Physical Review Letters 81, 3599 (three- and five-point indicators); the 12/sqrt(A) rule of thumb is from Bohr and Mottelson, Nuclear Structure vol. I (1969). Atomic mass unit 931.494 MeV (CODATA 2018). For real masses use the Atomic Mass Evaluation 2020 (Wang et al., Chinese Physics C 45, 030003)."
  - "Checked against numpy full Fock-space diagonalisation (broken pairs included for odd N), scipy fsolve of the BCS equations, and exact seniority counts (tests/research2/nuclear-pairing.mjs)."
flow:
  - { icon: sliders, label: "Set levels" }
  - { icon: curve, label: "Solve" }
  - { icon: check, label: "Compare" }
  - { icon: chart, label: "Masses" }
---

## What it does

Nucleons in a nucleus like to pair up: two identical particles in time-reversed orbits gain energy from a short-range attraction, which is why even-even nuclei are more bound than their odd neighbours. This tool solves the standard model of that effect, a set of single-particle levels with energies e_k and a constant pairing strength G, exactly. It is the model people code up when they want to learn the Richardson solution, BCS theory in a finite system, or how seniority works, and it replaces the small scripts that are usually written for those jobs.

You give it levels (equally spaced, or a list of energy and pair degeneracy Omega, where Omega = (2j+1)/2 for a j shell), a number of particles and G. It diagonalises the pairing Hamiltonian in the space of paired states, which is the exact answer that Richardson's equations give, and puts BCS next to it: the BCS gap, the quasiparticle energies, the chemical potential, and the BCS state projected onto the right particle number. Odd particle numbers are handled by blocking one level. Below that are a coupling sweep that shows the BCS gap collapsing while the exact gap does not, the seniority scheme of identical particles in one j shell, and a mass table mode that computes the three- and five-point odd-even staggering from masses you paste. To see where the single-particle levels come from, start with [[nuclear-levels]]; for the binding energies the staggering is read from, see [[binding-energy]]; for the same exact-diagonalisation approach on spins, try [[spin-chains]].

## How to use it

1. Pick an example, or choose "Equally spaced" and set the number of levels, spacing, Omega, particles N and G. Results update as you type.
2. Read the exact energy, the BCS gap and the filling of each level. The plot shows how pairing smears the Fermi surface.
3. Press "Run the sweep" to follow the gap and the energy errors as G grows.
4. Open the seniority card for a j shell, or paste masses (Z, N, value) into the last card and press Compute.

## What each setting does

- **Levels and Omega**: every level holds Omega pairs, 2 Omega particles. Omega = 1 is a doubly degenerate level (Richardson's model).
- **Particles N**: even N is fully paired. Odd N has one unpaired particle: the solver blocks each level in turn and keeps the lowest energy.
- **Coupling G**: pairing strength in the energy unit of the levels. H = sum e_k n_k - G sum S+_k S-_k', including the diagonal terms.
- **Include the diagonal (self-energy) terms in BCS**: with it ticked, the BCS energy is the expectation value of the full Hamiltonian (E = sum 2 Omega e v^2 - Delta^2/G - G sum Omega v^4), so it can be compared with the exact energy. Unticked gives the textbook form without the -G v^2 shift.
- **Projected BCS**: the BCS pair amplitudes x = v/u, projected onto exactly N particles and optimised one amplitude at a time. It is variational, so it can never lie below the exact energy.
- **Mass table**: choose mass excess, positive binding energy or atomic mass, and the unit. Delta3 = (-1)^N [M(N+1) - 2M(N) + M(N-1)] / 2 and Delta5 = -(-1)^N [M(N+2) - 4M(N+1) + 6M(N) - 4M(N-1) + M(N-2)] / 8, with M the mass and binding energies turned into masses by M = -B.

## How it works

The paired space has one basis state for each way of spreading P pairs over the levels (at most Omega on each), so ten levels with five pairs give 252 states. Pair operators on a level obey SU(2): S+ takes p pairs to p + 1 with amplitude sqrt((p+1)(Omega - p)). The sparse Hamiltonian is solved by Lanczos or, for small spaces, directly. BCS solves the gap equation 1 = (G/2) sum Omega_k / E_k and the number equation together, scanning for the solution with the lowest energy; if none beats the normal state the gap is exactly zero. For a single j shell the seniority formula gives every level in closed form, and the J values of each seniority come from counting the M-scheme states of j^v.

## Worked example

Ten equally spaced levels (spacing 1), ten particles, G = 0.5: the exact ground-state energy is 20.9014 in 252 paired states. BCS has a gap Delta = 1.2248 and chemical potential 4.75 (the middle of the spectrum), and its energy with the self-energy terms is 22.0573, which is 1.16 above exact. Projecting it onto five pairs gives 20.9531, only 0.052 above. BCS first opens a gap at G = 0.338, while the exact odd-even gap (E(9) + E(11) - 2E(10))/2 = 1.518 is nonzero at every G. For four identical particles in a j = 9/2 shell with G = 1, the seniority-zero state lies at -8 G, the v = 2 multiplets J = 2, 4, 6, 8 at -3 G and the v = 4 states at 0, with 1 + 44 + 165 = 210 states in all.

## How the maths was checked

The exact energies were compared with a full Fock-space diagonalisation in numpy (Jordan-Wigner, all particle numbers, broken pairs allowed, so the odd-N blocking is tested too). The BCS gaps were compared with scipy fsolve, the seniority energies with the same Fock-space spectra, and the J content of j = 9/2 and j = 15/2 shells with the exact state counts. The mass staggering formulas are tested on synthetic chains with a known pairing bonus.

## Limits

- The model is the constant-G pairing force in a seniority-zero space; there is no proton-neutron pairing, deformation or continuum, and no realistic interaction. For the full shell model people use dedicated codes.
- Broken-pair states are only included through the single blocked level for odd N, so excited states with seniority above zero are not listed (except in the j-shell scheme).
- Projected BCS uses a pattern search, so for very large spaces (above about 4000 states) it keeps the BCS amplitudes.
- Exact Richardson pair energies are not solved for; the exact energies come from diagonalisation. The limit is 150,000 paired states.

## FAQs

**Why does exact pairing never collapse like BCS?** BCS is a mean-field theory with a sharp phase transition in the thermodynamic limit. In a finite system the exact gap changes smoothly; BCS fails exactly where pairing is most interesting.

**What does Omega mean?** The number of pair states on a level. A j shell has 2j+1 states, so Omega = (2j+1)/2: 3 for j = 5/2, 5 for j = 9/2.

**Which sign should I use for masses?** Choose what your table holds. Mass excess and atomic mass are masses; a positive binding energy is turned into M = -B. Delta3 and Delta5 come out positive for ordinary even-even staggering.

**Is anything uploaded?** No. Everything runs in your browser.
