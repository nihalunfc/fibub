---
title: "A 2022 boundary-value test problem is Bessel's equation: the closed form and how accurate the method was"
summary: "A MATEC paper tests its non-orthogonal basis method on x y'' + y' + x y = 0 on [1, 12] and reports an error under 1e-3 with 32 unknowns. The problem has a closed form in J0 and Y0; fibub's Chebyshev solver reaches 1e-3 with 15 unknowns and 1e-11 with 43."
tools: [chebyshev-solver, special-functions, numerical-methods, ode-solver]
updated: 2026-12-08
sources:
  - "Bakulin, V. and Revenko, V. (2022), Computational method for solving boundary value problems of mechanics deformable body using non-orthogonal functions, MATEC Web of Conferences 362: 01002, doi:10.1051/matecconf/202236201002. Licence: 'This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0', quoted from the article PDF, checked 2026-12-08. Values used here: the test problem of its section 4, x y'' + y' + x y = 0 on [l1, l2] = [1, 12] with y(l1) = 3 and y(l2) = 5; the basis sizes N = 10 and N = 16 with M = 2 N K unknowns and K = 2; and the statement that at N = 16 the approximate solution agrees with the exact solution to better than 1e-3. The paper prints no error table and no formula for its 'accurate solution'."
  - "Bessel's equation of order zero and its solutions J0 and Y0: Abramowitz, M. and Stegun, I. A. (1964), Handbook of Mathematical Functions, chapter 9, as implemented in fibub's src/lib/sci/special-functions.ts."
paper:
  title: "Computational method for solving boundary value problems of mechanics deformable body using non-orthogonal functions"
  authors: "Bakulin V, Revenko V"
  journal: "MATEC Web of Conferences"
  year: 2022
  doi: "10.1051/matecconf/202236201002"
  url: "https://www.matec-conferences.org/articles/matecconf/pdf/2022/09/matecconf_cmmass2021_01002.pdf"
  licence: "CC BY 4.0"
  reviewed: true
---

When a paper proposes a new way to solve boundary-value problems, it has to show the method works, and the usual way is to run it on a problem whose answer is already known. A 2022 paper in *MATEC Web of Conferences* does that with the equation `x y'' + y' + x y = 0` on the interval from 1 to 12, with y fixed at 3 at the left end and 5 at the right. It draws its answer next to an "accurate solution" in a figure and says that with N = 16 the two agree to better than 1e-3. It never writes the accurate solution down, and it prints no error table. That equation is Bessel's equation of order zero, so the exact answer is a combination of **J0** and **Y0** that can be written in one line, and the [[chebyshev-solver]] can hit it to eleven decimal places. This article writes down the closed form, measures how many unknowns the answer really needs, and extends the problem to the eigenvalues the paper has no formula for. The Bessel functions themselves come from [[special-functions]], and the same problem is a good first exercise in [[numerical-methods]] or the [[ode-solver]].

## The paper in brief

The authors want to solve boundary-value problems of deformable-body mechanics (their main target is a long rectangular plate under edge loads) with a basis of **non-orthogonal functions** rather than the orthogonal series usually used. Non-orthogonal bases can describe a solution with fewer terms, at the cost of a badly conditioned system to solve.

To test the machinery on something small, section 4 of the paper takes the two-point problem above. Its basis uses N functions of order K, giving M = 2 N K unknowns; with K = 2 that is 20 unknowns at N = 10 and 32 at N = 16. The paper's figure shows both against an exact curve, and the text says the N = 16 answer is within 1e-3.

The paper is honest that this is only a demonstration. What it leaves out is anything a later reader could check: the exact solution's formula, the error at each N, and what "the error" means (at a point, on average, or at worst).

## Checked with the tools

**Step 1: the closed form.** Multiply the equation by x and it is `x² y'' + x y' + x² y = 0`, which is Bessel's equation of order zero. So every solution is `y = c1 J0(x) + c2 Y0(x)`. Fitting the two end values with fibub's `besselJ` and `besselY` gives

**y(x) = 6.3264434639 J0(x) − 20.8593159653 Y0(x)**

and that formula returns exactly 3 at x = 1 and exactly 5 at x = 12. It is the curve the paper drew but did not print.

**Step 2: the Chebyshev solver lands on it.** Typing the equation and the two end values into the solver's boundary-value mode, its adaptive search settles on **65 Chebyshev points** (a series of degree 42) and reports a relative residual of 3.4e-9. Measured against the Bessel formula above, its largest error anywhere on [1, 12] is **1.4e-11**. Two completely different routes — a closed form built from Bessel functions, and collocation on Chebyshev points — agree to eleven places, which is what makes either of them usable as a reference afterwards.

<!-- fig:solution -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The solution of x y'' + y' + x y = 0 on [1, 12] with y(1) = 3 and y(12) = 5, from the Chebyshev solver and from the closed-form combination of J0 and Y0. The two agree to 1e-11, and the dashed lines mark the four interior zeros." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The paper's test problem, solved to machine precision</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The paper's test problem, solved to machine precision</text><line x1="58" x2="546" y1="232.8" y2="232.8" style="stroke:var(--line)"/><text x="52" y="236.8" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">-5</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="88.5" y2="88.5" style="stroke:var(--line)"/><text x="52" y="92.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="102.4" x2="102.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="102.4" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="191.1" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="279.8" x2="279.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="279.8" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="368.5" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="457.3" x2="457.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="457.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">x</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">y(x)</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="65.5" x2="65.5" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="202.2" x2="202.2" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="341" x2="341" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="480.2" x2="480.2" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 107.7L62.4 125.3L66.9 141.5L71.3 156.3L75.7 169.9L80.2 182.2L84.6 193.2L89.1 203L93.5 211.7L97.9 219.1L102.4 225.4L106.8 230.4L111.2 234.3L115.7 237.1L120.1 238.8L124.5 239.5L129 239L133.4 237.6L137.9 235.3L142.3 232.1L146.7 228L151.2 223.2L155.6 217.7L160 211.5L164.5 204.8L168.9 197.6L173.3 190.1L177.8 182.1L182.2 174L186.7 165.7L191.1 157.3L195.5 149L200 140.7L204.4 132.5L208.8 124.6L213.3 117L217.7 109.8L222.1 102.9L226.6 96.6L231 90.7L235.5 85.5L239.9 80.8L244.3 76.8L248.8 73.5L253.2 70.8L257.6 68.9L262.1 67.6L266.5 67.1L270.9 67.2L275.4 68.1L279.8 69.6L284.3 71.7L288.7 74.5L293.1 77.8L297.6 81.6L302 86L306.4 90.8L310.9 95.9L315.3 101.4L319.7 107.1L324.2 113.1L328.6 119.2L333.1 125.4L337.5 131.6L341.9 137.8L346.4 143.9L350.8 149.8L355.2 155.6L359.7 161L364.1 166.2L368.5 171L373 175.4L377.4 179.3L381.9 182.8L386.3 185.8L390.7 188.2L395.2 190.1L399.6 191.5L404 192.3L408.5 192.5L412.9 192.2L417.3 191.3L421.8 189.9L426.2 188L430.7 185.6L435.1 182.7L439.5 179.4L444 175.7L448.4 171.7L452.8 167.3L457.3 162.7L461.7 157.9L466.1 152.9L470.6 147.8L475 142.6L479.5 137.4L483.9 132.3L488.3 127.2L492.8 122.3L497.2 117.6L501.6 113.1L506.1 108.9L510.5 105L514.9 101.4L519.4 98.3L523.8 95.5L528.3 93.2L532.7 91.3L537.1 89.9L541.6 88.9L546 88.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="107.7" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="80.2" cy="182.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="102.4" cy="225.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="124.5" cy="239.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="146.7" cy="228" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="168.9" cy="197.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="191.1" cy="157.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="213.3" cy="117" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="235.5" cy="85.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="257.6" cy="68.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="279.8" cy="69.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="86" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="324.2" cy="113.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="346.4" cy="143.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="368.5" cy="171" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="390.7" cy="188.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="412.9" cy="192.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="435.1" cy="182.7" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="457.3" cy="162.7" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="479.5" cy="137.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="501.6" cy="113.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="523.8" cy="95.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="88.5" r="3" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Chebyshev</text><circle cx="153.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="164.8" y="40" style="fill:var(--muted)">J0, Y0 exact</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper's test problem solved by the Chebyshev solver (line) and by the closed-form combination of the Bessel functions J0 and Y0 (dots). The dashed lines mark the four interior zeros, which both routes put at the same four places.</figcaption></figure>
<!-- /fig:solution -->

The solution is not a gentle curve. It swings between **−10.696 at x = 2.509** and **+7.227 at x = 5.728**, and crosses zero four times inside the interval, at **1.16866, 4.25014, 7.37984 and 10.51648**. The tool's own root finder (which works on the Chebyshev coefficients) and a bisection on the Bessel formula put all four zeros at the same five decimal places. A method that gets the two end values right can still miss a curve that does this, which is exactly why the paper needed a test problem with structure in it.

**Step 3: how many unknowns the job takes.** With the exact answer in hand, we can measure what the paper could only assert. Solving by collocation at n + 1 Chebyshev points — so n + 1 unknowns, the same bookkeeping as the paper's M — the largest error anywhere in the interval falls like this:

| Unknowns | Largest error |
|---|---|
| 9 | 0.47 |
| 13 | 3.8e-3 |
| 15 | 8.3e-4 |
| 21 | 1.6e-5 |
| 33 | 7.8e-9 |
| 49 | 4.9e-13 |

<!-- fig:accuracy -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Largest error of the Chebyshev collocation solution against the exact Bessel combination, as the number of unknowns grows. The error passes 1e-3 at 15 unknowns and reaches about 1e-8 at the 32 unknowns the paper used." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many unknowns the answer needs</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many unknowns the answer needs</text><line x1="58" x2="546" y1="46.4" y2="46.4" style="stroke:var(--line)"/><text x="52" y="50.4" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="75.3" y2="75.3" style="stroke:var(--line)"/><text x="52" y="79.3" text-anchor="end" style="fill:var(--muted)">1e-2</text><line x1="58" x2="546" y1="104.1" y2="104.1" style="stroke:var(--line)"/><text x="52" y="108.1" text-anchor="end" style="fill:var(--muted)">1e-4</text><line x1="58" x2="546" y1="133" y2="133" style="stroke:var(--line)"/><text x="52" y="137" text-anchor="end" style="fill:var(--muted)">1e-6</text><line x1="58" x2="546" y1="161.9" y2="161.9" style="stroke:var(--line)"/><text x="52" y="165.9" text-anchor="end" style="fill:var(--muted)">1e-8</text><line x1="58" x2="546" y1="190.7" y2="190.7" style="stroke:var(--line)"/><text x="52" y="194.7" text-anchor="end" style="fill:var(--muted)">1e-10</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">1e-12</text><line x1="112.2" x2="112.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="112.2" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="329.1" x2="329.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="329.1" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="437.6" x2="437.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="437.6" y="251" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Unknowns (Chebyshev points)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Largest error</text><line x1="58" x2="546" y1="89.7" y2="89.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="84.7" text-anchor="end" style="fill:var(--muted)">the paper's stated 1e-3</text><line x1="350.8" x2="350.8" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="346.8" y="44" text-anchor="end" style="fill:var(--muted)">the paper's 32 unknowns</text><path d="M58 33.6L79.7 35L101.4 51.1L123.1 70.7L144.8 81.4L155.6 86.8L166.4 90.9L188.1 99.6L231.5 115.5L274.9 131.7L318.3 147.7L361.6 163.4L448.4 194.7L535.2 224.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Largest error of the Chebyshev collocation solution against the exact answer, as the number of unknowns grows. The paper reports an error under 1e-3 with 32 unknowns; Chebyshev collocation passes that mark with 15, and reaches 1.4e-8 with 32.</figcaption></figure>
<!-- /fig:accuracy -->

Reading the paper's claim strictly — error below 1e-3 — Chebyshev collocation first achieves it at **15 unknowns**. The paper's N = 16 case carries **32 unknowns** (M = 2 N K with K = 2), and at 32 unknowns Chebyshev collocation is at **1.4e-8**, five orders of magnitude better than the stated 1e-3. Even reading the paper's N as the number of unknowns rather than M, 16 unknowns gives 2.1e-4 by this route. So the paper's own test problem does not show that its basis is economical; a textbook spectral method is between one and five orders of magnitude more accurate at the same count. That is not a criticism of non-orthogonal bases for plates, which is what the paper is really about — but it does mean the demonstration cannot support a claim about efficiency, and a reader cannot tell from the paper which of the two readings of N was meant.

**Step 4: an extension with no closed form in the paper.** The same operator has a natural eigenvalue problem: `−(x y')' = λ x y` with y = 0 at both ends. Its exact eigenvalues are λ = k², where k solves the Bessel cross-product `J0(k) Y0(12k) − Y0(k) J0(12k) = 0`. The tool's Sturm–Liouville mode finds the first six without being told any of that:

| n | Tool's λ | Exact λ = k² | Relative difference |
|---|---|---|---|
| 1 | 0.07258160351 | 0.07258160351 | 1e-13 |
| 2 | 0.3130596344 | 0.3130596344 | 1e-14 |
| 3 | 0.7186042425 | 0.7186042425 | 2e-14 |
| 4 | 1.288170707 | 1.288170707 | 1e-14 |
| 5 | 2.021350136 | 2.021350136 | 5e-15 |
| 6 | 2.91794733 | 2.91794733 | 3e-15 |

No eigenvalue was flagged as spurious, and the tool's own convergence check (the same values on a grid half again as large) passed for all of them. The crude guess you would make by treating the interval as a plain string, (n π / 11)², gives 0.0816, 0.3263, 0.7341, 1.3051, 2.0392 and 2.9364 — 12 % high for the first mode and 0.6 % high by the sixth, because the weight x makes the problem stiffer near the left end. That difference is the whole content of the Bessel part of the problem, and it is a cleaner test of a method than an unlabelled error bound.

| Check | Paper | Tool |
|---|---|---|
| Exact solution of the test problem | drawn, not printed | 6.3264434639 J0(x) − 20.8593159653 Y0(x) |
| Accuracy at the paper's 32 unknowns | "better than 1e-3" | 1.4e-8 by Chebyshev collocation |
| Unknowns needed for 1e-3 | 32 (N = 16, M = 2NK) | 15 |
| Best accuracy reached | not stated | 1.4e-11 at 43 unknowns |
| Zeros of the solution | not given | 1.16866, 4.25014, 7.37984, 10.51648 |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/bessel-boundary-value-problem-chebyshev-accuracy.mjs` in fibub's public code. It imports `src/lib/sci/chebyshev-solver.ts`, the maths behind the Chebyshev solver, and calls `solveBVP` (the adaptive solve, with the closed form passed in as its `exact` option so the tool reports its own error), `parseResidual` and `collocate` for the fixed-size solves in the accuracy table, `coeffsFromValues` and `evalCheb` to measure the error between grid points, `roots` and `norms` for the zeros and extremes, and `eigenproblem` for the Sturm–Liouville table. `besselJ` and `besselY` come from `src/lib/sci/special-functions.ts`, the maths behind Special functions.

The inputs are only the paper's equation, its interval and its two end values, plus the basis sizes N = 10 and N = 16 and the relation M = 2 N K with K = 2, all from the paper's own text. The coefficients 6.3264434639 and −20.8593159653 are solved from the two end conditions, not taken from anywhere. Nothing here is simulated or fitted.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/chebyshev-solver.mjs`, which pins the solver against published spectral results:

- The quartic oscillator `−y'' + x⁴ y = λ y` on [−10, 10] with y(±10) = 0 must give the levels 1.0603620904849, 3.7996730297979 and 190.229238652464 to one part in 1e11, as published by Gana (2023).
- The weighted problem `−y'' = λ y / (1 + x)²` on [0, 1] must match its closed form λ(n) = 1/4 + (n π / ln 2)², with λ(1) = 20.79228845517 and λ(30) = 18488.3096097008.
- New with this article: the paper's own problem must solve to within 2e-11 of the Bessel combination above, with its four zeros at 1.16866, 4.25014, 7.37984 and 10.51648 and its minimum −10.69598 at x = 2.50943; the fixed-size solve at 15 unknowns must be under 1e-3 while 13 unknowns is not; and the first six Sturm–Liouville eigenvalues must match the Bessel cross-product roots to one part in 1e-9 (the limit of the ten figures printed here).

## Check it yourself

On the [[chebyshev-solver]] tool:

1. Set *Task* to **Boundary-value problem**.
2. In *Equation*, type `x*u'' + u' + x*u = 0`. Set *from a* to **1** and *to b* to **12**.
3. Leave both ends on **Dirichlet: u = γ**, and set the left *γ* to **3** and the right *γ* to **5**.
4. In *Exact solution (optional)*, paste `6.3264434639*J0(x) - 20.8593159653*Y0(x)` — the tool knows `J0` and `Y0`.
5. The **Result** card reports **65 points** with the largest error about **1.4e-11**, and the coefficient plot shows the series dying away by about the 43rd coefficient.
6. Now change *Task* to **Eigenvalues (Sturm-Liouville)**. Type `-x*u'' - u'` as the equation, `x` as *Weight w(x)*, keep 1 and 12 and both γ at **0**, and set *How many eigenvalues* to **6**. You should read **0.0725816, 0.3130596, 0.7186042, 1.2881707, 2.0213501** and **2.9179473**.

## What researchers can use it for

- **Find the closed form hiding in a test problem.** Many "numerical examples" in method papers are classical equations in disguise; once named, the exact answer is one line and the paper's accuracy becomes measurable.
- **Give a reference answer to eleven places** for any linear or nonlinear two-point problem, so a new method's error can be plotted rather than asserted.
- **Report accuracy against the number of unknowns**, not against a scheme-specific N. Two methods are only comparable when the bookkeeping is the same, and this paper's N and M differ by a factor of four.
- **Check a Sturm–Liouville eigenvalue table**, with the tool's own convergence test and spurious-mode count, before building a modal expansion on it.
- **Teach why interval and weight matter**: the same operator's eigenvalues sit 12 % below the plain-string guess at the first mode and 0.6 % by the sixth.

## The fine print

- The paper's figure, not its text, carries its numerical results, so we compare against its one stated error bound (1e-3 at N = 16) and not against a curve we cannot read.
- "Error" is not defined in the paper. We use the largest absolute error anywhere on the interval, which is the strictest reading; a pointwise or average error would flatter the paper's method.
- The relation M = 2 N K with K = 2 is the paper's own, but the paper does not print M for its two cases, so we give both readings of N (16 unknowns and 32).
- Our comparison is with plain Chebyshev collocation, not with the authors' plate problem, where a non-orthogonal basis may well be the better tool. Nothing here tests that.
- The eigenvalue extension is ours. The paper states a general 2K-order problem but solves no eigenvalue problem.
