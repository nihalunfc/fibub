---
name: Quantum annealing
num: 4378
shelf: science
code: T2078
section: quantum-mechanics
title: "Quantum annealing simulator: QUBO, Ising, minimum gap and Landau-Zener"
summary: "Build a QUBO or Ising problem from max-cut, number partitioning, graph colouring, vertex cover or your own matrix, find its exact ground state, try simulated annealing and parallel tempering, and simulate a transverse-field quantum anneal with its spectrum, minimum gap and Landau-Zener estimate."
status: live
ads: true
order: 4318
icon: sliders
works: offline
seoTitle: "Quantum annealing simulator: QUBO and Ising solver"
updated: 2026-12-08
related: [ising-model, quantum-circuit, graph-colouring, vqe-playground, sat-solver, optimisation-solver]
sources:
  - "Quantum annealing in the transverse-field Ising model: Kadowaki, T. and Nishimori, H. (1998), Physical Review E 58, 5355; Farhi, E. et al. (2001), Science 292, 472; review: Albash, T. and Lidar, D. A. (2018), Reviews of Modern Physics 90, 015002."
  - "Landau-Zener formula: Landau, L. D. (1932), Physikalische Zeitschrift der Sowjetunion 2, 46; Zener, C. (1932), Proceedings of the Royal Society A 137, 696. QUBO formulations: Lucas, A. (2014), Frontiers in Physics 2, 5. Simulated annealing: Kirkpatrick, S., Gelatt, C. D. and Vecchi, M. P. (1983), Science 220, 671."
  - "Checked against brute-force optima written from the problem definitions in numpy, exact diagonalisation (numpy eigvalsh) of the annealing Hamiltonian, and matrix-exponential time evolution (scipy expm)."
flow:
  - { icon: table, label: "Problem" }
  - { icon: check, label: "Exact" }
  - { icon: wave, label: "Anneal" }
  - { icon: curve, label: "Gap" }
---

## What it does

Quantum annealing looks for the lowest-energy bit string of a problem by starting a quantum system in the easy ground state of a strong transverse field and slowly turning that field off while the problem's own energy is turned on. If the change is slow enough compared with the smallest energy gap on the way, the system ends in the ground state of the problem. Machines built for this take problems in QUBO or Ising form, and the first thing people do with a toolkit such as D-Wave's Ocean is write the problem in that form and try a simulated annealer on it. This page does those jobs for small problems, entirely on your own computer: it builds the QUBO, finds the exact answer by enumerating every state, runs simulated annealing and parallel tempering, and simulates the quantum anneal itself so you can see the spectrum, the minimum gap and the probability of success against anneal time.

Five problems are built in: max-cut, number partitioning, graph colouring, vertex cover and your own pasted matrix (read as a QUBO or an Ising model). The QUBO matrix is shown and can be copied as a Python dictionary or downloaded. For the classical spin-model background see the [[ising-model]] simulator, for gates the [[quantum-circuit]] tool and for a variational approach the [[vqe-playground]].

## How to use it

1. Choose a problem and its inputs; the QUBO appears at once, with the exact ground state below it (up to 20 variables run immediately, 21 and 22 on a button).
2. Run simulated annealing and parallel tempering; because the exact optimum is known you get a success rate, and Success against sweeps shows how many sweeps each method needs.
3. In the quantum card press Spectrum and minimum gap, then Anneal in real time to see the chance of the optimum against anneal time next to the Landau-Zener estimate.
4. Download the figures and the CSV data.

## What each setting does

- **Transverse field Γ and problem strength κ**: the Hamiltonian is H(s) = −Γ(1 − s) Σ σˣ + κ s H_P, with H_P scaled so its largest coefficient is 1. Raising κ moves the avoided crossing to smaller s.
- **Look for the gap up to s**: if the optimum is degenerate, its levels split by tiny amounts near s = 1; searching only up to your s keeps that from hiding the real avoided crossing.
- **Reads, sweeps, replicas**: how many independent annealing runs, how many passes over all variables per run, and how many temperatures parallel tempering keeps. Temperatures run between a hot value (accepts the largest flip half the time) and a cold one (freezes the smallest), as simulated annealers like D-Wave's neal choose them.
- **Longest anneal time**: the real-time simulation runs for anneal times 0.5, 1, 2, 5, ... up to this value, in units of 1/(largest coefficient).

## The method

A QUBO is E(x) = Σ Q_ii x_i + Σ_{i<j} Q_ij x_i x_j with x in {0, 1}; the Ising form uses s = 2x − 1. Max-cut minimises minus the cut size; number partitioning minimises (Σ a_i s_i)²; colouring adds a penalty for a vertex without exactly one colour and for two neighbours sharing a colour; vertex cover adds a penalty 2 for each uncovered edge (Lucas 2014). The spectrum is found with Lanczos iteration in the sector reached from the uniform start state, and the real-time anneal solves the Schrödinger equation for all 2ⁿ amplitudes with a second-order split step (half phase, transverse rotations, half phase). Near the minimum gap Δ the gap follows Δ² + k²(s − s₀)², and the Landau-Zener formula gives the success probability 1 − exp(−πΔ²T/2k) for anneal time T.

## Worked example

Number partitioning of 8, 7, 6, 5, 4 splits perfectly (8 + 7 = 6 + 5 + 4 = 15), with 2 optimal assignments (the same split with the groups swapped). With Γ = 1 and κ = 3 the minimum gap is 0.0788 at s = 0.849, and the Landau-Zener fit gives Δ = 0.0753 and k = 1.21. Evolving the Schrödinger equation gives a success probability of 0.43 at T = 60 and 0.77 at T = 200, and the Landau-Zener estimate gives 0.36 and 0.77. For the Petersen graph, max-cut is 12 edges with 10 optimal assignments, and for the cube graph Γ = κ = 1 gives a minimum gap of 1.196 at s = 0.357. All of these were checked against numpy and scipy.

## Limits

D-Wave's Ocean connects to real annealing hardware, embeds problems onto a hardware graph, handles hundreds or thousands of variables and models noise; this page simulates the ideal closed system and is limited to 22 variables for enumeration and the classical annealers, 14 for the quantum spectrum and 12 for the real-time anneal. The annealing schedule here is the simple linear one, not a hardware schedule. The Landau-Zener estimate assumes one isolated avoided crossing, so it does not apply when the gap keeps shrinking toward the end (many near-degenerate states); the tool says so.

## FAQs

**Why is the ground state of max-cut found twice?** Swapping the two groups gives the same cut, so every solution comes with a twin. The anneal reaches the even combination of the pair.

**Why does simulated annealing sometimes miss the optimum?** One run can freeze in a local minimum; more sweeps lower the chance, which is why success is reported over many runs.

**Is this really quantum?** The quantum cards simulate the quantum system with ordinary arithmetic, which is only possible because the problems are small. The cost doubles with every extra variable.
