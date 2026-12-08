---
name: Density matrices
num: 3952
shelf: science
code: T1653
section: quantum-mechanics
title: "Density matrices: partial trace, entropy, concurrence and negativity online"
summary: "Type a quantum state and get its purity, von Neumann entropy, reduced states, mutual information, concurrence, negativity, fidelity and the effect of noise channels, in your browser."
status: live
ads: true
seoTitle: "Density matrix calculator: entropy and entanglement"
order: 3952
icon: sliders
works: offline
updated: 2026-12-08
related: [spin-chains, quantum-dynamics, bloch-sphere, vqe-playground, quantum-circuit]
sources:
  - "Method: von Neumann (1932); Peres (1996), Phys. Rev. Lett. 77, 1413 and Horodecki et al. (1996), Phys. Lett. A 223, 1 for the partial-transpose test; Vidal and Werner (2002), Phys. Rev. A 65, 032314 for the negativity; Wootters (1998), Phys. Rev. Lett. 80, 2245 for the concurrence and the entanglement of formation; Uhlmann (1976), Rep. Math. Phys. 9, 273 for the fidelity; Werner (1989), Phys. Rev. A 40, 4277 for the Werner states; Coffman, Kundu and Wootters (2000), Phys. Rev. A 61, 052306 for the three-tangle; Ollivier and Zurek (2001), Phys. Rev. Lett. 88, 017901 for the discord and Luo (2008), Phys. Rev. A 77, 042303 for its closed form for Bell-diagonal states; Nielsen and Chuang (2010), Quantum Computation and Quantum Information, for channels and Kraus operators. Checked against numpy and scipy (sqrtm, logm)."
flow:
  - { icon: sliders, label: "Enter state" }
  - { icon: flask, label: "Trace out" }
  - { icon: curve, label: "Measures" }
  - { icon: check, label: "Add noise" }
---

## What it does

This tool does the everyday jobs people open QuTiP for when they work with small quantum states: enter a state, trace out part of it, and read off how mixed and how entangled it is. You can type a pure state as a list of amplitudes, a density matrix, or a mixture of pure states with weights, for a system of up to 64 levels in all (six qubits, or two qutrits and more). It then reports the purity, the von Neumann entropy in bits or nats, the spectrum, the reduced state of any group of subsystems, the entropy of each side, the mutual information, the negativity and logarithmic negativity across the cut, and for two qubits the Wootters concurrence, the entanglement of formation, the largest possible CHSH value (Horodecki) and the quantum discord (with the measurement searched over the Bloch sphere); for a pure three-qubit state it adds the three-tangle. A second state can be compared with the first by Uhlmann fidelity, trace distance and relative entropy.

A second panel sends one qubit through a noise channel (depolarising, dephasing, bit flip, bit-and-phase flip or amplitude damping) and plots how purity, entropy, negativity, concurrence and fidelity change as the strength p goes from 0 to 1. The examples include a Bell pair, Werner states on both sides of their entanglement threshold, a classically correlated state, GHZ and W states, and two qutrits. To build states with gates first, use the [[quantum-circuit]]; to see a single qubit on the sphere, the [[bloch-sphere]]; for the states of a real spin model, [[spin-chains]].

## How to use it

1. Pick an example, or choose what you will type: a pure state, a density matrix or a mixture.
2. Set the subsystem dimensions (2 2 for two qubits, 2 2 2 for three, 3 3 for two qutrits). The first subsystem is the most significant digit of the basis index, so the amplitudes of two qubits are in the order 00, 01, 10, 11.
3. Type the entries. Complex numbers can be written 0.5-0.5i, 1/sqrt(2) or exp(i*pi/4); do not put spaces inside a number.
4. Choose which subsystems to keep as A. Everything else is traced out and called B.
5. Read the results. Optionally compare with a second state, or apply a channel and watch the sweep.
6. Copy the results, download the matrix as CSV, or download the report as PNG, PDF or Word.

## What each setting does

- **Subsystem dimensions**: the size of each part. The total number of levels is their product, at most 64.
- **I type**: a pure state is normalised for you; a density matrix must be Hermitian with non-negative eigenvalues (its trace is scaled to 1); a mixture takes one `weight: amplitudes` line per component.
- **Keep subsystem(s) A**: numbers from 1, for example `1` or `1 2`. The reduced state, S(A), the negativity and the mutual information all refer to the cut A | the rest.
- **Entropy in**: bits (log base 2) or nats (natural log). Purity, negativity, concurrence and fidelity do not depend on this.
- **Compare with**: the maximally mixed state, the all-zero state, a GHZ-like state or your own matrix. It gives the fidelity, trace distance and relative entropy.
- **Channel, strength p, subsystem**: the noise channel and which qubit it acts on. Depolarising replaces the qubit by the maximally mixed state with probability p; dephasing, bit flip and bit-and-phase flip apply Z, X or Y with probability p; amplitude damping lets |1> decay to |0> with probability p.

## The method

The reduced state is the partial trace rho_A = Tr_B rho. The von Neumann entropy is S = -Tr(rho log rho), computed from the eigenvalues; the purity is Tr(rho^2). The negativity is the sum of the absolute values of the negative eigenvalues of the partial transpose of rho, N = (||rho^T||1 - 1)/2 (Vidal and Werner 2002). Papers disagree on the convention, so the tool shows both: N, and the full trace-norm excess ||rho^T||1 - 1 = 2N, which some papers (for example arXiv 2412.17027) also call the negativity; the logarithmic negativity is log2 ||rho^T||1; if it is above zero the state is entangled (for 2x2 and 2x3 systems, zero means separable; for larger systems a zero negativity can hide bound entanglement). For two qubits the concurrence is max(0, l1 - l2 - l3 - l4), with l_i the square roots, in decreasing order, of the eigenvalues of rho (Y x Y) rho* (Y x Y). The entanglement of formation follows from the concurrence. The three-tangle of a pure three-qubit state (Coffman, Kundu and Wootters 2000) is tau = C^2(A|BC) - C^2(AB) - C^2(AC), with C^2(A|BC) = 2(1 - Tr rho_A^2); it is the same whichever qubit you single out. The quantum discord (Ollivier and Zurek 2001) is D = I(A:B) - J, where J = S(A) - min over projective measurements on B of the average entropy of A afterwards; the minimum is found by a grid over the Bloch-sphere direction of the measurement followed by a local search. Discord depends on which qubit is measured, so both are shown. The fidelity is F = (Tr sqrt(sqrt(rho) sigma sqrt(rho)))^2, the trace distance is half the sum of the absolute eigenvalues of rho - sigma, and the relative entropy is Tr rho (log rho - log sigma). All matrix functions come from a complex Hermitian Jacobi eigensolver. A channel acts as rho -> sum K_k rho K_k^dagger with Kraus operators K_k placed on the chosen qubit.

## Worked example

Take the Werner state rho = p |singlet><singlet| + (1 - p) I/4 with p = 0.5 (the second example). Its eigenvalues are 0.625 and three times 0.125, so the purity is 0.4375 and the entropy is 1.5488 bits. Each qubit alone is maximally mixed (1 bit), so the mutual information is 1 + 1 - 1.5488 = 0.4512 bits. The partial transpose has one negative eigenvalue, -0.125, so the negativity is 0.125, and the concurrence is (3p - 1)/2 = 0.25: the state is entangled, because p is above the threshold 1/3. Choosing "the maximally mixed state" in Compare with gives a relative entropy of 0.4512 bits (it equals 2 minus the entropy). These numbers were checked with numpy and scipy.

Three more checks: the GHZ state has three-tangle 1 and the W state 0 (pair concurrences 2/3, so 4/9 + 4/9 = 8/9 = C^2(1|23) and nothing is left over); the Werner state with p = 0.5 has ||rho^T||1 - 1 = 0.25 (negativity 0.125) and logarithmic negativity log2 1.25 = 0.3219 bits; and its discord is 0.26248 bits, which equals the closed form for Bell-diagonal states (Luo 2008, with all three correlation coefficients equal to -p) and a scipy optimisation. A second check: the Bell pair through amplitude damping on the second qubit with p = 0.36 has concurrence sqrt(1 - p) = 0.8, which the channel panel shows.

The **Horodecki CHSH value** is the most you can get out of the CHSH Bell test with this state, whichever measurements you pick: 2 sqrt(M), where M is the sum of the two largest eigenvalues of R^T R and R is the 3x3 matrix of correlations Tr(rho sigma_i x sigma_j). The page marks the classical bound 2 and the Tsirelson bound 2 sqrt(2) = 2.828427. Examples computed here: a Bell pair gives 2.828427; 0.85 Bell pair plus 0.15 of |01><01| gives 2.404163 (R^T R has eigenvalues 0.7225, 0.7225, 0.49); a Werner state with weight p gives 2 sqrt(2) p, so it only violates the bound for p above 0.7071. Being above 2 proves entanglement, but an entangled state can still sit below 2.

**Three-tangle floor.** The pair concurrences use square roots of numbers that are zero only up to rounding, so a state whose three-tangle is exactly 0 (the W state) can come out near 1e-8. The tool treats any |tau| of 1e-7 or less as zero and says so ("0 (within 1e-7)"); the unrounded number is kept in the library result (`tauRaw`, with `zero` and `tol`). A real three-tangle smaller than 1e-7 cannot be told from zero here.

## Limits

QuTiP and similar packages also handle time evolution, operators on infinite-dimensional modes, large sparse systems and tensor networks; this tool is for states of at most 64 levels, with no time evolution (see [[quantum-dynamics]]). Concurrence, entanglement of formation and quantum discord are computed for two qubits only, and the three-tangle for pure three-qubit states (not the mixed-state roof). Discord uses projective measurements, as in the original definition; the search is numerical, so for odd states it is accurate to about 1e-8. A zero negativity proves separability only for 2x2 and 2x3 systems. Mixed states with very small eigenvalues are limited by double precision: eigenvalues below 1e-14 are treated as zero in entropies.

## FAQs

**Why is my entropy larger than I expected?** Entropy is in bits by default, so a qubit can reach 1. Switch to nats to compare with ln-based formulas (divide bits by 1.4427).

**What is the difference between mutual information and negativity?** Mutual information counts all correlations, including purely classical ones (try the classically correlated example: 1 bit of mutual information and no entanglement). Negativity detects entanglement only.

**Why does tracing out one qubit of a GHZ state leave no entanglement?** The remaining two qubits are in an equal mixture of 00 and 11, which is separable. The W state behaves differently: its pairs stay entangled (concurrence 2/3).

**Can I enter a state that is not normalised?** Yes, kets and mixtures are normalised; density matrices have their trace scaled to 1. A matrix that is not Hermitian or has a negative eigenvalue is refused with a message.
