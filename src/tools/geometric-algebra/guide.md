---
name: Geometric algebra
num: 4339
shelf: science
code: T2039
section: pure-mathematics
title: "Geometric algebra calculator: Clifford algebra, rotors, PGA and CGA online"
summary: "A free geometric (Clifford) algebra calculator for Cl(p,q,r): geometric, wedge and inner products, rotors, projective and conformal geometry, and Pauli and Dirac matrix forms."
seoTitle: "Geometric algebra calculator: Clifford, rotors, PGA, CGA"
status: live
ads: true
order: 4339
icon: sigma
works: offline
updated: 2026-12-08
related: [tensor-calculator, matrix-calculator, rotations-3d, quaternion-julia]
sources:
  - "Doran and Lasenby (2003), Geometric Algebra for Physicists, Cambridge University Press; Dorst, Fontijne and Mann (2007), Geometric Algebra for Computer Science, Morgan Kaufmann; Hestenes and Sobczyk (1984), Clifford Algebra to Geometric Calculus, Reidel."
  - "Gunn (2011), Geometric algebras for Euclidean geometry, arXiv:1101.4542: projective conventions. Pauli and Dirac (standard representation) matrices as in Peskin and Schroeder, An Introduction to Quantum Field Theory (1995). Drawings are fibub's own."
flow:
  - { icon: sigma, label: "Algebra" }
  - { icon: pencil, label: "Expression" }
  - { icon: check, label: "Result" }
  - { icon: table, label: "Matrix" }
---

## What it does

This is a calculator for geometric algebra, also called Clifford algebra: the language in which vectors, rotations, planes and spheres are all numbers you can multiply. It does the everyday jobs people open a Python Clifford or galgebra package for, without installing anything. You choose an algebra Cl(p, q, r) (p basis vectors that square to +1, q to −1, r to 0), type expressions, and get the answer as a sum of basis blades.

You get:

- the **geometric product**, the **wedge** (outer) product, the **inner** product and **left contraction**, the **reverse**, **dual** and **inverse** of any multivector, and **exp** of a bivector;
- **rotors and reflections**: rotate with R x R̃, reflect with −n x n, compose rotations by multiplying rotors; a rotor demo for 3D;
- **projective (PGA)** and **conformal (CGA)** geometry: points, planes, spheres, join, meet, distances and incidence;
- **matrix representations**: Pauli matrices for 3D space, Dirac gamma matrices for spacetime, and the real left-regular matrix for small algebras;
- every basis blade and, for up to three basis vectors, the full multiplication table.

Everything is a short line you can edit, copy and download. For general tensors see the [[tensor-calculator]], and to check results as rotation matrices see [[rotations-3d]] and the [[matrix-calculator]].

## How to use it

1. Pick an algebra (or your own Cl(p, q, r) with up to 6 basis vectors in all).
2. Pick an example, or type lines such as `a = 1e1 + 2e2` then `a * e2`. Basis blades are written e1, e12, e123; for PGA and CGA the extra vectors are named e0, ep and em.
3. Read the result, its parts by grade, the reverse, squared magnitude, inverse and dual.
4. Look at the matrix form, and for 3D try the rotor demo.

## What each setting does

- **p, q, r**: the signature. Cl(3,0) is ordinary space, Cl(1,3) is spacetime, Cl(0,2) the quaternions, Cl(3,0,1) projective 3D space, Cl(4,1) conformal 3D space.
- **`*`, `^`, `|`, `<<`**: geometric, wedge, inner (grade |r − s|) and left contraction.
- **`~a` and `!a`**: reverse and dual. In a metric with null vectors (PGA) the dual is the complement.
- **rotor(B, θ)**: exp(−B θ / 2) for the plane B. **join** and **meet**: the smallest object containing two, and their intersection.

## The method

A blade is a bitmask over the basis vectors, and the product of two basis blades is a sign times the blade of the symmetric difference: the sign counts the swaps needed to sort the vectors and multiplies in the metric for every vector that appears twice. A multivector is an array of 2^n coefficients, products are done blade by blade, and grades come from the number of bits. The inverse of a versor is its reverse divided by the scalar a ã; other multivectors are inverted by solving a x = 1. Exponentials use the scaled Taylor series. Conformal points are P = x + (x·x / 2) e∞ + e0 with e∞ = em + ep and e0 = (em − ep) / 2.

## Worked example

In Cl(3,0) take a = e1 + 2e2 + 3e3 and b = 4e1 − e2 + 2e3. The product is a b = 8 − 9e12 − 10e13 + 7e23: the scalar 8 is the dot product a·b, and the rest is the bivector a ∧ b. A rotor rotor(e12, π/2) turns e1 into e2 through R e1 R̃. In the Cl(4,1) conformal algebra the points (1, 2, 3) and (4, 6, 3) have inner product −12.5, which is −d²/2, so the distance is 5. In the Cl(2,0,1) plane the lines x = 2 and y = 3 meet in the point (2, 3).

These results match independent checks in numpy: the Pauli and Dirac matrix products of random multivectors, scipy rotations, and a matrix inverse.

## Limits

This is a calculator, not a symbolic package. It works with numbers, not symbols, handles up to 6 basis vectors (64 blades), and does not draw conformal objects in 3D or do symbolic simplification, differentiation (geometric calculus) or fast sparse algebras up to 10+ dimensions as the Python packages do. The projective algebras assume the standard conventions with points of grade n − 1; other books use a different convention (points as vectors), where join and meet are swapped. Dual conventions differ between books by a sign: here dual(a) = a I⁻¹.

## FAQs

**Why is the product of two vectors a scalar plus a bivector?** The geometric product of vectors a b = a·b + a∧b joins the dot product and the area element into one object that you can divide by.

**How do I get the cross product?** In 3D it is the dual of the wedge: dual(a ^ b), up to the orientation convention.

**Why does my expression say a name is not defined?** Give it a value on an earlier line, like `a = e1 + e2`.

**Is my data sent anywhere?** No. Everything runs in your browser and works offline.
