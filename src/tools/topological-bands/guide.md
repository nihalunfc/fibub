---
name: Topological bands
num: 3422
shelf: science
code: T1356
section: condensed-matter-physics
title: "Topological bands: Chern number, Berry phase and Z2 for tight-binding models online"
summary: "Type a tight-binding model or pick a classic one (SSH, Haldane, Kane-Mele, BHZ) and get bands, Berry phase, Chern number, Z2, edge states and phase diagrams, all in your browser."
status: live
ads: true
order: 3422
icon: sliders
works: offline
updated: 2026-12-08
related: [band-structure, brillouin-zone, hall-effect, spin-chains, quantum-dynamics, schrodinger-2d, quantum-transport, floquet-systems, tight-binding, hofstadter-butterfly, fractional-quantum-hall]
sources:
  - "Method: Fukui, Hatsugai and Suzuki (2005), J. Phys. Soc. Jpn. 74, 1674 (lattice Chern number); Zak (1989), Phys. Rev. Lett. 62, 2747 (Berry phase of bands); Soluyanov and Vanderbilt (2011), Phys. Rev. B 83, 235401 and Yu, Qi, Bernevig, Fang and Dai (2011), Phys. Rev. B 84, 075119 (Wannier-centre flow and Z2). Models: Su, Schrieffer and Heeger (1979); Rice and Mele (1982); Kitaev (2001); Haldane (1988), Phys. Rev. Lett. 61, 2015; Qi, Wu and Zhang (2006); Kane and Mele (2005); Bernevig, Hughes and Zhang (2006). Checked against PythTB 2.0 (bands, Chern numbers, a ribbon), numpy and exact statements."
  - "Chern marker: Bianco, R. and Resta, R. (2011), Mapping topological order in coordinate space, Phys. Rev. B 84, 241106(R); checked in tests/research2/topological-bands.mjs against numpy."
flow:
  - { icon: pencil, label: "Pick model" }
  - { icon: curve, label: "See bands" }
  - { icon: sigma, label: "Invariants" }
  - { icon: wave, label: "Edge states" }
---

## What it does

This tool does the everyday jobs people open PythTB or Z2Pack for. You describe a **tight-binding model** as a list of orbitals and hoppings, or pick a classic one (SSH chain, Rice-Mele pump, Kitaev chain, graphene, Haldane, Qi-Wu-Zhang, Kane-Mele, Bernevig-Hughes-Zhang), and it draws the **bulk bands** along a path through the Brillouin zone, finds the gap, and computes the topological invariants: the **Zak (Berry) phase** and winding number of a chain, the **Chern number** of a plane (by the Fukui-Hatsugai-Suzuki lattice method, with a map of the Berry curvature) and the **Z2 invariant** of a time-reversal symmetric insulator from the flow of the hybrid Wannier centres (a Wilson loop). It also builds a **ribbon** or an open chain so you can see the edge states the invariants predict, shows the wave function of one edge state, and scans a parameter to draw a phase diagram or a Thouless pump. Everything runs in your browser. Not affiliated with PythTB or Z2Pack.

Check the bands first on [[band-structure]] or [[brillouin-zone]], and see how topology shows up in transport with [[hall-effect]].

## How to use it

1. Pick an example. The orbitals, hoppings, parameters, filled bands and a k-path appear in the boxes; the bands and invariants are already computed.
2. Change a number in the parameter boxes (for example M in the Haldane model) and watch the gap and the invariant update.
3. To build your own model choose "My own model", set the dimension, list the orbitals (name, position in the cell, energy) and the hoppings (i, j, cell offset, value), and type the parameters as name = value.
4. Press **Compute edge states** to see the ribbon spectrum (blue and orange states live on the two edges) or the open chain's end states, then **Show the state** for a wave function.
5. Use **Scan a parameter** for one parameter (a line plot of the invariant and the gap, or the Thouless pump) or two parameters (a phase diagram).

## What each setting does

- **Orbitals** (one per line): name, position inside the cell in lattice units (0 to 1), and onsite energy. Positions matter for the Zak phase, which depends on where the cell starts.
- **Hoppings** (one per line): `i j n1 n2 value` is the matrix element between orbital i in the home cell and orbital j in the cell offset by (n1, n2). The reverse hop is added for you, so list each bond once (this is PythTB's `set_hop` convention). Values can be expressions with i, pi, exp, cos, sin, sqrt and your parameters, for example `t2*exp(i*phi)`.
- **Filled bands**: how many of the lowest bands count as occupied for the invariants.
- **Path through the zone**: labelled points in reduced coordinates, for example `G: 0, 0; K: 2/3, 1/3; M: 1/2, 1/2; G: 0, 0`.
- **Grid for the Chern number**: an N by N mesh. The sum is an integer to rounding once the mesh is fine enough.
- **Map over the zone**: Berry curvature, the energy of the top filled band or the lowest empty band, or the direct gap.
- **Range of k2 (Wannier flow)**: 0 to 1/2 counts crossings for Z2; 0 to 1 shows the winding that equals the Chern number.

## How it works

For each k the Bloch Hamiltonian H(k) has entries sum t e^(2πi k·(R + r_j − r_i)), which is diagonalised with a complex Hermitian Jacobi method. The Berry phase of the filled bands around a closed loop is the phase of the product of determinants of the overlap matrices between neighbouring k (Resta's discrete form), so it needs no gauge fixing. The Chern number is (1/2π) times the sum over plaquettes of the phase of the product of four links, and the Berry curvature map is each plaquette's phase per unit area. The Wilson loop W(k2) is the ordered product of overlap matrices along k1; its eigenphases are the hybrid Wannier centres. Their winding as k2 goes round is the Chern number; for a time-reversal symmetric model they start and end in Kramers pairs and the parity of the crossings of a reference line between k2 = 0 and 1/2 is Z2. A ribbon is the same Hamiltonian cut open along one direction.

## Real-space Chern marker and sign convention

**Chern marker.** For a finite flake of L x L cells with open edges, the page builds the real-space Hamiltonian, projects on the states below the middle of the bulk gap, and prints the local Chern marker c(r) = -4π Im(P X Q Y P) (Bianco and Resta, 2011) for every cell, with a map, the mean over the central cells, and the sum over the flake. Inside a topological flake the marker sits at the Chern number, it deviates within a few cells of the edge and the total over the flake is zero. It needs no Brillouin zone, so you can add onsite **disorder W** (uniform from -W/2 to W/2, seeded) and watch the marker stay quantised until the gap closes. Up to 360 orbitals are allowed (about 13 x 13 cells for two orbitals). Positions are reduced coordinates with cell area 1, so the sign is right for a right-handed lattice (a1 x a2 positive). Checked against a numpy implementation (dense diagonalisation and the projector product).

**Sign convention.** Chern numbers and windings change sign with the convention for the Berry connection. The default follows PythTB (A = i<u|dU>); papers that sum the plain Berry flux quote the opposite sign (for example the Qi-Wu-Zhang model at m = 1 is -1 here and +1 there). The switch under "Topological invariants" flips the Chern number, the winding and the marker together; it changes the sign only, never the physics.

## Worked example

Haldane's model with t1 = 1, t2 = 0.1, M = 0.2 and phase π/2 has a gap of about 0.64 at K and a Chern number of +1, matching PythTB. The phase boundary is M = ±3√3 t2 sin φ = ±0.5196 for these numbers: at M = 0.5 the Chern number is still 1, at M = 0.55 it is 0, and at M = 1 it is 0. The SSH chain with t1 = 0.5 (inside the cell) and t2 = 1 (between cells) has bands ±1.5 at k = 0 and ±0.5 at k = π, a Zak phase of π and winding number 1, so an open chain has a state at each end with energy near zero. Swap the two hoppings and the Zak phase is 0. The Kane-Mele preset (spin-orbit 0.06) has Chern number 0 but Z2 = 1, and stays at Z2 = 1 with Rashba coupling 0.05, and the BHZ model has Z2 = 1 for 0 < M < 4 (B = 0.5, A = 1).

## How the maths was checked

The test script compares bands at several k-points, Chern numbers and a 12-cell ribbon with PythTB 2.0, and a Hermitian eigenproblem with numpy. It also verifies the SSH Zak phase and winding, the Kitaev chain's BdG energy and its phase boundary, graphene's analytic bands and Dirac point, the Haldane boundary M = ±3√3 t2 sin φ, QWZ Chern numbers against m, gauge invariance of the Fukui-Hatsugai-Suzuki sum (random phases on every eigenvector, other grids, a shifted cell origin), the Wilson-loop winding, Z2 of Kane-Mele and BHZ, and the Thouless pump charge of the Rice-Mele chain.

## Limits

- Wannier90 and Z2Pack also read first-principles output, use maximally localised Wannier functions and handle three-dimensional invariants (weak and strong Z2, mirror Chern numbers). This tool works with models you type, one and two dimensions, and up to 16 orbitals.
- The Z2 value is only meaningful for time-reversal symmetric models with an even number of filled bands; the tool tells you when the Wannier centres are not in Kramers pairs.
- The Zak phase is quantised only when the cell is chosen symmetric about its centre.
- The Chern marker is computed on square flakes of up to 360 orbitals with a dense eigensolver (not the thousands of sites a sparse code reaches), and for non-interacting models only.
- Ribbons are cut along direction 2 only; other edges need a bigger unit cell.

## FAQs

**What is a Chern number?** An integer that counts how many times the phase of the filled-band wave function winds over the zone; it equals the number of one-way edge channels.

**Why is the Chern number of Kane-Mele zero?** The two spins have opposite Chern numbers (+1 and −1). Z2 tells this phase apart from an ordinary insulator.

**Why did my Chern number come out as a decimal?** The gap is closing or the grid is too coarse; raise the grid size or move away from the phase boundary.

**Is anything stored or uploaded?** No. All calculations stay in your browser.
