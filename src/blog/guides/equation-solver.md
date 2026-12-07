---
title: "How equations are solved: balancing, the discriminant and elimination"
seoTitle: "Balancing, the discriminant and elimination explained"
summary: "Why moving terms keeps an equation true, what the discriminant says about a quadratic's roots, and how elimination and Cramer's rule solve 2 or 3 equations."
tools: [equation-solver, fraction-calculator, matrix-calculator, polynomial-zeros]
updated: 2026-12-07
sources:
  - "Standard school algebra: solving linear equations, the quadratic formula and discriminant, elimination (Gauss-Jordan) and Cramer's rule. No outside rules or rates."
---

Most school equations fall into three families: linear (x on its own), quadratic (x²) and small systems of two or three equations with two or three letters. Each has a standard method, and the equation solver writes out every step of it. This article explains why those methods work. If your coefficients are awkward fractions, the [[fraction-calculator]] shows that arithmetic; for systems bigger than three, use the [[matrix-calculator]]; and for cubics and beyond, try [[polynomial-zeros]].

## What it is

An equation says two expressions are equal. **Solving** means finding the values of the letter that make it true.

**Linear equations: balancing.** Whatever you do to one side, you do to the other, and the two sides stay equal. The solver gathers everything on one side to get the form **a x + b = 0**, then x = −b ÷ a. If the x terms cancel, there are two special cases: a false statement such as 2 = 0 means **no solution**, and 0 = 0 means **every number works**.

**Quadratics: the discriminant.** Written as **a x² + b x + c = 0**, the roots are

**x = (−b ± √D) ÷ 2a, where D = b² − 4ac**

- **a, b, c** are the numbers in front of x², x and the constant.
- **D**, the **discriminant**, decides the kind of answer before you finish. D > 0 and a perfect square: two whole or fraction roots, and the quadratic factorises. D > 0 but not a perfect square: two irrational roots written as **surds** (square roots that do not simplify to whole numbers). D = 0: one repeated root. D < 0: no real roots, but two **complex** roots, using i = √−1.

**Systems: elimination and Cramer's rule.** With two unknowns you need two independent equations. **Elimination** adds or subtracts multiples of one equation from another until each letter stands alone. **Cramer's rule** uses **determinants**, a single number worked out from a square grid of coefficients: x = Dₓ ÷ D, where D comes from the coefficients and Dₓ is the same grid with the x column replaced by the right-hand numbers. If D = 0, the equations are parallel or repeated, and there is no single answer.

## How to use it

1. Type an equation in the box the way you would write it, using `^` for powers, or press one of the example buttons.
2. For a system, put each equation on its own line, up to three, with as many letters as equations.
3. For a system, choose **Elimination** or **Cramer's rule** under **Method for systems**.
4. Read the answer: exact fractions, surds with a decimal beside them, or complex roots.
5. Open **Show the working** to follow each step, then press **Copy result**.

## A worked example

**A linear equation.** 2(x + 4) = 5x − 7. Expanding gives 2x + 8 = 5x − 7. Moving everything left: −3x + 15 = 0, so −3x = −15 and **x = 5**. Check: both sides equal 18.

**A quadratic with surd roots.** A garden bed is x metres wide, and its shape leads to 2x² − 4x − 1 = 0. Here a = 2, b = −4, c = −1, so D = 16 + 8 = 24. That is positive but not a perfect square, and √24 = 2√6. The formula gives x = (4 ± 2√6) ÷ 4, which simplifies to **x = (2 ± √6) ÷ 2**: about **2.2247 m** or **−0.2247 m**. A width cannot be negative, so the bed is about 2.22 m wide.

**A system.** Three notebooks and two pens cost $16, and a notebook costs $2 more than a pen: 3x + 2y = 16 and x − y = 2. By Cramer's rule, D = 3 × (−1) − 2 × 1 = −5, Dₓ = 16 × (−1) − 2 × 2 = −20 and Dᵧ = 3 × 2 − 16 × 1 = −10. So **x = $4** a notebook and **y = $2** a pen.

**Complex roots.** x² + 4 = 0 has D = −16, so **x = ±2i**.

## Checked with the tools

Every answer above was run through the solver's own code (`src/lib/everyday/equation-solver.ts`) in Node with `solveText()`: x = 5 with the check value 18; D = 24, √24 = 2√6 and (2 ± √6) ÷ 2 ≈ 2.2247 and −0.2247; D = −5, Dₓ = −20, Dᵧ = −10 by Cramer's rule, and the same x = 4, y = 2 by elimination; and ±2i. While checking we fixed two display bugs: a quadratic with a negative x² term showed a negative denominator, and a surd root with no x term lost its ± sign in one step. Both are fixed.

The chart takes the two roots `solveText()` gave for the garden bed and puts them on the curve y = 2x² − 4x − 1, next to the curve for x² + 4, which never touches zero.

<!-- fig:roots -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The solver's roots of 2x² − 4x − 1 = 0, 2.2247 and -0.2247, sit where that curve crosses y = 0. The curve y = x² + 4 stays above zero, so its roots ±2i are complex." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where the curves cross zero: the real roots</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where the curves cross zero: the real roots</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="138.4" y2="138.4" style="stroke:var(--line)"/><text x="52" y="142.4" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="75.3" y2="75.3" style="stroke:var(--line)"/><text x="52" y="79.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="119" x2="119" y1="252" y2="256" style="stroke:var(--muted)"/><text x="119" y="269" text-anchor="middle" style="fill:var(--muted)">-1</text><line x1="241" x2="241" y1="252" y2="256" style="stroke:var(--muted)"/><text x="241" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="485" x2="485" y1="252" y2="256" style="stroke:var(--muted)"/><text x="485" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">x</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">y</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 81.6L70.2 93.9L82.4 105.8L94.6 117.2L106.8 128L119 138.4L131.2 148.2L143.4 157.6L155.6 166.4L167.8 174.7L180 182.6L192.2 189.9L204.4 196.7L216.6 203L228.8 208.8L241 214.1L253.2 218.9L265.4 223.2L277.6 227L289.8 230.3L302 233.1L314.2 235.3L326.4 237.1L338.6 238.4L350.8 239.1L363 239.4L375.2 239.1L387.4 238.4L399.6 237.1L411.8 235.3L424 233.1L436.2 230.3L448.4 227L460.6 223.2L472.8 218.9L485 214.1L497.2 208.8L509.4 203L521.6 196.7L533.8 189.9L546 182.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 122.6L70.2 126.3L82.4 129.7L94.6 132.8L106.8 135.7L119 138.4L131.2 140.8L143.4 142.9L155.6 144.8L167.8 146.5L180 147.8L192.2 149L204.4 149.9L216.6 150.5L228.8 150.9L241 151L253.2 150.9L265.4 150.5L277.6 149.9L289.8 149L302 147.8L314.2 146.5L326.4 144.8L338.6 142.9L350.8 140.8L363 138.4L375.2 135.7L387.4 132.8L399.6 129.7L411.8 126.3L424 122.6L436.2 118.7L448.4 114.5L460.6 110.1L472.8 105.4L485 100.5L497.2 95.3L509.4 89.9L521.6 84.2L533.8 78.3L546 72.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="512.4" cy="201.5" r="5" style="fill:var(--ink);opacity:1"/><circle cx="213.6" cy="201.5" r="5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">y = 2x² − 4x − 1</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="215.2" y="40" style="fill:var(--muted)">y = x² + 4</text><circle cx="302.2" cy="36" r="4" style="fill:var(--ink)"/><text x="313.2" y="40" style="fill:var(--muted)">Roots from the solver</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The garden-bed equation and the complex-roots example drawn as curves. The dots are the two roots solveText() gave (about 2.2247 and -0.2247), and they land exactly where the solid curve crosses zero. The dashed curve never reaches zero, so its roots (±2i) are not on the x-axis at all.</figcaption></figure>
<!-- /fig:roots -->

## Where it is used

- **Physics.** A ball thrown upward lands when height = 0, a quadratic in time; the negative root is thrown away, as with the garden bed.
- **Money.** Break-even points (cost = income) are linear equations; two price plans crossing is a 2-equation system.
- **Mixtures.** Blending two solutions to a target strength gives two equations: total amount and total substance.

## Common mistakes

- **Sign slips when moving terms.** A term changes sign when it crosses the = sign. Write the "move everything left" line out in full.
- **Using b instead of −b in the formula.** If b is −4, then −b is +4. Put brackets round negative values.
- **Rejecting a root without a reason.** Keep both roots until the real-world meaning rules one out, like a negative width.
- **Dividing both sides by x.** That loses the root x = 0. Move everything to one side and factor instead.

## Questions people ask

**Why does a quadratic have two answers?** A parabola can cross a straight line, including the x-axis, at two points. The ± in the formula gives both.

**Is elimination or Cramer's rule better?** They give the same answer. Elimination works even when there is no single solution, and it is faster by hand for three equations; Cramer's rule is neat for two.
