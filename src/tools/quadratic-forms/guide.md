---
name: Quadratic forms
num: 3977
shelf: science
code: T1677
section: pure-mathematics
title: "Quadratic forms: reduce ax² + bxy + cy², find the class number and see which primes a form represents (free)"
summary: "Type a binary quadratic form, watch Gauss reduction walk across the upper half-plane into the fundamental domain, count the class number h(D), and see which primes the form represents as lattice points on an ellipse."
seoTitle: "Binary quadratic forms: reduction and class number"
status: live
ads: false
order: 3977
icon: sigma
works: offline
updated: 2026-12-08
related: [number-theory-toolkit, continued-fractions, modular-forms, elliptic-curves, equation-atlas, conformal-maps, poincare-disk, lattice-packings]
sources:
  - "Gauss, Disquisitiones Arithmeticae (1801), articles 153-222: reduction, equivalence, composition. Reduced-form conditions as in Cox, Primes of the Form x^2 + ny^2 (2nd ed., 2013), chapter 1 and section 3 (class numbers, Euler's x^2 + 5y^2, composition)."
  - "Indefinite forms: Gauss-reduced forms 0 < b < sqrt(D), sqrt(D) - b < 2|a| < sqrt(D) + b and the cycle map rho, as in Buell, Binary Quadratic Forms (1989), chapter 3. Class numbers checked against published tables: h(-23) = 3, h(-47) = 5, h(-71) = 7, h(-84) = 4, h(-163) = 1; narrow class numbers h+(60) = 4, h+(65) = 2. Checked in tests/eqviz2/quadratic-forms.mjs."
flow:
  - { icon: pencil, label: "Type a form" }
  - { icon: curve, label: "Reduce it" }
  - { icon: check, label: "Class no." }
  - { icon: target, label: "Primes" }
---

## What it does

A **binary quadratic form** is an expression f(x, y) = ax² + bxy + cy² with whole-number coefficients. Whole-number versions of the questions "which numbers can f make?" and "when are two forms really the same form in disguise?" are among the oldest in number theory: Fermat asked which primes are x² + y², Euler which are x² + 5y², and Gauss turned the whole subject into a theory in 1801.

The key number is the **discriminant D = b² − 4ac**. Two forms are *equivalent* if a change of variables with whole numbers (determinant 1) turns one into the other, and equivalent forms make exactly the same numbers. For D < 0 each form is a point τ = (−b + i√|D|)/2a in the upper half-plane, and equivalence means the points are related by the modular group. **Gauss reduction** moves τ into the fundamental domain, and the number of reduced forms is the **class number h(D)**. For D > 0 the forms are indefinite, and reduction does not end in a single form but goes round a **cycle**. This tool draws both, lists them, and shows which primes the form represents as lattice points on the curve f(x, y) = n. For more number theory, see the [[number-theory-toolkit]], and for related lattices and continued fractions try [[continued-fractions]] and [[modular-forms]].

## How to use it

1. Pick an example or type whole numbers a, b and c. The discriminant and the kind of form appear straight away.
2. For D < 0, drag **Step** to see the reduction: the point moves by shifts and flips until it sits in the shaded fundamental domain. Dots are all the reduced forms of that D.
3. Read the **class number** and the table of reduced forms. For small class numbers a composition table shows how classes multiply.
4. Type a number **n** to see its integer solutions drawn as points on the curve f = n, and a list of the **primes** the form represents.
5. For D > 0, rings show the cycles of reduced forms.
6. Copy the result, or download an image, PDF, Word report or CSV.

## What each part means

- **Reduced** (D < 0): |b| ≤ a ≤ c, and b ≥ 0 when |b| = a or a = c. It is the unique nicest form of its class.
- **Class number h(D)**: how many classes of primitive forms there are. h = 1 means every form of that discriminant is equivalent, and one form makes all the numbers.
- **Primitive**: a, b and c share no common factor. Non-primitive forms are scaled copies and are not counted.
- **Cycle** (D > 0): reduced indefinite forms come in loops under the map ρ. Equivalent forms share a cycle.
- **Whole path / Close up**: the starting form often has a huge a, so its point sits near the real axis; Whole path zooms out to show it.

## Worked example

Take f = x² + 5y², with D = 0 − 20 = −20. Its reduced forms are (1, 0, 5) and (2, 2, 3), so **h(−20) = 2**. A prime p is x² + 5y² exactly when p = 5 or p ≡ 1 or 9 (mod 20): 5, 29, 41, 61, 89 below 100, and p = 2x² + 2xy + 3y² when p = 2 or p ≡ 3 or 7 (mod 20): 2, 3, 7, 23, 43, 47, 67, 83. So 29 = 3² + 5·2², while 23 = 2·1² + 2·1·(−3) + 3·3² = 2 − 6 + 27 (the tool lists the points). A bigger one: reduce (33, 47, 17), D = −35. It moves to (33, −19, 3), flips to (3, 19, 33), and shifts to **(3, 1, 3)**, a reduced form. Everything here was checked in Node.

## Where it breaks

- **Indefinite forms** (D > 0, not a square) have infinitely many equivalent reduced forms arranged in a cycle, so there is no single answer to "the reduced form". For D = 65 there are two cycles of 6 forms each; for D = 60 the class number is 2 but there are 4 cycles, because the fundamental unit 4 + √15 has norm +1.
- **A perfect-square D** (for example x² − y²) makes the form factor over the integers: nothing to reduce.
- **D mod 4 must be 0 or 1.** Other numbers cannot be discriminants (b² − 4ac is always 0 or 1 mod 4).
- **Non-primitive forms** (such as 2x² + 2y²) are scaled copies; they are left out of class counts.

## What it cannot do

It handles one form at a time with coefficients up to 100,000, finds representations by search (exact for D < 0, only inside |x|, |y| ≤ 80 for D > 0), and composes forms only for the table of small class groups. It does not compute genus characters or class groups of huge discriminants.

## FAQs

**What is the class number good for?** It measures how far the ring of integers of Q(√D) is from unique factorisation, and it tells you whether a form alone describes all the primes of a given type. When h(D) = 1 a congruence settles it; when h is bigger you need class field theory.

**Why is x² + x + 41 so special?** It has D = −163, the largest discriminant with class number 1 (the Heegner numbers 1, 2, 3, 7, 11, 19, 43, 67, 163), so it is prime for x = 0 to 39.

**Why does the point jump around the half-plane?** Reduction steps are the maps τ ↦ τ + k and τ ↦ −1/τ, which preserve equivalence and hyperbolic distance in the upper half-plane.

**Does it send my numbers anywhere?** No. Everything runs in your browser.
