---
name: Quantum transport
num: 3423
shelf: science
code: T1357
section: condensed-matter-physics
title: "Quantum transport: conductance of a tight-binding device with leads, online"
summary: "Build a 2D tight-binding device with leads and compute transmission, conductance steps, Aharonov-Bohm oscillations, quantum Hall plateaus and current maps in your browser."
status: live
ads: true
order: 3423
icon: sliders
works: offline
updated: 2026-12-07
related: [band-structure, hall-effect, wave-packet, schrodinger-2d, topological-bands, topological-bands, anderson-localisation]
sources:
  - "Method: Datta (1995), Electronic Transport in Mesoscopic Systems (Green function and Landauer-Buttiker transmission, Fisher-Lee relation); Lopez Sancho, Lopez Sancho and Rubio (1985), J. Phys. F 15, 851 (surface Green function by decimation); Groth, Wimmer, Akhmerov and Waintal (2014), New J. Phys. 16, 063065 (Kwant, for the type of calculation). Checked against a dense numpy Green function with analytic lead self-energies, exact 1D formulas and a transfer matrix."
flow:
  - { icon: pencil, label: "Draw device" }
  - { icon: sliders, label: "Set field" }
  - { icon: curve, label: "Conductance" }
  - { icon: eye, label: "Maps" }
---

## What it does

This tool does the basic jobs people open Kwant for. It builds a small **tight-binding device** on a square lattice (a wire, a quantum point contact, a ring, a cross, a quantum dot or a 1D chain), attaches a semi-infinite lead to the left and right, and computes the **transmission** T(E) with recursive Green's functions. The conductance is G = (2e²/h) T, where the 2 counts spin. You can add **Anderson disorder**, a potential written as a formula in x and y, and a **magnetic field** through Peierls phases. The sweeps show conductance quantisation in a point contact, Aharonov-Bohm oscillations in a ring, quantum Hall plateaus against field, and resonant tunnelling through a double barrier in 1D (checked against a separate transfer-matrix calculation). A map shows the **local density of states** and the **current** flowing from the left lead. Everything runs in a background worker in your browser, so the page stays responsive. Not affiliated with Kwant.

Compare it with free-electron physics in the [[wave-packet]] tool and the [[schrodinger-2d]] solver, and with the field effects in [[hall-effect]].

## How to use it

1. Pick an example. The device is drawn and its conductance is computed.
2. Change the shape, size, disorder, field or the potential formula; press **Compute conductance**.
3. Choose to sweep the energy, or the field at a fixed energy (set in the Energy box).
4. Press **Make the maps** for the density of states and current at that energy; the facts show T, R and the number of open channels and check that R + T equals it.
5. Download the data as CSV, the plot as SVG, or a report as image, PDF or Word.

## What each setting does

- **Length and width**: the device is L sites long and W sites wide; the leads are the same wire continued to infinity. Energies are in units of the hopping t, and E = 0 is the bottom of the band.
- **Quantum point contact**: the wire narrows smoothly to the opening width over the taper length.
- **Ring**: inner and outer radius; the leads are the width of the ring arm.
- **Disorder**: each site energy is random within ± half the strength; the seed repeats a run.
- **Potential V(x, y)**: added to every site, with x, y, L, W, xc, yc, pi and functions exp, cos, sin, sqrt, abs and step.
- **Field φ**: magnetic flux through one lattice square in units of h/e (Landau gauge). In a ring the oscillation period in the flux through the ring is h/e.

## How it works

The Hamiltonian is H = Σ (4t + V) |i⟩⟨i| − t Σ e^(iθ) |i⟩⟨j|. The device is cut into columns, and the Green function is built by the recursion g_i = (E − H_i − T_i g_{i+1} T_i†)⁻¹ from the right lead, with lead self-energies Σ = w g_surf w† found by the Sancho-Rubio decimation. The transmission is T = Tr[Γ_L G_1N Γ_R G_1N†] with Γ = i(Σ − Σ†). The number of open channels is found from a clean copy of the lead, and R is computed independently from G_11 so that R + T = N is a real check. The current uses the lesser Green function G Γ_L G† and bond current 2 Im(H_ba G^n_ab).

## Worked example

A clean wire 6 sites wide has T = 1 at E = 0.5, 2 at E = 1.5, 4 at E = 2.5 and 5 at E = 3.5: the conductance climbs in integer steps of 2e²/h as the transverse modes (open when 2 − 2cos(nπ/7) < E < 6 − 2cos(nπ/7)) turn on. The point contact preset (a 21-site wire narrowing to 5 sites) gives G = 1.03 × 2e²/h at E = 0.5 and 1.99 × 2e²/h at E = 1.1. A 1D chain with two barriers (height 2.5, at sites 12 and 22) has transmission peaks equal to 1 at E = 2.334, 2.736, 3.262 and 3.866, the quasi-bound levels of the well, and the transfer-matrix curve lies on top. The ring preset swings from 0.97 to 0.01 as the field changes over one flux quantum.

## How the maths was checked

The test script compares the transmission of five devices (a disordered wire, a point contact, a ring, a cross and a dot) with a dense numpy Green function with analytic lead self-energies to about 10⁻⁷, the open channels of a hard-wall wire with the exact mode formula, a single 1D barrier with 1/(1 + (U/2t sin k)²), a double barrier with an independent transfer matrix at 260 energies, R + T = N for four devices (including a magnetic field), the Aharonov-Bohm periodicity and symmetry of a single-loop ring, current conservation through every column, the local density of states against numpy, integer quantum Hall plateaus and the lead self-energy of a chain.

## Limits

- Kwant also handles graphene and other lattices, spin and superconducting leads (Andreev reflection), multi-terminal devices, finite temperature and general lattices from Python. This tool has a square lattice, two leads and spinless electrons (the factor 2 for spin is applied in the conductance units only).
- The leads are the left and right columns continued unchanged. A field in the leads uses the same gauge, so a bulk Landau problem is exact only for a wire of fixed width.
- The size is limited to 3000 sites so that the page stays quick.

## FAQs

**Why are conductance steps rounded?** Reflection at a smooth narrowing and the finite length smear the steps; a longer taper gives sharper ones.

**What is 2e²/h?** The conductance quantum of one spin-degenerate channel, about 77.48 µS.

**What do the dashed lines mean?** The orange line counts the open channels of the lead and the green dashed line is the 1D transfer-matrix check.

**Is anything stored or uploaded?** No. All calculations stay in your browser.
