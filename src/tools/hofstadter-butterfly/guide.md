---
name: Hofstadter butterfly
num: 4416
shelf: science
code: T2116
section: condensed-matter-physics
title: "Hofstadter butterfly: Harper spectrum, Chern numbers and Hall staircase online"
seoTitle: "Hofstadter butterfly: bands, Chern numbers, Wannier plot"
summary: "Draw the Hofstadter butterfly of a square or honeycomb lattice, click any flux p/q to see its bands, the Chern number of every gap (TKNN equation, checked numerically), the Hall conductance staircase and the Wannier diagram."
status: live
ads: true
order: 4416
icon: sliders
works: offline
updated: 2026-12-08
related: [topological-bands, band-structure, hall-effect, spin-chains, brillouin-zone, quantum-transport]
sources:
  - "Harper equation and butterfly: Hofstadter, D. R. (1976), Phys. Rev. B 14, 2239; Azbel, M. Ya. (1964), Sov. Phys. JETP 19, 634. Gap Chern numbers: Thouless, Kohmoto, Nightingale and den Nijs (1982), Phys. Rev. Lett. 49, 405 (TKNN); Fukui, Hatsugai and Suzuki (2005), J. Phys. Soc. Jpn. 74, 1674 (link-variable Chern number). Honeycomb butterfly: Rammal, R. (1985), J. Physique 46, 1345. Landau levels of graphene: McClure (1956), Phys. Rev. 104, 666. Checked against numpy diagonalisation of the Bloch matrices and exact statements in tests/research2/hofstadter-butterfly.mjs."
flow:
  - { icon: sliders, label: "Pick flux" }
  - { icon: curve, label: "Butterfly" }
  - { icon: sigma, label: "Chern t" }
  - { icon: wave, label: "Staircase" }
---

## What it does

This tool does the everyday jobs people write a short Python script for when they study electrons in a magnetic field on a lattice. A charged particle that hops on a square lattice, with magnetic flux of p/q flux quanta through each square, has a spectrum that splits into exactly q energy bands (Harper's equation). Plot those bands for every fraction p/q and you get the Hofstadter butterfly, a fractal made of gaps inside gaps. The page draws it for the **square lattice** and for the **honeycomb lattice** of graphene, zooms into any window of flux, and shows the **Landau-level fan** at small flux that the butterfly grows out of.

Click anywhere on the picture and the nearest fraction p/q is analysed: its band edges, the size of each gap, the **Chern number** of each gap from the TKNN Diophantine equation r = q s + p t, the **Hall conductance staircase** (a step of t in units of e squared over h every time the Fermi energy crosses a band), and a numerical check of every Chern number by the Fukui-Hatsugai-Suzuki method. The **Wannier diagram** plots filling against flux, with each gap coloured by its Chern number; the gaps fall on straight lines. Everything runs in your browser. Not affiliated with any package.

Compare with the general tight-binding models on [[topological-bands]], look at plain band structures on [[band-structure]], and see the experimental Hall effect on [[hall-effect]].

## How to use it

1. Open an example. The butterfly is drawn from every fraction p/q with q up to the largest denominator, in short pieces so the page stays responsive.
2. Move the **largest denominator** slider for finer detail (up to 60 for the square lattice, 10 for the honeycomb).
3. Type a **flux from** and **flux to** to zoom into a window. At 0 to 0.1 with the Landau box ticked you see the fan.
4. Tap the picture, or type p and q, to analyse one flux. The table lists each band and the Chern number of the gap above it.
5. Press **Check the Chern numbers numerically** to compute each one again from the eigenvectors; the two columns agree.
6. Switch the picture to the **Wannier diagram** to see gaps against filling. Download the picture as PNG or the spectrum as CSV.

## What each setting does

- **Lattice**: square uses Harper's equation with hopping 1 (energies from -4 to 4). Honeycomb uses the brick-wall form of graphene with hopping 1 (energies from -3 to 3), and flux is counted per hexagon.
- **Picture**: the butterfly (energy against flux) or the Wannier diagram (fraction of states below a gap against flux, coloured by Chern number).
- **Largest denominator q**: every fraction p/q up to this q is drawn. More fractions mean more detail and more time.
- **Flux from, to**: the window of flux shown. Only 0 to 1 is needed, since the picture is the same at phi and 1 - phi and repeats at 1.
- **Landau levels**: dashed lines for the weak-field result, E = -4 + 4 pi phi (n + 1/2) for the square lattice and E = plus or minus (3/2) sqrt(8 pi phi n / (3 sqrt 3)) for graphene.
- **p and q**: the flux analysed. A fraction that is not in lowest terms is reduced for you.

## The method

For the square lattice with Landau gauge the magnetic cell has q sites in a row, and the Bloch matrix is a q by q tridiagonal matrix with 2 cos(2 pi n p / q + ky) on the diagonal, 1 off the diagonal and a corner element exp(i q kx). The band edges sit where cos(q kx) + cos(q ky) is plus or minus 2, so two real symmetric diagonalisations give all 2q band edges. The Chern number of the lowest r bands is the integer t that solves r = q s + p t with |t| at most q/2 (TKNN); numerically it is the sum of Berry fluxes over the magnetic Brillouin zone from link variables (Fukui, Hatsugai and Suzuki). For even q the middle two bands touch at E = 0 and that gap is closed. The honeycomb uses a 2 by 2q cell of 4q sites, and its dots are the energies at five wave vectors, so band edges there are only approximate.

## Worked example

Flux 1/3 gives three bands: from -2.732 to -2, from -0.732 to 0.732, and from 2 to 2.732 (the band edges are the roots of E^3 - 6E = plus or minus 4). The gaps have Chern numbers +1 (r = 1: 1 = 3 x 0 + 1 x 1) and -1 (r = 2: 2 = 3 x 1 + 1 x (-1)), so as the Fermi energy rises the Hall conductance steps 0, +1, -1, 0. At flux 2/5, r = 1 gives t = -2 (1 = 5 x 1 + 2 x (-2)), r = 2 gives t = 1, and so on: -2, 1, -1, 2. These match the numbers the numerical check prints.

## Limits

This is the nearest-neighbour model with no disorder, no spin and no interactions. It does not draw next-nearest-neighbour or anisotropic variants, and it does not compute transport in a finite sample or edge states (use [[topological-bands]] for ribbons). The honeycomb view shows energies, not exact band edges or Chern numbers. Real experiments (moire superlattices, cold atoms with synthetic gauge fields) add their own details.

## FAQs

**Why is the picture the same on the left and right of 1/2?** Flux phi and 1 - phi are related by complex conjugation, so the spectra are equal; the Chern numbers change sign.

**Why does the middle pinch to a point at even q?** The two central bands touch at E = 0 in two Dirac points when q is even, so there is no gap there.

**What does a Chern number of 2 mean?** The Hall conductance is 2 e squared over h when the Fermi energy is in that gap.

**Is the sign of t fixed?** It depends on the direction of the field and the sign of the hopping. Here the lowest Landau level counts +1.
