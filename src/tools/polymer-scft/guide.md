---
name: Polymer SCFT
num: 4332
shelf: science
code: T2032
section: polymer-chemistry
title: "Polymer SCFT: diblock copolymer lamellae, ODT, structure factor and polymer brush height online"
summary: "Self-consistent field theory in one dimension: lamellae of an AB diblock copolymer melt (free energy, best period, profiles), the Leibler spinodal and structure factor, and the density profile and height of an end-grafted polymer brush."
seoTitle: "Polymer SCFT: diblock lamellae, spinodal and brush"
status: live
ads: true
order: 4332
icon: sliders
works: offline
updated: 2026-12-08
related: [polymer-molar-mass, copolymer-composition, glass-transition-calculator, rheology-analyser]
sources:
  - "Leibler, L. (1980), Theory of microphase separation in block copolymers, Macromolecules 13, 1602 (the spinodal and the structure factor). Matsen, M. W. and Schick, M. (1994), Stable and unstable phases of a diblock copolymer melt, Phys. Rev. Lett. 72, 2660."
  - "Matsen, M. W. (2002), The standard Gaussian model for block copolymer melts, J. Phys.: Condens. Matter 14, R21. Fredrickson, G. H. (2006), The Equilibrium Theory of Inhomogeneous Polymers, Oxford University Press. Arora, A. et al. (2016), Broadly accessible self-consistent field theory for block polymer materials discovery, Macromolecules 49, 4675 (the pseudo-spectral and Anderson-mixing method)."
  - "Milner, S. T., Witten, T. A. and Cates, M. E. (1988), Theory of the grafted polymer brush, Macromolecules 21, 2610. Semenov, A. N. (1985), Contribution to the theory of microphase layering in block-copolymer melts, Sov. Phys. JETP 61, 733."
  - "Checks: tests/research2/polymer-scft.mjs compares free energies and brush moments with an independent SciPy solution of the same equations. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Set chain" }
  - { icon: curve, label: "Solve" }
  - { icon: eye, label: "Profile" }
  - { icon: check, label: "Check" }
---

## What it does

Block copolymers are chains made of two (or more) different stretches joined end to end. Because the blocks dislike each other but cannot separate, they form tiny layers, cylinders or spheres a few tens of nanometres across. Self-consistent field theory (SCFT) is the standard way to predict this structure: each chain feels an average field made by all the others, and the field and the chains' density are solved until they agree. This tool solves it in one dimension, which is exactly right for **lamellae** and for a **polymer brush** at a wall.

For a symmetric or asymmetric AB diblock melt you give the A fraction f and the product χN of the Flory–Huggins interaction and chain length. It returns the monomer profiles across one period, the free energy per chain, the **best period** (the lowest free energy), the interface width, and the mean-field **order-disorder spinodal** of Leibler with the **structure factor** S(q) of the disordered melt. For a brush of end-grafted chains it gives the segment density, the mean and rms height and a comparison with the strong-stretching limit. To count the chains and their lengths, see [[polymer-molar-mass]]; for how monomers combine in the first place, [[copolymer-composition]]; for the thermal behaviour of the resulting material, [[glass-transition-calculator]].

## How to use it

1. Pick an example, or choose "AB diblock melt: lamellae" or "End-grafted brush".
2. For lamellae, set f and χN. Leave "Find the best period" ticked, or untick it and type your own period D.
3. For a brush, set the grafting density Σ, the excluded volume v and the box height.
4. Press Solve. Copy the numbers, save the profile or free-energy scan as CSV, or download a PNG, PDF or Word report.

## What each setting does

- **A fraction f**: the fraction of each chain that is block A. Results at f and 1 − f are mirror images.
- **χN**: segregation strength. The mean-field disordered melt becomes unstable at χN = 10.495 for f = 0.5.
- **Period D**: length of one A layer plus one B layer, in units of the chain's radius of gyration R_g.
- **Grid points M and contour steps**: the resolution along the layers and along the chain. More is slower and a little more exact.
- **Grafting density Σ = σR_g²**: chains per R_g² of wall area. **Excluded volume v**: how strongly segments repel each other in the brush.
- **Box height**: the brush must not reach the top of the box.

## The method

Chains are Gaussian (the standard model) and the melt is incompressible. The tool solves the modified diffusion equation for each block with Strang splitting in a cosine or sine basis (mirror planes at the centres of the layers), builds the densities, and updates the two exchange fields by simple mixing followed by Anderson mixing until the residual is below 10⁻⁷. It starts from a mild cosine profile and continues from a nearby χN so it does not fall onto the trivial uniform solution. The best period comes from a golden-section search on F(D). The brush is the same solver with a wall and one grafted end, and the spinodal comes from the Debye functions in the random-phase approximation.

## Worked example

With f = 0.5, χN = 12 and the best-period box on, the search finds D = 3.43 R_g and F = 2.952 kT per chain, below the disordered value χN f(1 − f) = 3. The first-harmonic amplitude of φ_A − f is 0.341. The spinodal (10.495 at q R_g = 1.9456, a period of 3.23 R_g) shows that χN = 12 is above the mean-field order-disorder transition; at χN = 9 the tool reports a disordered melt. At χN = 40 the best period grows to about 4.8 R_g, near the strong-segregation scaling D ∝ N^(2/3) (Semenov, 1985). These free energies agree with SciPy to 2 × 10⁻⁴ kT.

## Limits

This is a one-dimensional solution, so it cannot tell you whether lamellae are the stable phase (cylinders, gyroid and spheres are not computed), and fluctuations that shift the real ODT are ignored (mean-field). Gaussian chains, a single χ and equal segment sizes are assumed. The brush solver converges for weak to moderate stretching; at very strong stretching (v Σ above roughly 80) it may not converge, and then it says so. A brush at Ns = 400 differs from Ns = 200 by about 0.7 percent in height, so treat three digits as the limit.

## FAQs

**What is χN?** The Flory–Huggins parameter times the number of segments per chain. It sets how strongly the two blocks want to separate. Larger means sharper layers.

**Why is the period measured in R_g?** Because the theory is universal: once lengths are in R_g, only f and χN matter. Multiply by your own R_g to get nanometres.

**Does it predict the real ODT?** Only the mean-field one. Real melts of finite chains order at somewhat higher χN because of composition fluctuations.

**Is anything uploaded?** No. All of it runs in your browser and works offline once the page has loaded.
