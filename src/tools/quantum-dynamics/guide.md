---
name: Quantum dynamics
num: 3325
shelf: science
code: T1302
section: quantum-mechanics
title: "Quantum dynamics simulator: Lindblad master equation, Rabi and Jaynes-Cummings online"
summary: "Simulate a qubit, two coupled qubits, a damped cavity, an atom in a cavity or a spin j with a Lindblad master equation. Expectation values, Bloch sphere, entanglement, steady state and Wigner function, all in your browser."
status: live
ads: true
order: 3325
icon: sliders
works: offline
updated: 2026-12-08
related: [bloch-sphere, operator-algebra, quantum-circuit, schrodinger-solver, mri-bloch-simulator, ode-solver, spin-chains, dmrg-solver, density-matrices, wigner-function, floquet-systems]
sources:
  - "Method: Lindblad (1976), On the generators of quantum dynamical semigroups, Commun. Math. Phys. 48; Gorini, Kossakowski and Sudarshan (1976), J. Math. Phys. 17; Dormand and Prince (1980) RK5(4) for the time stepping; Wootters (1998), Phys. Rev. Lett. 80, 2245 for the concurrence; Cahill and Glauber (1969), Phys. Rev. 177, 1882 for the Wigner function; Jaynes and Cummings (1963), Proc. IEEE 51. Checked against scipy (matrix exponential of the vectorised Liouvillian) and analytic formulas."
  - "Squeezing and mixed states: Kitagawa, M. and Ueda, M. (1993), Squeezed spin states, Phys. Rev. A 47, 5138; Wineland, D. J. et al. (1992), Phys. Rev. A 46, R6797; Werner, R. F. (1989), Phys. Rev. A 40, 4277; Vidal, G. and Werner, R. F. (2002), Computable measure of entanglement, Phys. Rev. A 65, 032314 (negativity). Checked against numpy and scipy in tests/research2/quantum-dynamics.mjs."
flow:
  - { icon: flask, label: "Pick system" }
  - { icon: sliders, label: "Set rates" }
  - { icon: curve, label: "Run" }
  - { icon: eye, label: "Read plots" }
---

## What it does

This tool does the basic jobs people open QuTiP for: it solves the **Lindblad master equation** for a small quantum system that leaks energy or loses phase to its surroundings, and shows what happens over time. Pick one of five systems: **one qubit**, **two coupled qubits**, a **driven, damped cavity** (a harmonic oscillator cut off at N photons), an **atom in a cavity** (Jaynes-Cummings), or a **spin j**. Set the rates, choose a start state and watch the expectation values, populations, purity, entropy, entanglement (concurrence for two qubits), fidelity with a chosen state, the path on the Bloch sphere and the Wigner function of the cavity at any time. A separate button finds the **steady state** directly.

Presets cover the classic cases: Rabi oscillations, Ramsey fringes with dephasing, T1 decay, vacuum Rabi oscillations and collapse and revival in the Jaynes-Cummings model, a damped coherent state, a cat state losing coherence and Bell-state decoherence. Everything runs in your browser. Explore single states on the [[bloch-sphere]], build circuits in the [[quantum-circuit]] simulator, or solve a wave function on a grid with the [[schrodinger-solver]].

## How to use it

1. Pick an example or choose a system, then a start state. Change any number: the result updates after a moment.
2. Set the end time and how many points to record. Times are in the inverse of your frequency units (hbar = 1).
3. Read the plots. Drag the **time slider** to see the Bloch vector, the Wigner function and the numbers at one moment.
4. Press **Find the steady state** to see where the damping takes the system.
5. Download the data as CSV, the first plot as SVG, or the whole report as an image, PDF or Word file.

## What each setting does

- **Detuning Δ and drive Ω**: the qubit Hamiltonian is H = Δ/2 σz + Ω/2 σx. With Δ = 0 the drive is on resonance and the qubit swings fully between the states.
- **T1 and T2**: T1 is the relaxation time (the excited state decays at rate 1/T1); T2 is the time over which superpositions lose their phase. T2 cannot exceed 2·T1; the extra pure dephasing rate is 1/T2 − 1/(2·T1). Leave a time at 0 to switch it off.
- **Thermal photons n̄**: a warm bath. Downward jumps happen at rate γ(n̄+1) and upward jumps at γ·n̄.
- **Anisotropy Jan (two qubits)**: adds Jan/2 (σxσx − σyσy), a term that creates or destroys two excitations together (anisotropic XY coupling).
- **Cavity drive ε (atom in a cavity)**: adds ε (a + a†), a coherent drive of the cavity.
- **Coupling (two qubits)**: exchange XX+YY swaps excitations, Ising ZZ shifts phases, Heisenberg does both. All are written J/2 times the product.
- **Cavity**: H = Δ a†a + ε(a + a†) with photon loss rate κ. **Fock levels N** cuts the infinite ladder; raise it until nothing changes (the tool warns when a coherent state is close to the cut).
- **Atom in a cavity**: H = δ/2 σz + g(a σ+ + a† σ−) in the frame rotating with the cavity, with cavity loss κ and atom decay γ.
- **Spin j**: H = Δ Jz + Ω Jx + χ Jz² with relaxation √γ J− and dephasing √γφ Jz.
- **Mixed start states**: choose "Thermal state of H" for ρ = exp(−H/T)/Z at the temperature T you type (k_B = ħ = 1; low T gives the ground state of the Hamiltonian above, high T the maximally mixed state), or set the pure-state weight w below 1 to start from w|ψ><ψ| + (1 − w) I/d. A Bell state or the singlet with w < 1 is a **Werner state**; w can go down to −1/(d − 1) (for two qubits −1/3). The master equation is linear, so a mixed start evolves as the same mixture of the two evolutions. The fidelity then compares with the pure state you pick, not with the mixture.
- **Entanglement for two qubits**: next to the concurrence the page shows the **negativity** N (the sum of the negative eigenvalues of the partial transpose) and the **log-negativity** log2(1 + 2N) in bits. For the Werner state p|Ψ−><Ψ−| + (1 − p) I/4 the concurrence is max(0, (3p − 1)/2) and the log-negativity log2((1 + 3p)/2), both zero for p ≤ 1/3.
- **Spin squeezing (spin j)**: for j ≥ 1 the page plots two squeezing parameters. ξ² (Kitagawa and Ueda 1993) is 2 Var/j, with Var the smallest variance of the spin component perpendicular to the mean spin; ξR² (Wineland et al. 1992) is 2j Var/|⟨J⟩|². Both are 1 for a spin coherent state; below 1 the state is squeezed, and ξR² < 1 means it beats the standard quantum limit for measuring a rotation. Try the one-axis twisting example (H = χ Jz², j = 5): ξ² drops to a minimum and then rises again.
- **Compare with (fidelity)**: the plot shows the overlap of the state with a pure state you choose, F = ⟨ψ|ρ|ψ⟩.

## How it works

The state is a density matrix ρ, and the Lindblad equation is dρ/dt = −i[H, ρ] + Σ (L ρ L† − ½{L†L, ρ}) with one jump operator L for each loss process. The tool steps ρ with the adaptive Dormand-Prince RK45 method (tolerances 10⁻⁷ relative and 10⁻⁹ absolute), using sparse operators so a 40-level system is fast. **Purity** is Tr ρ², **entropy** is −Σ λ log₂ λ over the eigenvalues of ρ, and the **entanglement** shown for two parts is the entropy of the reduced state (equal to the entanglement entropy only when the whole state is pure). For two qubits the **concurrence** follows Wootters: the square roots of the eigenvalues of ρ ρ~ in decreasing order, C = max(0, λ1 − λ2 − λ3 − λ4). The **steady state** solves the linear system L ρ = 0 with the trace fixed to 1. The **Wigner function** is built from Laguerre polynomials of the Fock-basis density matrix.

## Worked example

Start an atom excited in an empty cavity with g = 1 (the vacuum Rabi preset). The excitation swaps between atom and photon: P(excited) = cos²(g t), so ⟨σz⟩ = cos(2gt), at the vacuum Rabi frequency 2g. In the collapse and revival preset the cavity holds a coherent state with α = 2 (on average 4 photons). The atom's ⟨σz⟩ oscillates, dies away (−0.52 at t = 0.5, −0.16 at t = 2, 0.015 at t = 3) and comes back near t = 2π√n̄/g = 12.6 (⟨σz⟩ about 0.49 at t = 12.6, with a revival peak of 0.57 near t = 12.7). In the Bell-state preset (T1 = 5, T2 = 4, no coupling) the concurrence falls from 1 to 0.458 at t = 1, 0.147 at t = 2 and to 0 by t = 4: entanglement is lost in finite time while the populations are still decaying. For a driven damped cavity with Δ = 0.3, ε = 0.5 and κ = 0.4 the steady state is a coherent state with ⟨n⟩ = ε²/(κ²/4 + Δ²) = 1.9231, which the steady-state button reproduces. These numbers match scipy's matrix exponential of the vectorised master equation.

## How the maths was checked

The test script compares the master-equation results with scipy for a driven qubit with T1 and T2, two coupled qubits (populations, purity, concurrence), the Jaynes-Cummings model with losses (including the entropy of the atom) and a spin 1, with agreement to about 10⁻⁷. It also checks the Rabi formula at 61 times, exponential T1 decay, the Ramsey formula cos(Δt)·e^(−t/T2), the thermal equilibrium n̄/(2n̄+1), the swap of an excitation at t = π/(2J), the vacuum Rabi frequency 2g, the damped coherent state ⟨n⟩ = |α|²e^(−κt), Werner-state concurrence (3p − 1)/2, and the Wigner function of the vacuum, a Fock state and a coherent state.

## Limits

- The package it stands in for is far larger: QuTiP also does Floquet and Bloch-Redfield equations, quantum trajectories (Monte Carlo), time-dependent Hamiltonians, arbitrary operators and many more systems. Here the Hamiltonian is one of five fixed forms with constant parameters.
- The whole density matrix is stored, so the space is limited to 60 levels in total, and the steady state to 30 levels.
- The Fock cut-off is yours to check. A cavity with many photons needs a larger N.
- Squeezing parameters are for a single collective spin j (symmetric states); the tool does not track individual spin-1/2 particles, so there is no separate entanglement-of-particles witness.
- Time is in units of the inverse frequency (hbar = 1); there are no physical units.

## FAQs

**What is a jump operator?** A term in the master equation for one way the system loses energy or phase to its surroundings, such as √(1/T1)·σ− for relaxation.

**Why does the purity fall?** A mixed state is a probabilistic blend. Damping and entanglement with the environment turn a pure state (purity 1) into a mixed one.

**Why is the Wigner function negative?** Negative regions cannot occur for any classical probability distribution, so they signal a non-classical state such as a Fock state or a cat state.

**Is anything stored or uploaded?** No. All calculations stay in your browser.
