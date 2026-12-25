---
name: VQE playground
num: 3609
shelf: science
code: T1385
section: quantum-mechanics
title: "VQE and QAOA playground: variational quantum eigensolver, ansatz circuits and MaxCut online"
summary: "Run the variational quantum eigensolver and QAOA on small Hamiltonians in your browser: Pauli-sum problems, ansatz circuits, parameter-shift gradients, SPSA, Adam, shot noise and a comparison with exact diagonalisation."
status: live
ads: true
order: 3609
icon: sliders
works: offline
updated: 2026-12-07
related: [quantum-circuit, spin-chains, operator-algebra, bloch-sphere, quantum-dynamics]
sources:
  - "VQE: Peruzzo et al. (2014), Nature Communications 5, 4213; McClean, Romero, Babbush and Aspuru-Guzik (2016), New J. Phys. 18, 023023. Parameter shift: Mitarai, Negoro, Kitagawa and Fujii (2018), Phys. Rev. A 98, 032309; Schuld et al. (2019), Phys. Rev. A 99, 032331. QAOA: Farhi, Goldstone and Gutmann (2014), arXiv:1411.4028; closed form for rings: Wang, Hadfield, Jiang and Rieffel (2018), Phys. Rev. A 97, 022304. SPSA: Spall (1992), IEEE Trans. Autom. Control 37, 332. Adam: Kingma and Ba (2015), ICLR. Checked against numpy and scipy."
flow:
  - { icon: flask, label: "Problem" }
  - { icon: sliders, label: "Circuit" }
  - { icon: play, label: "Optimise" }
  - { icon: check, label: "Compare" }
---

## What it does

This tool does the basic jobs people open Qiskit or PennyLane for when they want to try the **variational quantum eigensolver (VQE)** or the **quantum approximate optimisation algorithm (QAOA)** on a small problem. You write a Hamiltonian as a sum of Pauli strings (or pick a transverse-field Ising chain, a Heisenberg chain or a MaxCut graph), choose a parameterised circuit (an **ansatz**), and an optimiser tunes the angles to lower the energy. The page simulates the circuit exactly on up to 10 qubits, compares the result with **exact diagonalisation**, and shows the energy at each iteration, the fidelity with the true ground state, the probabilities of the final bit strings and, for QAOA with one layer, a map of the energy against the two angles.

Three optimisers are included: **Adam** driven by exact **parameter-shift gradients** (the rule used on real quantum hardware), **SPSA** (two circuit runs per step whatever the number of angles) and **Nelder-Mead** (no gradients). You can turn on **shot noise**: every Pauli term is then estimated from a finite number of simulated measurements, as on real hardware. There is no molecular hydrogen preset, because the Hamiltonian of a molecule needs integrals this tool does not compute; the problems here are model Hamiltonians. To build and test a single circuit, use the [[quantum-circuit]] simulator; for the exact physics of chains see [[spin-chains]], and for the operators themselves [[operator-algebra]].

## How to use it

1. Pick an example, or choose a Hamiltonian and its numbers. For a custom problem type a Pauli sum such as -1 ZZ - 0.5 XI - 0.5 IX (the left letter is qubit 0).
2. Choose the ansatz and its layers, the optimiser, the number of iterations and the step size. Leave shots at 0 for exact energies, or set a number to see the effect of measurement noise.
3. The run starts by itself and can be stopped. Read the best energy, the exact ground energy and the error. Energies can never go below the exact value (the variational principle); if a run seems to, something is wrong.
4. For MaxCut problems, read the expected cut, the approximation ratio and the chance of measuring a best cut. For QAOA with p = 1 look at the landscape.
5. Download the energy history as CSV, the plot as SVG or PNG, or a report as an image, PDF or Word file.

## What each setting does

- **Fields hz and hx**: uniform fields on every qubit. The Heisenberg chain is H = J Σ (XX + YY + ZZ) + hz Σ Z + hx Σ X, the sign most variational-circuit papers use (the Ising chain is -J Σ ZZ - h Σ X - hz Σ Z, the field aligned with the ferromagnet). They matter for odd rings: with hz = 1 a 5-qubit Heisenberg ring has ground energy -8.4721 instead of -7.4721, a convention difference that explains why published values for odd lattices sit exactly 1 below the field-free ones. An even ring has a singlet ground state and does not feel hz.
- **Hardware-efficient ansatz**: each layer rotates every qubit about Y and Z and then links neighbours with CNOT gates. It fits any Hamiltonian but has no built-in knowledge of the problem, so it can stall in a local minimum.
- **UCC-like ansatz** (2 to 4 qubits): Pauli rotations made from single and double fermionic excitations (Jordan-Wigner), starting with the first half of the qubits set to 1. It conserves the number of 1s, which is right for number-conserving problems.
- **QAOA**: start with all qubits in an equal superposition, then p times apply the cost layer (angle γ) and an X mixer (angle β). The cost is minus the MaxCut-style Hamiltonian, so the energy goes down as the cut goes up.
- **Step size**: for Adam the learning rate; for SPSA the starting step; for Nelder-Mead the start simplex is a fixed 0.4.
- **Shots per Pauli term**: each term is measured separately and its mean is estimated from this many random ±1 outcomes. Real devices group commuting terms to save shots; this is a simplification.

## How it works

The state is a vector of 2^n complex numbers. A rotation exp(-i θ P/2) by a Pauli string P is applied as cos(θ/2) ψ - i sin(θ/2) P ψ. The energy is the sum of coefficients times ⟨ψ|P|ψ⟩. For the **parameter-shift rule** every rotation has two eigenvalues ±1, so dE/dθ = [E(θ + π/2) - E(θ - π/2)] / 2 exactly; angles shared by several gates add their pieces. Ground energies come from full diagonalisation up to 7 qubits and from Lanczos iteration above. For QAOA on a ring with p = 1 the expected cut is n (1/2 + sin 4β sin 2γ / 4), which peaks at 3/4 of the edges for γ = π/4 and β = π/8.

## Worked example

The transverse-field Ising ring of 4 qubits with J = 1 and h = 0.7 has exact ground energy -4.56386. Four hardware-efficient layers with Adam reach -4.56385 after 250 iterations. For the 2-qubit Heisenberg model the exact ground energy is -3 (a singlet); the UCC-like circuit has one angle and reaches -3 with fidelity 1 at θ = -π/2. For MaxCut on a ring of 6 vertices, QAOA with p = 1 finds an expected cut of 4.5 out of 6 (ratio 0.75) at γ = π/4, β = π/8, matching the closed form; on an odd ring of 5 vertices (best cut 4) two layers reach cut 4.000. All of these match numpy and scipy.

## Limits

There are no noise models of hardware (only shot noise), no molecular Hamiltonians, no fermion-to-qubit mappings beyond the built-in excitations, no Pauli grouping for measurements, no circuit export and no hardware access. The state-vector simulation stops at 10 qubits. Nelder-Mead is not COBYLA. Results depend on the starting angles: VQE can end in a local minimum, which is part of the lesson.

## FAQs

**Why does the optimiser stop above the exact energy?** The ansatz may not be able to represent the ground state, or it got stuck in a local minimum. Try more layers, a different seed or a different optimiser.

**What does the fidelity mean?** The overlap |⟨ground|ψ⟩|² between your circuit's state and the true ground state: 1 is perfect.

**Why does shot noise make the curve wiggle?** Each energy is an average of random outcomes, so two runs at the same angles differ. The solid line shows the true energy of the current angles.

**Is this a quantum computer?** No. It simulates the circuits on your computer, exactly, which is why it is limited to small systems.
