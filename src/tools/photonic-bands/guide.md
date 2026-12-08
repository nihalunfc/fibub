---
name: Photonic bands
num: 3611
shelf: science
code: T1387
section: optics-and-photonics
title: "Photonic band structure calculator: plane-wave expansion, band gaps and gap maps for 2D crystals"
summary: "Compute the photonic band structure of square and triangular lattices of rods or holes, TE and TM, find the band gaps and the gap-midgap ratio, map gaps against radius, view mode fields, and check a 1D Bragg stack against its exact result."
status: live
ads: true
order: 3611
icon: sliders
works: offline
updated: 2026-12-07
related: [fdtd-simulator, beam-propagation, thin-film-coating, schrodinger-solver, dielectric-function, polarisation-calculator]
sources:
  - "Method: Ho, Chan and Soukoulis (1990), Physical Review Letters 65, 3152 (plane-wave expansion and the inverse dielectric matrix for TE); Joannopoulos, Johnson, Winn and Meade, Photonic Crystals: Molding the Flow of Light (2nd ed., Princeton, 2008); Johnson and Joannopoulos (2001), Optics Express 8, 173 (the MPB plane-wave solver)."
  - "Bessel-function Fourier coefficients of a disc pattern and the lattice Brillouin-zone paths are standard (Joannopoulos et al., chapters 5 and appendix B). The 1D exact dispersion relation is Yeh, Optical Waves in Layered Media (1988), chapter 6."
  - "Checked against an independent numpy and scipy plane-wave script (eight cases to 1e-9), the exact 1D dispersion relation, folded light lines of a uniform medium and convergence of the gap edges (tests/research2/photonic-bands.mjs)."
flow:
  - { icon: sliders, label: "Structure" }
  - { icon: curve, label: "Bands" }
  - { icon: chart, label: "Gap map" }
  - { icon: wave, label: "Mode field" }
---

## What it does

A photonic crystal is a material whose dielectric constant repeats in space, so light of some frequencies cannot travel through it: a **photonic band gap**. This tool computes the band structure of 2D photonic crystals by plane-wave expansion, the basic job people open MPB for. Choose a square or triangular lattice of rods or holes, set the radius and the two dielectric constants, and see the bands of TE and TM light along the edge of the Brillouin zone, the complete gaps with their gap-midgap ratio Δω/ω, a map of how the gaps change with radius, and the field pattern of any mode. A 1D Bragg stack mode shows the same ideas against an exact formula. Everything runs in a background worker in your browser, so the page never freezes. To see light travel through such a structure in time, use [[fdtd-simulator]]; for single dielectric stacks see [[thin-film-coating]]; for the material side see [[dielectric-function]].

## How to use it

1. Pick an example: alumina rods in air (the classic TM gap), air holes in silicon on a triangular lattice (a TE gap), silicon rods, a uniform medium (the bands become folded light lines), or the 1D Bragg stack.
2. Change the radius (in units of the lattice constant a), the two dielectric constants and the polarisation. The bands update a moment after you stop typing.
3. Read the gap list: each line gives the frequency range of a complete gap (in units of c/a, which equals ωa/2πc), its midgap and the ratio. Type a lattice constant in nm to get the gap in wavelength.
4. Press "Make the gap map" for gaps against radius; press "Show field" to see a chosen mode at a symmetry point.

## What each setting does

- **Radius**: discs of radius r times a. Up to 0.5 a for non-overlapping discs.
- **ε inside, ε outside**: for rods put the high ε inside; for air holes put 1 inside and the high value outside.
- **TM** means the electric field points along the rods (out of the plane, E₂); **TE** means the magnetic field does (H₂). In 2D they decouple, and gaps often open for one but not the other.
- **Two conventions, opposite names.** This page follows the photonic-crystal convention of Joannopoulos and of MPB, as above. Much of the waveguide, slab and grating literature uses the names the other way round, calling the field with E along the grooves “TE”, so a paper's “TE gap” may be this page's TM gap. Nothing about the physics differs; only the label does. For that reason every polarisation on this page is also written as “E along the rods” or “H along the rods”, in the menus, the chart legend and the field viewer, and that is the wording to compare against a paper. Check which field a paper means — usually from its figure or from the field component it plots — before you match a gap to one of ours.
- **N**: the plane waves are all (2N+1)² reciprocal-lattice vectors. More is slower but more accurate; raise it until the gap edges stop changing.
- **Bands** and **k points per leg**: how many bands and how finely the path Γ-X-M-Γ (square) or Γ-M-K-Γ (triangular) is sampled.
- **TE: 1/ε by**: for TE light the equation contains 1/ε. "Inverse of the ε matrix" (Ho, Chan and Soukoulis) converges faster across the sharp edge between materials; "Fourier series of 1/ε" is the direct alternative. They agree as N grows.

## How it works

The field is written as a sum of plane waves e^{i(k+G)·r}. For TM light the equation is Σ ε(G−G′) λ E(G′) = |k+G|² E(G) with λ = (ω/c)², solved through a Cholesky factor of the dielectric matrix; for TE light it is Σ η(G−G′) (k+G)·(k+G′) H(G′) = λ H(G). For a disc of radius r the Fourier components are ε(G) = (ε_in − ε_out) f · 2J₁(|G|r)/(|G|r), with f the filling fraction. The symmetric matrices are diagonalised with a Householder reduction and implicit QL iteration. A complete gap is a range where the top of band n lies below the bottom of band n+1 at every wave vector of the path; edges at other points inside the zone are possible, so treat the path as the standard check and not a proof.

## Worked example

Alumina rods (ε = 8.9) of radius 0.2 a in air, square lattice, TM light. With N = 13 (729 plane waves) the first gap runs from 0.3224 to 0.4425 c/a, midgap 0.3825, so Δω/ω = 31.4 %; with N = 9 the edges differ by less than 10⁻⁵. This is the well-known TM gap of this structure. If a = 500 nm, the gap covers wavelengths from about 1130 to 1551 nm (a/ω). There is no sizeable TE gap for these rods. Changing to the triangular lattice of air holes (radius 0.4 a, ε = 12 around them) gives a TE gap from 0.2453 to 0.4032 (48.7 %) between bands 1 and 2. For the 1D stack with ε = 9 and 2.25 and layers of equal optical thickness (layer 1 one third of a), the first gap at the zone edge lies between 0.1959 and 0.3041, centred on 1/(4 n d) = 0.25.

## How the maths was checked

An independent numpy and scipy plane-wave script gives the same six lowest bands to 10⁻⁹ in eight cases (square and triangular, TM and TE, both TE forms, symmetry and generic k). A uniform medium returns the folded light lines |k+G|/n exactly; the 1D plane-wave bands match the exact dispersion relation (to 7 × 10⁻⁶ at 81 plane waves) and a quarter-wave stack is centred correctly. The alumina-rod gap is converged between N = 9 and N = 13 to 10⁻⁵. The same structure can be simulated in the time domain with the photonic-crystal preset of the FDTD tool, where the gap appears as a stop band in the transmission.

## Limits

- Not MPB: no 3D crystals, no slabs with light cones, no anisotropic or dispersive materials, no supercells for defects and waveguides, no group velocity or band-by-band tracking of crossings.
- Gaps are found along the high-symmetry path only. Some structures have extrema off the path.
- Only circular discs on two lattices; for other shapes use a finite-difference method.
- Convergence is slow for high index contrast; check the first digits against a larger N.

## FAQs

**Why are my bands different from a paper's?** Papers often plot ωa/2πc against the same path; check the polarisation, the radius convention (r/a) and which medium is inside.

**What is Δω/ω?** The gap width divided by its midgap frequency, the usual way to compare gaps in different structures.

**What do the field patterns show?** For TM (E along the rods) the field is Ez; for TE (H along the rods) it is Hz. If a paper's labels look swapped against ours, it is using the waveguide convention: compare the field component, not the name. Modes just below a gap concentrate in the high-ε regions; those just above in the low-ε regions.

**Why two forms of 1/ε?** Because the product of a series with a discontinuous function converges slowly; the inverse of the ε matrix handles that edge better (Ho, Chan and Soukoulis 1990).
