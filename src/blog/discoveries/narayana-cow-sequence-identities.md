---
title: "Narayana cow identities: five hold two steps earlier than stated"
summary: "A 2025 paper in Axioms proves eleven combinatorial identities for the Narayana cow sequence by counting tilings. We verify all eleven with fibub's Recurrence explorer, show five of them hold from two steps earlier, and explain why the gain is exactly two."
tools: [recurrence-explorer, catalan-objects, number-patterns, integer-partitions]
updated: 2026-12-08
sources:
  - "Plaza, A. and Tedford, S. J. (2025), Combinatorial Identities for the Narayana Numbers, Axioms 14(10): 771, doi:10.3390/axioms14100771. Licence CC BY 4.0, taken from Crossref (the MDPI page's own rights metadata says CC BY 3.0, which it reports for CC BY 4.0 articles); no update-to record in Crossref; checked 2026-12-08. Values used here: the cow sequence N_0 = 0, N_1 = N_2 = 1, N_(r+1) = N_r + N_(r-2) with first terms 0, 1, 1, 1, 2, 3, 4, 6, 9, 13; Theorem 1, that the number n_r of tilings of an r-board by squares and triominoes equals N_(r+1); and the eleven numbered identities with their stated ranges, which are Identity 1 (sum of n_i = n_(r+3) - 1), Identity 2 (sum of n_(3i) = n_(3r+1)), Identity 3 (n_(m+p) = n_m n_p + n_(m-1) n_(p-2) + n_(m-2) n_(p-1)), Identity 4 (sum of C(r-2i, i) = n_r), Identity 5 (n_(3r-2) = sum C(r,i) n_(2i-2) for r >= 1), Identity 6 (r >= 6), Identity 7 (r >= 4), Identity 8 (r >= 6), Identity 9 (r >= 9), Identity 10 (r >= 3i > 0) and Identity 11 (r >= 5)."
  - "The sequence itself is OEIS A078012 (the Narayana cow sequence); the supergolden ratio 1.4655712318767680 is the real root of x^3 = x^2 + 1, OEIS A092526."
paper:
  title: "Combinatorial Identities for the Narayana Numbers"
  authors: "Plaza A, Tedford SJ"
  journal: "Axioms"
  year: 2025
  doi: "10.3390/axioms14100771"
  url: "https://www.mdpi.com/2075-1680/14/10/771"
  licence: "CC BY 4.0"
  reviewed: true
---

In the fourteenth century the Indian mathematician Narayana Pandita asked how a herd of cows grows if every cow has one calf a year and each calf starts calving in its fourth year. The answer is the **cow sequence**: 1, 1, 1, 2, 3, 4, 6, 9, 13, 19, 28, where each term is the one before plus the one three before. A 2025 paper in *Axioms* proves eleven identities about it, all by the same trick: the sequence also counts the ways to tile a strip with squares and triominoes, so an identity becomes a statement about where you cut the strip. Every one of those identities is a statement a tool can check exactly, and that is what the [[recurrence-explorer]] is for. For the binomial coefficients three of them need, we use the [[catalan-objects]] maths; for the sequence's other faces, the [[number-patterns]] tool.

## The paper in brief

The paper works with n_r, the number of tilings of a strip of length *r* by 1-squares and 3-triominoes. Its Theorem 1 is that n_r is the cow sequence shifted by one, so n₀ = n₁ = n₂ = 1, n₃ = 2, n₄ = 3, and

> n_r = n_{r−1} + n_{r−3}

because the last tile is either a square (leaving a strip of length r − 1) or a triomino (leaving r − 3). The eleven identities then come in three flavours:

- **Sums.** Identity 1: n₀ + n₁ + … + n_r = n_{r+3} − 1. Identity 2: n₀ + n₃ + n₆ + … + n_{3r} = n_{3r+1}.
- **Binomial sums.** Identity 4: Σᵢ C(r − 2i, i) = n_r. Identity 5: n_{3r−2} = Σᵢ C(r, i)·n_{2i−2}. Identity 10, the general one: n_r = Σⱼ C(i, j)·n_{r−i−2j} whenever r ≥ 3i > 0.
- **Other recurrences the same sequence satisfies.** Identity 6 (r ≥ 6): n_r = n_{r−1} + n_{r−4} + n_{r−6}. Identity 7 (r ≥ 4): n_r = n_{r−2} + n_{r−3} + n_{r−4}. Identity 8 (r ≥ 6): n_r = n_{r−2} + 2n_{r−4} + n_{r−6}. Identity 9 (r ≥ 9): n_r = n_{r−3} + 3n_{r−5} + 3n_{r−7} + n_{r−9}. Identity 11 (r ≥ 5): n_r = 2n_{r−3} + n_{r−4} + n_{r−5}.
- **A convolution.** Identity 3: n_{m+p} = n_m·n_p + n_{m−1}·n_{p−2} + n_{m−2}·n_{p−1}.

The paper's proofs are tiling arguments. Our check is arithmetic.

## Checked with the tools

We generated the sequence with the tool's own `bigTerms`, from the coefficients 1, 0, 1 and the starting values 1, 1, 1 — exact big integers, so nothing rounds. The first twelve terms come out 1, 1, 1, 2, 3, 4, 6, 9, 13, 19, 28, 41, which is the paper's sequence shifted as its Theorem 1 says.

**All eleven identities hold.** Reading any term of negative index as zero:

| identity | what was checked | result |
|---|---|---|
| 1 | every r from 0 to 60 | holds, 61 of 61 |
| 2 | every r from 0 to 20 | holds, 21 of 21 |
| 3 | every pair (m, p) with both from 0 to 25 | holds, 676 of 676 |
| 4 | every r from 0 to 60 | holds, 61 of 61 |
| 5 | every r from 0 to 20 | holds, 21 of 21 |
| 6, 7, 8, 9, 11 | every r from 0 to 60 | holds above a threshold (below) |
| 10 | every i from 1 to 8 and r from −8 to 55 | holds, 512 of 512 |

**Five of them start two steps earlier than the paper says.** Here the tool has something to add. For each fixed-lag identity we asked for the *smallest* r from which it holds, not just whether it holds in the stated range:

| identity | largest lag | paper states | actually holds from |
|---|---|---|---|
| 6 | 6 | r ≥ 6 | r ≥ 4 |
| 7 | 4 | r ≥ 4 | r ≥ 2 |
| 8 | 6 | r ≥ 6 | r ≥ 4 |
| 9 | 9 | r ≥ 9 | r ≥ 7 |
| 11 | 5 | r ≥ 5 | r ≥ 3 |

In every case the stated bound is the largest lag — which is exactly what a tiling proof needs, because n_{r−9} has to be the count for a real strip of length r − 9 ≥ 0. And in every case the identity survives two steps further down. **The gap is two, and not three, for a reason that is checkable.** Run the recurrence backwards, as n_{r−3} = n_r − n_{r−1}, and you get

> n₋₁ = 0, n₋₂ = 0, n₋₃ = 1, n₋₄ = 0, n₋₅ = −1, n₋₆ = 1

So the convention "zero for negative index" is *true* for exactly the first two backward steps and then wrong: the real continuation has n₋₃ = 1. Each identity can therefore reach down two past its largest lag and no further.

<!-- fig:starts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="For each of the five fixed-lag identities, the lower bound the paper states and the smallest r for which it actually holds once terms with negative index are read as zero. The actual bound is two lower every time." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where each identity really starts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where each identity really starts</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="182.9" y2="182.9" style="stroke:var(--line)"/><text x="52" y="186.9" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="143.8" y2="143.8" style="stroke:var(--line)"/><text x="52" y="147.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="104.7" y2="104.7" style="stroke:var(--line)"/><text x="52" y="108.7" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="65.6" y2="65.6" style="stroke:var(--line)"/><text x="52" y="69.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="155.6" x2="155.6" y1="222" y2="226" style="stroke:var(--muted)"/><text x="155.6" y="239" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="253.2" x2="253.2" y1="222" y2="226" style="stroke:var(--muted)"/><text x="253.2" y="239" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="350.8" x2="350.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="350.8" y="239" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="222" y2="226" style="stroke:var(--muted)"/><text x="546" y="239" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">identity number in the paper</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">smallest r for which it holds</text><circle cx="58" cy="128.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="159.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="128.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="81.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="143.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="58" cy="159.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="190.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="159.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="112.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="175.1" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">paper</text><circle cx="125" cy="36" r="4" style="fill:var(--c-tools)"/><text x="136" y="40" style="fill:var(--muted)">actual</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The lower bound the paper states for each fixed-lag identity, against the smallest r for which the identity actually holds when a term of negative index is read as zero. The gap is exactly two in all five cases.</figcaption></figure>
<!-- /fig:starts -->

**With the real backward continuation there is no threshold at all.** We checked identities 6, 7, 8, 9, 11 and 10 against the two-sided sequence — the same recurrence run in both directions, so n₋₃ = 1 rather than 0 — for every r from −20 to 60. Not one failure. So these are not facts about tilings with a starting condition; they are facts about the recurrence, valid for every integer index, and the paper's bounds are artefacts of the interpretation it proves them in.

**Identities 8 and 9 are Identity 10 in disguise.** Putting the recurrence as its characteristic equation, x³ = x² + 1, makes the pattern obvious. Raising it to the power *i* gives x^{3i} = (x² + 1)^i = Σⱼ C(i, j) x^{2j}, which, divided through by x^{3i} and read as a recurrence, is precisely Identity 10. Then i = 1 is the original recurrence, **i = 2 is Identity 8** (x⁶ = x⁴ + 2x² + 1) and **i = 3 is Identity 9** (x⁹ = x⁶ + 3x⁴ + 3x² + 1). Identities 6, 7 and 11 are the other polynomial multiples: for example x⁴ − x² − x − 1 = (x³ − x² − 1)(x + 1), which is Identity 7. Every one of the five is the characteristic polynomial times something.

**What the tool says about the sequence itself.** Its `charPoly` gives x³ − x² − 1 = 0; `closedForm` gives the three roots 1.465571, −0.232786 + 0.792552i and its conjugate, and a growth rate of **ψ = 1.4655712318767680**, the **supergolden ratio** — the ratio n₆₁/n₆₀ agrees with it to all 16 digits. `generatingFunction` gives Σ n_r x^r = 1/(1 − x − x³), whose series starts 1, 1, 1, 2, 3, 4, 6, 9, 13, 19. And the fitted closed form reproduces the exact integer terms: at r = 30 it gives 58425.0 against the exact 58425.

<!-- fig:growth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="The tiling count divided by psi to the power r, against r. It settles on a constant, and the tool closed form agrees with the exact big-integer terms." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The tiling counts grow like ψʳ, ψ = 1.4655712</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The tiling counts grow like ψʳ, ψ = 1.4655712</text><line x1="58" x2="546" y1="226.5" y2="226.5" style="stroke:var(--line)"/><text x="52" y="230.5" text-anchor="end" style="fill:var(--muted)">0.611</text><line x1="58" x2="546" y1="170" y2="170" style="stroke:var(--line)"/><text x="52" y="174" text-anchor="end" style="fill:var(--muted)">0.6115</text><line x1="58" x2="546" y1="113.5" y2="113.5" style="stroke:var(--line)"/><text x="52" y="117.5" text-anchor="end" style="fill:var(--muted)">0.612</text><line x1="58" x2="546" y1="57" y2="57" style="stroke:var(--line)"/><text x="52" y="61" text-anchor="end" style="fill:var(--muted)">0.6125</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">r</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">n(r) / ψʳ</text><path d="M58 59.8L70.2 120.5L82.4 222.2L94.6 170.6L106.8 154.7L119 176.2L131.2 174.4L143.4 168.1L155.6 170.7L167.8 171.9L180 170.7L192.2 170.7L204.4 171.1L216.6 170.9L228.8 170.9L241 170.9L253.2 170.9L265.4 170.9L277.6 170.9L289.8 170.9L302 170.9L314.2 170.9L326.4 170.9L338.6 170.9L350.8 170.9L363 170.9L375.2 170.9L387.4 170.9L399.6 170.9L411.8 170.9L424 170.9L436.2 170.9L448.4 170.9L460.6 170.9L472.8 170.9L485 170.9L497.2 170.9L509.4 170.9L521.6 170.9L533.8 170.9L546 170.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="59.8" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="106.8" cy="154.7" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="170.7" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="171.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">exact</text><circle cx="125" cy="36" r="4" style="fill:var(--c-tools)"/><text x="136" y="40" style="fill:var(--muted)">closed form</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The exact tiling counts divided by ψʳ, where ψ = 1.4655712 is the real root of x³ = x² + 1. The tool’s fitted closed form (dots) lands on the exact big-integer terms.</figcaption></figure>
<!-- /fig:growth -->

## How we made the graphs

The charts and every number come from `scripts/blog-figures/narayana-cow-sequence-identities.mjs` in fibub's public code. It calls, from `src/lib/sci/recurrence-explorer.ts` (the maths behind the [[recurrence-explorer]]):

- `bigTerms([1n, 0n, 1n], [1n, 1n, 1n], 0n, 70)` for exact big-integer terms;
- `charPoly` for the characteristic polynomial, `closedForm` for its roots, growth rate and fitted closed form, `generatingFunction` and `seriesOf` for 1/(1 − x − x³) and its coefficients, and `periodMod` for the remainder period;
- and `binom` from `src/lib/sci/catalan-objects.ts` (the maths behind the [[catalan-objects]] tool) for the binomial coefficients in identities 4, 5 and 10.

The eleven identities were typed in from the paper's statements. The two-sided extension (running n_{r−3} = n_r − n_{r−1} backwards) and the smallest-r search are ours.

## How we test the maths

Two test files pin this maths, and both run on every change to fibub. `tests/eqviz2/recurrence-explorer.mjs` already checks the engine on standard sequences: Fibonacci terms (a(10) = 55, a(30) = 832,040), Lucas, Pell and tribonacci terms, the tribonacci constant 1.8392867552 and the silver ratio 1 + √2, the Pisano periods 3, 8, 20, 16, 60, 10, a double root giving a(n) = 1 + 2n, and the Arnold cat map returning after 25 steps on a 101 × 101 grid.

New with this article, `tests/sci-tools/recurrence-explorer.mjs` pins the cow sequence:

- the cow sequence from coefficients 1, 0, 1 and starts 1, 1, 1 must begin 1, 1, 1, 2, 3, 4, 6, 9, 13, 19, 28, 41;
- its growth rate must satisfy ψ³ − ψ² − 1 = 0 to one part in 10¹⁵, and the generating function must be 1/(1 − x − x³);
- all eleven of the paper's identities must hold over their stated ranges, with identity 3 checked over 676 pairs;
- the five fixed-lag identities must hold from exactly two below their largest lag, and from **every** integer index on the two-sided sequence, which is the article's finding;
- the backward continuation must give n₋₁ = n₋₂ = 0 and n₋₃ = 1, which is the reason the gain is two.

Pinning the growth rate to its own equation rather than to the decimal 1.4655712 is what keeps the check from drifting.

## Check it yourself

On the [[recurrence-explorer]] page, in *Linear recurrence*:

1. Choose *Example* **Your own (use the boxes)**.
2. Type **1, 0, 1** into *c1, c2, …* and **1, 1, 1** into *Starting values a(0), a(1), …*. Leave *Constant added each step* at **0**.
3. Set *Terms to show* to **12**. The table reads **1, 1, 1, 2, 3, 4, 6, 9, 13, 19, 28, 41**.
4. Read *Characteristic equation* **x³ − x² − 1 = 0**, and *Roots* — one real of size **1.4656** and a complex pair of size **0.826**.
5. Read *Ratio limit* **a(n+1)/a(n) → 1.4655712**: the supergolden ratio.
6. Read *Generating function Σ a(n)xⁿ* as **(1) / (1 − x − x³)**, and *Series converges for* **|x| < 0.682328**, which is 1/ψ.
7. Set *Remainder after dividing by m* to **7**: the remainders repeat with period **57**. Then set it to **2** for period **7**. Nothing in the paper needs this, but it is the quickest way to see that the sequence is as rigid as Fibonacci.
8. For comparison, pick *Example* **Padovan: a(n) = a(n−2) + a(n−3)** — a different cubic, growth 1.3247, the plastic number. The cow sequence and Padovan are the two famous "add a term three back" recurrences and they are not the same one.

## What researchers can use it for

- **Check a paper's identity before quoting it**, over a range far wider than any proof prints ([[recurrence-explorer]]).
- **Test whether a stated lower bound is tight** by searching for the smallest index that works — a one-line loop that found five loose bounds here.
- **Decide whether an identity is combinatorial or algebraic**: if it survives the two-sided extension of the recurrence, it is a polynomial fact, and the combinatorial proof is one reading of it.
- **Factor an identity through the characteristic polynomial** to see which identities are the same statement: here two of the paper's eleven are powers of a third.
- **Get a growth rate and a generating function** for a sequence you only know by its rule, in one screen.

## The fine print

- The eleven identities were typed in from the paper's text; a mistranscription on our side would show up as a failure, and none of them failed over the stated ranges.
- The paper's bounds being loose by two is **not an error**. A tiling proof genuinely needs every index to be a valid strip length; the looseness is in the interpretation, not the mathematics, and we say so because the tighter bound is useful.
- Identity 2 and Identity 5 were checked to r = 20 rather than 60: their right-hand sides reach index 3r + 1, so r = 20 already needs n₆₁.
- The two-sided check covers r from −20 to 60. It is strong evidence, not a proof; the polynomial factorisations in the same section are the proof.
- Identity 10 was checked for i up to 8 only; the binomial sums grow quickly.
- The MDPI page's own rights metadata says CC BY 3.0; Crossref records CC BY 4.0, and MDPI is known to report 3.0 for 4.0 articles. We used the Crossref value.
