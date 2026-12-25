---
title: "KNbO₃ rod photonic crystal: the published band gap is the E-along-the-rods one"
summary: "A 2025 paper reports a 0.3784 to 0.4681 band gap for a square lattice of KNbO₃ rods. Plane-wave expansion reproduces it to within 1 % for one polarisation only, and the other has no gap there at all."
tools: [photonic-bands, fdtd-simulator, thin-film-coating, dielectric-function]
updated: 2026-12-08
sources:
  - "Zhang, S., Yang, F., Zhang, W., Zhao, W., Yang, L. and Li, H. (2025), Tuning Transmission Properties of Two-Dimensional Photonic Crystal Waveguides Using Functional Dielectric Cavities, Micromachines 16(5): 597, doi:10.3390/mi16050597. Licence CC BY 4.0 from Crossref; the MDPI page's own rights metadata says CC BY 3.0, which is the known MDPI metadata slip, so we take Crossref as authoritative (both checked 2026-12-08). Values used here: square lattice, lattice constant a = 10⁻⁷ m, KNbO₃ rods of radius 0.2a with ε = 6.2, air background ε = 1, reported TE gap ωa/2πc from 0.3784 to 0.4681 with a bandwidth of 0.09, and an operating point at ωa/2πc = 0.4174. The paper reports no retraction or correction in Crossref."
  - "Method and polarisation convention: Ho, Chan and Soukoulis (1990), Physical Review Letters 65: 3152; Joannopoulos, Johnson, Winn and Meade, Photonic Crystals: Molding the Flow of Light, 2nd edition (Princeton, 2008), chapter 5, where TM means the electric field along the rods."
paper:
  title: "Tuning Transmission Properties of Two-Dimensional Photonic Crystal Waveguides Using Functional Dielectric Cavities"
  authors: "Zhang S, Yang F, Zhang W, Zhao W, Yang L, Li H"
  journal: "Micromachines"
  year: 2025
  doi: "10.3390/mi16050597"
  url: "https://www.mdpi.com/2072-666X/16/5/597"
  licence: "CC BY 4.0"
  reviewed: true
---

A two-dimensional photonic crystal is described by a handful of numbers: the lattice, the radius of the rods as a fraction of the lattice spacing, and the permittivity inside and outside them. Those numbers fix the band structure completely, so any published band gap for a simple geometry can be recomputed from scratch — and it should match, because the physics has no free parameters left. A 2025 paper in *Micromachines* gives all of them for a square lattice of potassium niobate rods, so we put them into the [[photonic-bands]] tool. The gap comes back where the paper puts it, but only for one of the two polarisations, and the two communities do not use the same name for it. For the propagation side of the same design, see the [[fdtd-simulator]], and for layered mirrors the [[thin-film-coating]] simulator.

## The paper in brief

The authors study a two-dimensional photonic crystal waveguide and ask what happens when four extra, larger rods of a "functional" dielectric are inserted beside the guide. The host crystal is a **square lattice** with lattice constant a = 10⁻⁷ m (100 nm) of **KNbO₃ rods** of radius **0.2a** and permittivity **ε = 6.2**, sitting in **air**. Into that they put a line defect, and then the four cavity rods of radius 0.4a.

Their reported photonic band gap is **ωa/2πc from 0.3784 to 0.4681**, a bandwidth of 0.09, which they label **TE**. They then work at a normalised frequency of 0.4174, inside that gap, and show how the inserted rods change transmission through the guide.

## Checked with the tools

**The units, stated plainly.** Everything on the frequency axis here is the dimensionless combination **ωa/2πc**, which is the same thing as **a/λ**: the lattice spacing measured in vacuum wavelengths. We fed in a radius as a fraction of a (dimensionless), two permittivities (dimensionless) and nothing else, and the plane-wave expansion gives back dimensionless frequencies. Only at the very end does a lattice constant in nanometres turn them into wavelengths. Getting that one conversion the wrong way round is how a design moves by a factor of several.

**The gap reproduces — in TM.** With the paper's own geometry, the tool's plane-wave expansion gives a complete gap between the first and second bands running from **0.3793 to 0.4643** for the polarisation whose **electric field points along the rods**. The paper's edges are 0.3784 and 0.4681. The lower edge agrees to **0.23 %** and the upper to **0.82 %**; the widths are 0.0850 against 0.0897.

That is not a convergence artefact. With 121, 225 and 361 plane waves the tool gives the same gap to four decimal places (0.3793 to 0.4643 every time), so the 0.8 % on the upper edge is a difference between two solvers — the paper used a finite-element supercell in COMSOL, which treats the rod boundary differently — not a question of basis size.

<!-- fig:bands -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The five lowest photonic bands of a square lattice of rods of radius 0.2a and permittivity 6.2 in air, for the polarisation with the electric field along the rods. A complete gap runs from 0.379 to 0.464." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Square lattice of KNbO₃ rods: bands for E along the rods</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Square lattice of KNbO₃ rods: bands for E along the rods</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.8" y2="194.8" style="stroke:var(--line)"/><text x="52" y="198.8" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="135.6" y2="135.6" style="stroke:var(--line)"/><text x="52" y="139.6" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="76.4" y2="76.4" style="stroke:var(--line)"/><text x="52" y="80.4" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">Γ</text><line x1="200.9" x2="200.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="200.9" y="271" text-anchor="middle" style="fill:var(--muted)">X</text><line x1="343.9" x2="343.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="343.9" y="271" text-anchor="middle" style="fill:var(--muted)">M</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">Γ</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Wave vector along Γ – X – M – Γ</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Frequency ωa/2πc</text><line x1="58" x2="546" y1="142" y2="142" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="137" text-anchor="end" style="fill:var(--muted)">paper 0.3784</text><line x1="58" x2="546" y1="115.4" y2="115.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="110.4" text-anchor="end" style="fill:var(--muted)">paper 0.4681</text><path d="M58 254L64 66.3L69.9 39.2L75.9 39.2L81.8 -26.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 249.2L64 66.5L69.9 39.2L75.9 39.1L81.8 -26.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 244.4L64 67.1L69.9 39.2L75.9 38.8L81.8 -26.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 239.6L64 68.1L69.9 39.1L75.9 38.3L81.8 -26.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 234.9L64 69.4L69.9 39L75.9 37.6L81.8 -27.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The five lowest bands of the paper’s own geometry, worked out with the Photonic bands tool’s plane-wave expansion for the polarisation whose electric field runs along the rods. The dashed lines are the gap edges the paper reports; the tool puts them at 0.3793 and 0.4643.</figcaption></figure>
<!-- /fig:bands -->

**The other polarisation has no gap there at all.** For the polarisation with the **magnetic field along the rods**, the first two bands overlap everywhere on the Γ–X–M–Γ path: band 1 reaches 0.931 while band 2 starts at 0.019, so there is no complete gap anywhere, let alone between 0.38 and 0.47. The lowest complete gap the tool finds for that polarisation is a sliver less than 1 % wide between bands 4 and 5 near ωa/2πc = 0.93, nowhere near the paper's numbers. (Slivers that narrow depend on how finely the Γ–X–M–Γ path is sampled, so we quote no width for them; the 20 % gap below does not move at all.)

This is the naming clash, and it is worth stating plainly because it bites constantly. In the textbook convention used by fibub and by *Photonic Crystals* (Joannopoulos and colleagues), **TM** means **E along the rods** and **TE** means **H along the rods**. A large body of work — much of it on exactly this kind of rod lattice — uses **TE** for the field along the rods instead, because in that community the "transverse" plane is chosen differently. The paper's "TE" is fibub's "TM". Dielectric rods in air open their first gap for **E along the rods** and generally not for the other polarisation, so the physics says which one the paper computed, regardless of the label.

| Quantity | Paper (labelled TE) | fibub, TM (E along the rods) | fibub, TE (H along the rods) |
|---|---|---|---|
| Lower gap edge, ωa/2πc | 0.3784 | **0.3793** | no gap |
| Upper gap edge, ωa/2πc | 0.4681 | **0.4643** | no gap |
| Gap width | 0.09 | 0.0850 | — |
| Gap over mid-gap | 21.2 % | 20.15 % | — |
| First complete gap elsewhere | — | a sliver under 1 % near 0.85 | a sliver under 1 % near 0.93 |

**What 100 nm means.** The paper states a lattice constant of 10⁻⁷ m. Put that in and the gap sits at vacuum wavelengths of **215.4 to 263.7 nm**, with the stated operating point at 0.4174 landing at **239.6 nm**. That is the **ultraviolet**, not the visible or the telecom band, and it is well short of where potassium niobate is transparent. The scaling is one division, and it runs the other way just as easily: to centre the same gap on 1550 nm the lattice constant has to be **653.7 nm**, and the gap then covers 1408 to 1724 nm. Nothing about the band structure changes — photonic crystals scale exactly — so the design is fine; only the stated spacing puts it in the wrong part of the spectrum.

**An extension the paper does not report.** Because the whole band structure is cheap to recompute, the gap can be followed as the rods grow. With ε = 6.2 the first complete gap **opens near r/a = 0.12**, is **widest near r/a = 0.23** at **21.7 % of the mid-gap frequency**, and has all but **closed by r/a = 0.40**, where only 1.6 % is left. The paper's 0.2 sits on the rising side of that curve: three hundredths more radius would buy a wider gap and move both edges down.

<!-- fig:gapmap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Upper and lower edges of the first complete gap against rod radius. The gap opens near r/a = 0.12, is widest near 0.23 and closes near 0.40." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where the gap lives as the rods grow</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where the gap lives as the rods grow</text><line x1="58" x2="546" y1="245.4" y2="245.4" style="stroke:var(--line)"/><text x="52" y="249.4" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="546" y1="201" y2="201" style="stroke:var(--line)"/><text x="52" y="205" text-anchor="end" style="fill:var(--muted)">0.35</text><line x1="58" x2="546" y1="156.6" y2="156.6" style="stroke:var(--line)"/><text x="52" y="160.6" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="112.2" y2="112.2" style="stroke:var(--line)"/><text x="52" y="116.2" text-anchor="end" style="fill:var(--muted)">0.45</text><line x1="58" x2="546" y1="67.8" y2="67.8" style="stroke:var(--line)"/><text x="52" y="71.8" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="215.4" x2="215.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="215.4" y="289" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="372.8" x2="372.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="372.8" y="289" text-anchor="middle" style="fill:var(--muted)">0.3</text><line x1="530.3" x2="530.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="530.3" y="289" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Rod radius r / a</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Frequency ωa/2πc</text><line x1="215.4" x2="215.4" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="219.4" y="62" text-anchor="start" style="fill:var(--muted)">paper</text><path d="M89.5 71.8L105.2 73.4L121 75.4L136.7 77.9L152.5 81L168.2 84.6L183.9 88.9L199.7 93.9L215.4 99.5L231.2 105.7L246.9 112.4L262.6 119.6L278.4 127.2L294.1 135.1L309.9 143.1L325.6 151.3L341.4 159.6L357.1 167.8L372.8 175.9L388.6 183.9L404.3 191.8L420.1 199.6L435.8 207.1L451.5 214.5L467.3 221.7L483 228.7L498.8 235.5L514.5 242.1L530.3 248.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M89.5 80.3L105.2 96.3L121 110.8L136.7 124L152.5 136.1L168.2 147.2L183.9 157.3L199.7 166.5L215.4 175L231.2 182.7L246.9 189.8L262.6 196.4L278.4 202.4L294.1 208L309.9 213.1L325.6 217.8L341.4 222.1L357.1 226.1L372.8 229.7L388.6 233.1L404.3 236.2L420.1 239L435.8 241.6L451.5 243.9L467.3 246L483 247.9L498.8 249.7L514.5 251.2L530.3 252.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Top of the gap</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Bottom of the gap</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The first complete gap’s edges as the rods grow, for the same permittivity of 6.2. The paper’s r/a = 0.2 sits on the rising side: the widest gap for this material is near r/a = 0.23.</figcaption></figure>
<!-- /fig:gapmap -->

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/knbo3-rod-photonic-crystal-band-gap-polarisation.mjs` in fibub's public code. It calls `bandPath`, `findGaps` and `gapMap` from `src/lib/sci/photonic-bands.ts`, the maths behind the [[photonic-bands]] tool: a plane-wave expansion with the inverse-dielectric-matrix treatment for the in-plane polarisation, with the disc's Fourier coefficients from a Bessel function.

Every input — square lattice, r = 0.2a, ε = 6.2 inside, 1 outside, a = 100 nm — is the paper's. The gap-against-radius sweep uses 169 plane waves for speed and the band structure 121; the convergence check above confirms the gap edges do not move. The second chart's radius range and the choice of five bands are **ours**. No figure or table from the paper is reproduced.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/photonic-bands.mjs` on every change to fibub, and `tests/research2/photonic-bands.mjs` checks the solver itself against an independent numpy and scipy plane-wave script to 1e-9 and against the exact one-dimensional stack dispersion relation. The per-tool file pins published gaps:

- Alumina-like rods of radius 0.252a with ε = 12.96 in air must give a gap-to-mid-gap ratio of 35.29 % on a square lattice, 17.04 % for the second gap and 41.65 % on a triangular lattice.
- Silicon rods (ε = 11.9) of radius 0.2a on a triangular lattice must give a gap from about 0.28 to 0.45.
- New with this article: the paper's own geometry — square lattice, r = 0.2a, ε = 6.2 in air — must give a gap from 0.3793 to 0.4643 for E along the rods, and **no** complete gap between the first two bands for the other polarisation; and the gap must be absent at r/a = 0.11 and present at r/a = 0.12, which pins the lower edge of the gap's existence window.

## Check it yourself

On the [[photonic-bands]] page, in the *Structure* card:

1. Set *Lattice* to **Square**, *Radius r (units of a)* to **0.2**, *ε inside the discs* to **6.2** and *ε outside (background)* to **1**.
2. Set *Polarisation* to **TM and TE**, *Plane waves: N* to **7**, *Bands* to **6** and *k points per leg* to **24**.
3. Type **100** into *Lattice constant a (nm, optional)* and press **Compute**.
4. The result lists a complete TM gap from about **0.379 to 0.464** (a gap-to-mid-gap ratio near **20 %**), with the wavelengths **215 to 264 nm** beside it, and **no** TM/TE gap between bands 1 and 2 for TE.
5. Switch *Polarisation* to **TE (H along the rods)** and press **Compute** again: the first two bands overlap and no gap is reported in that range.
6. Now press **Make the gap map**. The map shows the gap opening near r/a = 0.12 and closing near 0.40, with its widest point near 0.23.
7. Put **654** in *Lattice constant a (nm, optional)* and compute once more: the same dimensionless gap now reads about **1408 to 1724 nm**.

## What researchers can use it for

- **Settle a polarisation label** before trusting a published gap: compute both, and the one that has a gap is the one the authors meant.
- **Reproduce a design from a paper's four numbers** (lattice, r/a, two permittivities) in a browser, in seconds, before committing to a full-wave simulation in the [[fdtd-simulator]].
- **Check the scale**: turn a dimensionless gap into nanometres with the lattice constant, and back, so a design lands in the band you need rather than in the ultraviolet.
- **Pick a radius on purpose** with the gap map, instead of inheriting 0.2a from an earlier paper.
- **Compare two solvers honestly**: run the plane-wave expansion at several basis sizes first, so a difference against a finite-element result is attributed to the method, not to convergence.
- **Teach the scale invariance** of Maxwell's equations: the same band diagram serves microwaves and the ultraviolet, with only a multiplication by the lattice constant between them.

## The fine print

- This is a recomputation of a published band gap from the paper's own stated geometry. We did not simulate the line defect, the four inserted cavity rods, or any transmission spectrum, and nothing here tests the paper's conclusions about the cavity.
- Permittivity is taken as a constant 6.2, with no dispersion, absorption or anisotropy — which is what the paper states. Real potassium niobate is birefringent and its permittivity depends on wavelength, so a design meant to be built needs material data from a source such as the [[dielectric-function]] tool.
- The remark about the ultraviolet is arithmetic on the paper's own stated lattice constant, not a claim about any measurement. It is possible that 10⁻⁷ m is a typo for a larger spacing.
- Plane-wave expansion assumes rods infinitely long and perfectly periodic, so it says nothing about out-of-plane losses in a real slab.
