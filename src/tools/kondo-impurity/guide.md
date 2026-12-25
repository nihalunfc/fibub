---
name: Kondo impurity
num: 4414
shelf: science
code: T2114
section: condensed-matter-physics
title: "Kondo impurity: Anderson model, Kondo temperature and resistivity minimum online"
seoTitle: "Kondo impurity calculator: Anderson model and T_K"
summary: "Explore a magnetic impurity in a metal: Anderson local moments, Haldane's Kondo temperature, the slave-boson Kondo resonance, the resistivity minimum, and an exact solution of an impurity on a short Wilson chain."
status: live
ads: true
order: 4414
icon: sliders
works: offline
updated: 2026-12-08
related: [hubbard-model, spin-chains, anderson-localisation, density-matrices, partition-function]
sources:
  - "Anderson model and local moments: Anderson (1961), Physical Review 124, 41 (Hartree-Fock moment, x = U/(pi Gamma), y = eps_d/U). Kondo (1964), Progress of Theoretical Physics 32, 37 for the resistivity minimum. Hewson, The Kondo Problem to Heavy Fermions (1993) for the scales."
  - "Schrieffer-Wolff exchange: Schrieffer and Wolff (1966), Physical Review 149, 491; in the form J = 2 V^2 U / (|eps_d| (eps_d + U)) for H = J S.s, as quoted in arXiv:2304.08544 Eq. A6. Haldane (1978), Physical Review Letters 40, 416: T_K = sqrt(U Gamma / 2) exp[pi eps_d (eps_d + U) / (2 Gamma U)]; other authors write 0.2 sqrt(2 Gamma U) in front (arXiv:0710.3153 Eq. 14), so the prefactor is only defined up to a factor of order 2. Poor man's scaling: Anderson (1970), Journal of Physics C 3, 2436."
  - "Slave bosons: Read and Newns (1983), Journal of Physics C 16, 3273; Coleman (1984), Physical Review B 29, 3035. Resistivity: Hamann (1967), Physical Review 158, 570."
  - "Wilson chain: Wilson (1975), Reviews of Modern Physics 47, 773; hoppings t_n = D (1 + 1/L)(1 - L^(-n-1)) / (2 sqrt(1 - L^(-2n-1)) sqrt(1 - L^(-2n-3))) L^(-n/2) and first-site coupling sqrt(2 Gamma D / pi) from Bulla, Costi and Pruschke (2008), Reviews of Modern Physics 80, 395, Eqs. 24 and 32."
  - "Checked against numpy Fock-space diagonalisation of the same chain, a numerical saddle point of the slave-boson energy with scipy, and exact limits (tests/research2/kondo-impurity.mjs)."
flow:
  - { icon: sliders, label: "Impurity" }
  - { icon: chart, label: "Scales" }
  - { icon: curve, label: "Resistivity" }
  - { icon: check, label: "Exact chain" }
---

## What it does

A single magnetic atom in a metal, a quantum dot between two leads, a rare-earth ion in a heavy-fermion alloy: they are all described by the Anderson impurity model, one electron level with energy eps_d and repulsion U, mixed with a sea of conduction electrons through a hybridisation width Gamma. Below a temperature T_K, the Kondo temperature, the conduction electrons screen the impurity spin and the resistivity of a dilute alloy stops falling. This tool is a free, in-browser workbench for the everyday jobs people open numerical-renormalisation-group codes or small Python scripts for: where a local moment forms, how large T_K is, what the Kondo resonance looks like, where the resistivity has its minimum, and what an exact solution of a short chain says about singlet formation.

Enter eps_d, U, Gamma and the bandwidth D. You get the Anderson Hartree-Fock moment and its phase diagram, the Schrieffer-Wolff exchange rho J, Haldane's Kondo temperature (with the alternative prefactor), the slave-boson mean-field resonance for U = infinity, a resistivity curve with the minimum marked, and an exact diagonalisation of the impurity on a Wilson chain with up to 9 bath sites. For the lattice version of strong correlations see [[hubbard-model]]; for exact solutions of spins, [[spin-chains]]; for a different kind of electron localisation, [[anderson-localisation]].

## How to use it

1. Pick an example or type eps_d, U, Gamma and D (all in one energy unit). The key numbers update at once.
2. Read the dot on the phase diagram: inside the curve Hartree-Fock gives a local moment.
3. Change the orbital degeneracy in the slave-boson card to see how the Kondo scale grows with N.
4. In the resistivity card set rho_0, the Kondo amplitude and the phonon coefficient (the phonon term is a (T/T_K)^5); leave T_K empty to use Haldane's value.
5. Press "Solve the chain" for the exact small-system picture: spin correlations from the impurity, the spin gap, and temperature curves.

## What each setting does

- **eps_d**: the level energy relative to the Fermi energy. A deep negative value keeps it filled; the symmetric point is eps_d = -U/2.
- **U**: the repulsion. A moment needs U larger than about pi Gamma (at the symmetric point exactly U = pi Gamma in Hartree-Fock).
- **Gamma**: the hybridisation half-width pi rho V^2, how strongly the level mixes with the metal.
- **D**: half-width of the flat conduction band; it only sets the cut-off for the scaling estimate, the slave-boson solution and the chain.
- **Lambda and bath sites**: the chain follows Wilson's logarithmic discretisation, hoppings falling as Lambda^(-n/2). More bath sites resolve lower energies. An odd number of bath sites gives an even total and a closed-shell singlet.
- **Temperature curves**: the full spectrum is needed, so up to 5 bath sites (6 sites in all). chi_imp and S_imp are this chain minus the same chain with the impurity made non-interacting at the Fermi level.

## How it works

Hartree-Fock iterates n_s = 1/2 - (1/pi) arctan[(eps_d + U n_-s) / Gamma] from a polarised start. The Schrieffer-Wolff exchange for eps_d < 0 < eps_d + U is rho J = (2 Gamma / pi) U / (|eps_d| (eps_d + U)); at the symmetric point the exponent of Haldane's formula is exactly -1/(rho J). The slave-boson solution places the resonance at eps_f = |xi| cos(phi) with width |xi| sin(phi) = Gamma (1 - N phi / pi) and |xi| = D exp[-pi(|eps_d| + eps_f) / (N Gamma)], solved by bisection on the angle phi. The resistivity uses Hamann's interpolation (rho_M / 2)[1 - ln(T/T_K) / sqrt(ln^2(T/T_K) + pi^2 S(S+1))] plus rho_0 and a phonon term a (T/T_K)^5. The chain Hamiltonian is built in each (n_up, n_down) sector and solved by Lanczos; thermodynamics uses every sector.

## Worked example

Take eps_d = -0.5, U = 1, Gamma = 0.1, D = 5. Hartree-Fock has a moment of 0.4267 (n_up = 0.9267). rho J = 0.2546, and Haldane's formula gives T_K = 0.00441 (0.00176 with the other prefactor), against D exp(-1/rho J) = 0.0985 from poor man's scaling: the prefactor matters by a factor of ten, so use these as orders of magnitude only. The exact six-site chain (Lambda = 2, five bath sites) has E0 = -11.83493, impurity occupation 1, double occupancy 0.1416, <S_d^2> = 0.538 (3/4 for a free spin), <Sz_d Sz_1> = -0.0499 and a singlet-triplet gap of 0.2826: the spin is partly screened by its neighbour. For eps_d = -3, Gamma = 1, D = 100 and N = 2 the slave-boson resonance sits at 0.3295 with half-width 0.422.

## How the maths was checked

The chain ground state, double occupancy, correlations, spin gap, impurity susceptibility and entropy match a numpy Jordan-Wigner Fock-space diagonalisation of the same four-site chain to nine digits. The slave-boson position and width agree with a numerical saddle point of the band energy (scipy quad and fsolve, D = 100) to 0.4 percent, the size of the 1/D corrections. The Hartree-Fock boundary is exactly U = pi Gamma at the symmetric point.

## Limits

- Numerical renormalisation group codes resolve the whole Kondo crossover with exponentially many energy scales; a six-site chain cannot. It shows the singlet and the spin gap but the temperature curves have discrete steps.
- Slave bosons are mean field: they give the Kondo scale and a resonance but not the correct universal functions, and they are for U = infinity.
- Only a flat band and a single level are built in; there is no magnetic field, Fermi-surface structure, multi-orbital physics or non-equilibrium transport.
- The chain is held at one electron per site, so a strongly asymmetric level shifts charge within the chain rather than from a reservoir.

## FAQs

**Why do two T_K formulas disagree?** The exponent is fixed by the physics, but the prefactor depends on how T_K is defined (a thermodynamic scale, the resonance width, the susceptibility). Compare values only within one definition.

**Why is there a resistivity minimum?** Phonon scattering falls as T^5 on cooling, while the Kondo scattering grows as the temperature drops towards T_K. The sum has a minimum.

**Why choose an odd number of bath sites?** Then impurity plus bath has an even number of electrons and the exact ground state is a singlet. An even number leaves a free spin 1/2.

**Is anything uploaded?** No. All calculations run in your browser.
