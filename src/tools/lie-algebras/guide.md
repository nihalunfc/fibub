---
name: Lie algebras
num: 3336
shelf: science
code: T1313
section: pure-mathematics
title: "Lie algebra calculator: Cartan matrix, roots, dimensions, weights and tensor products for SU(n), SO(n), E8 and more"
summary: "Pick a simple Lie algebra (A to G, rank up to 8) and get its Cartan matrix, Dynkin diagram, roots, Weyl group order, representation dimensions, weight systems, tensor product decompositions, Casimir, index, reality and branching."
status: live
ads: true
order: 3336
icon: sigma
works: offline
updated: 2026-12-08
related: [group-explorer, wigner-symbols, point-group-finder, operator-algebra, matrix-calculator]
sources:
  - "Humphreys, J. E. (1972), Introduction to Lie Algebras and Representation Theory, Springer: roots, the Weyl dimension formula and Freudenthal's multiplicity formula (section 22.3). Slansky, R. (1981), Group theory for unified model building, Physics Reports 79, 1: names of representations and the index convention. Fuchs and Schweigert (1997), Symmetries, Lie Algebras and Representations, Cambridge University Press: tensor products by the Racah-Speiser / Klimyk formula."
  - "Checked against an independent Python implementation (sympy root data, exact fractions, orthogonal coordinates): 25 dimensions, 10 full weight systems and 15 tensor products including E6, F4 and G2; plus known results such as the E8 adjoint 248, SO(10) spinor 16, SU(5) 10 and 5-bar, 3 x 3-bar = 8 + 1, and the Weyl group orders of all the exceptional algebras (85 checks in tests/research2/lie-algebras.mjs)."
seoTitle: "Lie algebra calculator: roots, weights, tensor products"
flow:
  - { icon: pencil, label: "Algebra" }
  - { icon: sigma, label: "Weights" }
  - { icon: check, label: "Product" }
---

## What it does

Choose a simple Lie algebra and this page works out what physicists and mathematicians usually open LiE or LieART for: the **Cartan matrix**, the **Dynkin diagram**, the simple and positive roots, the **Weyl group order**, the **dimension** of any irreducible representation from its Dynkin labels, its **weight system** with multiplicities, **tensor product decompositions** such as 3 ⊗ 3̄ = 8 ⊕ 1 in SU(3), the quadratic **Casimir** and **Dynkin index**, the **conjugate** representation, and whether it is real, pseudoreal or complex. It also **branches** representations to regular subalgebras, for example 27 of E6 into SO(10) × U(1). All the series A, B, C, D and the exceptional algebras E6, E7, E8, F4 and G2 are covered up to rank 8, and names such as SU(3), SO(10), Sp(4) and E6 are accepted. Everything runs in your browser and nothing is sent anywhere. For the angular-momentum case see [[wigner-symbols]]; for finite groups try [[group-explorer]], and for exact matrices [[matrix-calculator]].

## How to use it

1. Type the algebra (SU(5), SO(10), Sp(4), E8, G2, or A4, D5 and so on) or pick an example.
2. Type the representations to multiply, separated by x. A representation is its dimension (`3`, `3bar`, `10`, `15'`) or its Dynkin labels (`1 0`, `0 1 0 0`). With one representation you get its properties; with two or more you also get the decomposition of the product.
3. Open the weight tables for the multiplicities, then choose a subalgebra to see the branching.
4. Copy the result or download the weights as CSV.

## What each part means

- **Dynkin labels**: a representation is fixed by one non-negative whole number per node of the diagram, its highest weight. In SU(3), `1 0` is the 3 and `0 1` is the 3-bar. Bourbaki numbering is used, and row i of the Cartan matrix is the simple root a_i in Dynkin labels (the convention of LiE and LieART).
- **Names**: the dimension, with a bar over one of a conjugate pair and primes to tell apart different representations of the same dimension (15 and 15' of SU(3)); the primed one has the larger Casimir.
- **Casimir**: (λ, λ + 2ρ) with long roots of squared length 2, so the adjoint has C₂ = 2h^∨ (60 for E8). **Dynkin index**: dim(R) C₂(R) / dim(G); the fundamental of SU(N) has index 1, the 8 of SU(3) has 6, the 10 has 15 (Slansky's normalisation). A switch in the form changes to the half normalisation that many papers use: the fundamental of SU(N) has index 1/2, C₂(adjoint) = h^∨, and every Casimir and index is exactly half (the E6 27 has index 3 instead of 6, the 78 has 12 instead of 24).
- **Reality**: real if an invariant symmetric form exists (the adjoint always), pseudoreal if it is antisymmetric (the 2 of SU(2)), complex if the conjugate is a different representation (the 3 of SU(3)).
- **Hypercharge**: for SU(5) → SU(3) × SU(2) × U(1) a Hypercharge Y column is added, with Q = T₃ + Y and the Georgi-Glashow assignment 5 = (3,1) at −1/3 plus (1,2) at +1/2. Then 10 = (3,2)₁/₆ + (3̄,1)₋₂/₃ + (1,1)₁, 5̄ holds the right-handed down antiquark (3̄,1)₁/₃ and the lepton doublet (1,2)₋₁/₂, and the 24 holds the X and Y bosons (3,2)₋₅/₆ and (3̄,2)₅/₆. The values are exact fractions, and Y adds up to zero over every representation, as a generator of SU(5) must.
- **Branching**: removing one node of the Dynkin diagram leaves a Levi subalgebra times U(1); removing a node of the extended diagram gives a maximal-rank subalgebra without U(1), such as E7 × SU(2) in E8. U(1) charges are whole numbers in the smallest normalisation, so only the relative values mean something. The principal SU(2) is also offered.

## Methods

Roots come from the Cartan matrix by the usual string rule. The dimension is the Weyl formula, the product over positive roots of (λ+ρ, α) / (ρ, α), in exact integers. Weight multiplicities use Freudenthal's recursion on the dominant weights, and the whole weight system is filled in by Weyl reflections. Tensor products use the Racah-Speiser (Klimyk) algorithm: add every weight of the smaller representation to the highest weight of the larger one, reflect into the dominant chamber with the sign of the reflection, and drop terms on a wall. Branching projects the weights onto the subalgebra's roots and removes irreducible pieces from the top, using their own weight systems.

## Worked example

In SU(3), 3 ⊗ 3̄ = 8 ⊕ 1 and 8 ⊗ 8 = 27 ⊕ 10 ⊕ 10̄ ⊕ 2·8 ⊕ 1. In SU(5), 5̄ ⊗ 10 = 5 ⊕ 45̄. In SO(10), 16 ⊗ 16 = 10 ⊕ 120 ⊕ 126. In E6, the 27 has Casimir 52/3 and index 6, and 27 ⊗ 27̄ = 1 ⊕ 78 ⊕ 650. The E8 adjoint has dimension 248, and its Weyl group has 696,729,600 elements. Each of these is checked against an independent calculation.

## Limits

- Only simple algebras: SO(4) is SU(2) × SU(2), so enter the factors separately. Direct sums, affine algebras and superalgebras are not covered.
- Branching covers regular subalgebras (Levi and maximal-rank) and the principal SU(2), not other embeddings such as SU(N) ⊃ SO(N) or the exotic maximal subalgebras.
- Very large representations are refused with a message: at most 4,000 dominant weights, 40,000 distinct weights for tensor products and branching.
- LiE and LieART also give Clebsch-Gordan coefficients, plethysms and Kazhdan-Lusztig data, which are not included.

## FAQs

**What are Dynkin labels?** The coefficients of the highest weight in the basis of fundamental weights. The trivial representation is all zeros.

**Why does B2 appear as C2 for Sp(4)?** Sp(4) and SO(5) are the same algebra with the two end nodes swapped; the page keeps your naming so the Dynkin labels match the textbooks for that name.

**Which E6 representation is the 27?** In Bourbaki numbering, `1 0 0 0 0 0`; its conjugate 27̄ is `0 0 0 0 0 1`.

**Why is the sum of dimensions shown?** As a self-check: the dimensions of the pieces must add up to the product of the dimensions.
