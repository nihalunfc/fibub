---
name: Continued fractions
num: 3435
shelf: science
code: T1368
section: pure-mathematics
title: "Continued fractions: expand any number, see convergents, the Stern-Brocot tree and the Gauss map (free)"
summary: "Turn a fraction, decimal, square root, pi or e into a continued fraction, watch the convergents close in on the number, walk the Stern-Brocot tree and Farey sequence, and see the Gauss-Kuzmin law and the Khinchin and Levy constants."
seoTitle: "Continued fraction calculator with convergents and tree"
status: live
ads: false
order: 3435
icon: sigma
works: offline
updated: 2026-12-07
related: [number-theory-toolkit, sequence-explorer, function-grapher, equation-atlas, recurrence-explorer, elliptic-curves, phyllotaxis, quadratic-forms, egyptian-fractions, pade-summation]
sources:
  - "Expansions, convergents and best approximations: Khinchin, Continued Fractions (Dover); Hardy and Wright, An Introduction to the Theory of Numbers, chapter 10. Lagrange's theorem on periodic square roots and Pell's equation from the convergents of sqrt(n): same chapter."
  - "Constants: Khinchin's constant 2.6854520010653064 and Levy's constant exp(pi^2/(12 ln 2)) = 3.2758229187218 (OEIS A002210 and A086702). Gauss-Kuzmin law log2(1 + 1/(m(m+2)))."
  - "Digits of pi, e, the golden ratio, square roots, cube root of 2 and ln 2 are computed in your browser with big integers, not typed in; the tool lists only the terms those digits can vouch for."
flow:
  - { icon: pencil, label: "Type number" }
  - { icon: sigma, label: "See terms" }
  - { icon: curve, label: "Convergents" }
  - { icon: check, label: "Check" }
---

## What it does

A continued fraction writes a number as a whole part plus one over (a whole number plus one over (a whole number plus ...)). The list of whole numbers [a₀; a₁, a₂, ...] is the number's address in the world of fractions. Cut the list short and you get a **convergent**, a fraction such as 22/7 or 355/113 that is the best approximation of its size: no other fraction with a smaller or equal bottom number is closer. That is why people have used it for calendars, gear ratios and music tuning for centuries.

This tool expands a fraction, a typed decimal, a square root, or one of π, e, the golden ratio, ∛2 and ln 2 (digits computed exactly in your browser). It lists the terms with the repeating cycle for square roots and the Pell equation solution, shows each convergent with its error and the number q² × error (always below 1 and about 1 divided by the next term), draws the convergents closing in from both sides on a number line, walks the Stern–Brocot tree and the Farey sequence, and shows the Gauss map, the Gauss–Kuzmin distribution of the terms and the Khinchin and Lévy constants. It cannot expand a number it does not know exactly (it works with the digits you give it, not a symbolic π), and for a typed decimal the later terms describe the finite decimal. Use it with [[number-theory-toolkit]] for the Euclidean algorithm and modular arithmetic behind it, [[sequence-explorer]] for the sequences of convergents, and [[recurrence-explorer]] for the Fibonacci recurrence of the golden ratio.

## How to use it

1. Type a number or pick an example. The terms appear at once as [a₀; a₁, a₂, ...].
2. In **Convergents**, drag "Zoom to convergent" to magnify the number line around the value. Blue dots (even convergents) lie below the number and orange ones (odd) above, alternating and shrinking.
3. In **Tree and Farey**, see the path of your fraction down the Stern–Brocot tree (the run lengths of its right and left turns are the terms) and slide the Farey order.
4. In **Gauss map**, see how the number's terms are distributed against the Gauss–Kuzmin law, and add 100 random numbers to see the law and the constants emerge.

## What each part shows

- **Terms to show** limits the list. The expansion of a fraction always ends; π, e and the others go on forever, so the tool shows as many as its digits support.
- **q² × error** below 1/2 means the fraction is a convergent (Legendre's test). A very small value means the next term is big.
- **Other form**: a finite expansion has two equal forms, [1; 2] and [1; 1, 1].
- **Khinchin's constant** 2.6854...: for almost every number the geometric mean of the terms tends to it. **Lévy's constant** 3.2758...: q_n to the power 1/n tends to it.

## Worked example

Type **415/93**. Euclid's algorithm gives 415 = 4 × 93 + 43, 93 = 2 × 43 + 7, 43 = 6 × 7 + 1, 7 = 7 × 1, so 415/93 = [4; 2, 6, 7]. The convergents are 4, 9/2, 58/13, 415/93. Now type **pi**: the terms are [3; 7, 15, 1, 292, ...] and the convergents 3, 22/7, 333/106, 355/113, 103993/33102. The error of 355/113 is 2.67 × 10⁻⁷, remarkable for a denominator of 113, because the next term is 292. For **√61** the period is 11 long and the convergent 1766319049/226153980 solves x² − 61y² = 1.

## Best approximation: convergent or semiconvergent?

The closest fraction with a denominator up to a limit is not always a convergent. Sometimes it is a **semiconvergent**, one of the in-between fractions (m p_k + p_(k-1)) / (m q_k + q_(k-1)). In code, `bestApprox(x, Q)` now returns `kind: 'convergent' | 'semiconvergent'` with the fraction. For pi with denominators up to 100 the true best is 311/99 (a semiconvergent, error 0.000179), while the last convergent that fits is 22/7 (error 0.00126). Up to 113 the best is the convergent 355/113. Pass `{ convergentsOnly: true }` to get only convergents (22/7 for Q = 100), which is what some textbooks call the best approximation. Legendre's test (a fraction within 1/(2q²) of x is a convergent) is checked here in both directions: 7/12 and 31/53 pass for log2(3/2), and 11/4 fails for pi.

## Broken and edge cases

- **3.14159 is not π**: it is the fraction 314159/100000, so the expansion ends and only the first few terms agree with π. The tool says how many terms the digits vouch for.
- **0.30000000000000004** (a computer's 0.1 + 0.2) produces a huge term: rounding noise.
- **A huge term** such as in 0.110001000000000000000001 shows a very good approximation (the idea behind Liouville numbers).
- **A fraction** has two equal expansions, and a **whole number** has just one term.

## FAQs

**Why is the golden ratio the worst case?** All its terms are 1, the smallest possible, so its convergents (ratios of Fibonacci numbers) improve as slowly as any can.

**Do the Khinchin and Lévy constants hold for π?** Nobody has proved it for π, e or any of the common constants. They hold for almost every number, which the random-number button lets you see.

**Is anything uploaded?** No. The big-integer arithmetic runs in your browser, and the page works offline once loaded.
