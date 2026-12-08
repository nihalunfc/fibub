---
title: "Fox's trapezoid tested on 16 knots, and W(3,5) reproduces exactly"
summary: "A 2024 survey in Symmetry restates Fox's conjecture that an alternating knot's Alexander coefficients rise, flatten and fall. We recompute the paper's example from its braid word with fibub's Knot drawer, test the conjecture on eight weaving knots and eight table knots, and find the determinant of W(3,n) is a Lucas number squared."
tools: [knot-braid-drawer, group-explorer, poincare-disk, polyhedron-viewer]
updated: 2026-12-08
sources:
  - "Chbili, N. (2024), The Fox Trapezoidal Conjecture for Alternating Knots, Symmetry 16(4): 495, doi:10.3390/sym16040495. Licence CC BY 4.0, taken from Crossref (the MDPI page's own rights metadata says CC BY 3.0, which it reports for CC BY 4.0 articles); no update-to record in Crossref; checked 2026-12-08. Values used here: Fox's conjecture as the paper states it; Murasugi's theorem that for an alternating knot the genus equals the degree of the Alexander polynomial and consecutive coefficients have opposite signs; Stoimenow's log-concavity conjecture a_i^2 >= |a_(i+1)| |a_(i-1)|; the paper's Figure 2 example W(3,5) = 10_123 with Alexander polynomial 1 - 6t + 15t^2 - 24t^3 + 29t^4 - 24t^5 + 15t^6 - 6t^7 + t^8 and signature 0; and its Figure 1 example 12a146 with coefficients 1, -3, 6, -7, 7, -7, 7, -7, 6, -3, 1."
  - "The Burau formula for the Alexander polynomial of a closed braid, and the standard braid words of the knots in Rolfsen's table: Birman, J. S., Braids, Links, and Mapping Class Groups (1974); Kawauchi, A., A Survey of Knot Theory (1996). Lucas numbers: OEIS A000032."
paper:
  title: "The Fox Trapezoidal Conjecture for Alternating Knots"
  authors: "Chbili N"
  journal: "Symmetry"
  year: 2024
  doi: "10.3390/sym16040495"
  url: "https://www.mdpi.com/2073-8994/16/4/495"
  licence: "CC BY 4.0"
  reviewed: true
---

Every knot has an **Alexander polynomial**, a string of whole numbers that does not change when you wiggle the knot. In 1962 Ralph Fox noticed something about the knots you can draw so that the strand goes over, under, over, under all the way round — the **alternating** knots — and conjectured it always holds: their Alexander coefficients grow, sit on a plateau, then shrink again, symmetrically. Sixty years on it is still open. A 2024 survey in *Symmetry* lays out what is known and gives two worked examples, and that is exactly the kind of claim a tool can test: the [[knot-braid-drawer]] computes an Alexander polynomial exactly from a braid word, so the conjecture can be checked on any knot you can write as a braid. Related corners of the same subject sit in the [[group-explorer]] (the braid group itself) and the [[poincare-disk]].

## The paper in brief

The survey states Fox's conjecture in this shape: write the Alexander polynomial of an alternating knot of genus *g* as a₋g, …, a₀, …, a_g. Then there is a number *l* between 0 and *g* such that the sizes of the coefficients increase strictly up to a flat middle section of length *l*, and decrease strictly after it — a trapezoid. It also recalls two companions:

- **Murasugi's theorem** (proved, not conjectural): for an alternating knot the **genus** equals the degree of the Alexander polynomial, and consecutive coefficients have opposite signs, so none of them is zero.
- **Stoimenow's log-concavity conjecture**, a stronger statement: aᵢ² ≥ |aᵢ₊₁| · |aᵢ₋₁| for every interior coefficient. Log-concavity with no interior zeros implies the trapezoid, so this would settle Fox.

Its two examples are the alternating 12-crossing knot **12a146** and the **weaving knot W(3,5)**, which is the knot 10_123 in Rolfsen's table. The paper prints W(3,5)'s Alexander polynomial in full. A weaving knot W(3,n) is the closure of the braid (σ₁σ₂⁻¹)ⁿ on three strands, and the alternating pattern of the braid word is what makes it an alternating knot.

## Checked with the tools

**The paper's own example, to the digit.** We typed the braid word (σ₁σ₂⁻¹)⁵ into the tool's maths. It returns one component — so this is a knot, not a link — 10 crossings, writhe 0, and

> Δ(t) = t⁴ − 6t³ + 15t² − 24t + 29 − 24t⁻¹ + 15t⁻² − 6t⁻³ + t⁻⁴

The tool centres the polynomial on t⁰ (the Alexander polynomial is only defined up to a power of t); multiply through by t⁴ and you get 1 − 6t + 15t² − 24t³ + 29t⁴ − 24t⁵ + 15t⁶ − 6t⁷ + t⁸, which is the paper's printed polynomial, coefficient for coefficient. The degree is 4, so Murasugi's theorem turns that into a statement about the knot's shape: the genus of 10_123 is 4.

| | paper says | tool gives |
|---|---|---|
| W(3,5) coefficients | 1, −6, 15, −24, 29, −24, 15, −6, 1 | 1, −6, 15, −24, 29, −24, 15, −6, 1 |
| W(3,5) degree, which is the genus | not printed (the paper names the knot 10_123) | 4 |
| 12a146 coefficients | 1, −3, 6, −7, 7, −7, 7, −7, 6, −3, 1 | no braid word in the tool |
| 12a146 determinant | not printed | 55, from the paper's coefficients |

**Fox's trapezoid, on sixteen knots.** We then ran the three conditions on every alternating knot the tool knows as a braid word, and on the weaving knots W(3,n) for the eight odd n not divisible by 3 up to 25 (those are the values for which the closure is a knot rather than a three-component link). Every one of them passes all three: signs alternate, the coefficient sizes make a trapezoid, and log-concavity holds.

| knot | coefficients | plateau length | signs alternate | trapezoid | log-concave |
|---|---|---|---|---|---|
| 3_1 | 1, −1, 1 | 3 | yes | yes | yes |
| 4_1 | −1, 3, −1 | 1 | yes | yes | yes |
| 5_1 | 1, −1, 1, −1, 1 | 5 | yes | yes | yes |
| 5_2 | 2, −3, 2 | 1 | yes | yes | yes |
| 6_1 | −2, 5, −2 | 1 | yes | yes | yes |
| 6_2 | −1, 3, −3, 3, −1 | 3 | yes | yes | yes |
| 6_3 | 1, −3, 5, −3, 1 | 1 | yes | yes | yes |
| 7_1 | 1, −1, 1, −1, 1, −1, 1 | 7 | yes | yes | yes |
| W(3,5) | 1, −6, 15, −24, 29, … | 1 | yes | yes | yes |
| W(3,7) | 1, −8, 28, −62, 104, −140, 155, … | 1 | yes | yes | yes |
| 8_19 (not alternating) | 1, −1, 0, 1, 0, −1, 1 | 7 | **no** | **no** | **no** |

The last row is the control, and it is the paper's own example of where alternating stops: 8_19 is the first non-alternating knot in Rolfsen's table. Its polynomial has **zeros inside its span**, which breaks Murasugi's sign condition immediately, and with it both the trapezoid and log-concavity. That the tool fails it on all three counts, while passing every alternating knot, is what makes the passes evidence rather than arithmetic.

<!-- fig:shape -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Absolute Alexander coefficients divided by the largest, against the power of t. The two alternating weaving knots rise and fall in one smooth hump; the non-alternating knot 8_19 has a hole in the middle." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Alexander coefficients: trapezoid or not</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Alexander coefficients: trapezoid or not</text><line x1="58" x2="546" y1="243.4" y2="243.4" style="stroke:var(--line)"/><text x="52" y="247.4" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="200.2" y2="200.2" style="stroke:var(--line)"/><text x="52" y="204.2" text-anchor="end" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="157" y2="157" style="stroke:var(--line)"/><text x="52" y="161" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="113.9" y2="113.9" style="stroke:var(--line)"/><text x="52" y="117.9" text-anchor="end" style="fill:var(--muted)">0.75</text><line x1="58" x2="546" y1="70.7" y2="70.7" style="stroke:var(--line)"/><text x="52" y="74.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">-6</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">-4</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">-2</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">power of t</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">|coefficient| / largest</text><path d="M139.3 237.4L180 207.6L220.7 154.1L261.3 100.5L302 70.7L342.7 100.5L383.3 154.1L424 207.6L464.7 237.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242.3L98.7 234.5L139.3 212.2L180 174.3L220.7 127.5L261.3 87.4L302 70.7L342.7 87.4L383.3 127.5L424 174.3L464.7 212.2L505.3 234.5L546 242.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M180 70.7L220.7 70.7L261.3 243.4L302 70.7L342.7 243.4L383.3 70.7L424 70.7" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">W(3,5)</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">W(3,7)</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="212.4" y="40" style="fill:var(--muted)">8_19</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Absolute Alexander coefficients, divided by the largest, from the Knot drawer's Burau computation. The alternating weaving knots W(3,5) and W(3,7) make a single hump with a strict peak, which is the sharpest form of Fox's trapezoid. The non-alternating 8_19, drawn dashed, has zero coefficients inside its span and fails every one of the three conditions.</figcaption></figure>
<!-- /fig:shape -->

**Two extremes of the same conjecture.** The plateau length column is the interesting one. For the torus knots T(2,n) — 3_1, 5_1, 7_1 — every coefficient is ±1, so the "trapezoid" is a flat rectangle: *l* takes its largest possible value and there is no rising part at all. For the weaving knots the plateau is always exactly 1: a single strict peak, the sharpest possible trapezoid. So the two families sit at opposite ends of the conjecture's range, and both are inside it. Any counterexample would have to be somewhere in between.

**A pattern the tool hands over for free.** While computing the knot determinant |Δ(−1)| for the weaving knots we noticed the values are all perfect squares: 121, 841, 39601, 271441, 12752041, 87403801, 4106118241, 28143753121. Their square roots are 11, 29, 199, 521, 3571, 9349, 64079, 167761 — the **Lucas numbers** L₅, L₇, L₁₁, L₁₃, L₁₇, L₁₉, L₂₃, L₂₅. So for the eight cases we can compute, det W(3,n) = Lₙ², exactly, over nine orders of magnitude. We state it as an observation the tool makes, not a theorem: it is the kind of thing a tool is good at noticing and a proof is needed to settle.

<!-- fig:lucas -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="The knot determinant of the weaving knot W(3,n), computed by the tool, against the square of the nth Lucas number. The two agree exactly for every n tested." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Determinant of W(3,n) is a Lucas number squared</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Determinant of W(3,n) is a Lucas number squared</text><line x1="58" x2="546" y1="214.3" y2="214.3" style="stroke:var(--line)"/><text x="52" y="218.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="177.6" y2="177.6" style="stroke:var(--line)"/><text x="52" y="181.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="140.9" y2="140.9" style="stroke:var(--line)"/><text x="52" y="144.9" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="104.2" y2="104.2" style="stroke:var(--line)"/><text x="52" y="108.2" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="67.5" y2="67.5" style="stroke:var(--line)"/><text x="52" y="71.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="180" x2="180" y1="222" y2="226" style="stroke:var(--muted)"/><text x="180" y="239" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="222" y2="226" style="stroke:var(--muted)"/><text x="302" y="239" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="424" x2="424" y1="222" y2="226" style="stroke:var(--muted)"/><text x="424" y="239" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="222" y2="226" style="stroke:var(--muted)"/><text x="546" y="239" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">n</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">log₁₀ of the value</text><circle cx="58" cy="212.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="197.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="166.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="151.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="120.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="105.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="74.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="59.2" r="5" style="fill:var(--c-blog);opacity:1"/><path d="M58 212.8L106.8 197.3L204.4 166.6L253.2 151.3L350.8 120.6L399.6 105.2L497.2 74.6L546 59.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">|D(-1)|</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">L_n squared</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Knot determinant of W(3,n) against the square of the nth Lucas number, on a log scale. Exact agreement for n = 5, 7, 11, 13, 17, 19, 23 and 25, over nine orders of magnitude.</figcaption></figure>
<!-- /fig:lucas -->

## How we made the graphs

The charts and every number come from `scripts/blog-figures/fox-trapezoidal-alexander-weaving-knots.mjs` in fibub's public code. It calls, from `src/lib/sci/braids.ts` (the maths behind the [[knot-braid-drawer]]):

- `parseBraid` to read a braid word such as `(σ1 σ2^-1)^13`, including the power notation;
- `alexander`, which builds the **Burau matrix** B of the braid, takes the determinant of I − B as a Laurent polynomial, divides by (1 − tⁿ)/(1 − t) and normalises so that Δ(1) = 1;
- `components` and `writhe` to confirm each closure is a knot and to report its writhe;
- `lpText` for the printed form of the polynomial;
- `NAMED`, the tool's list of standard braid words for knots and links in the tables.

The three tests (sign alternation, the trapezoid, log-concavity) are our code, written straight from the paper's statements of them. The braid words for W(3,n) are the standard ones. The Lucas numbers are generated from their own recurrence. **12a146's coefficients are the paper's printed numbers**, not a tool output: the tool has no braid word for that knot, so only the coefficient tests could be run on it.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/knot-braid-drawer.mjs`, which pins the Burau computation against the standard knot tables:

- every polynomial in the tool's named table is compared with sympy, which worked them out a different way (the unreduced Burau matrix with a row and column deleted), together with 25 random braids on 2 to 5 strands;
- the printed forms are pinned exactly: the trefoil must read `t − 1 + t^-1`, the figure-eight `−t + 3 − t^-1`, 8_19 `t^3 − t^2 + 1 − t^-2 + t^-3`;
- the knot determinants |Δ(−1)| must be 3 for the trefoil, 5 for the figure-eight, 7 for 5_2 and 9 for 6_1.

New with this article: the weaving knot W(3,5) must return exactly the paper's coefficients 1, −6, 15, −24, 29, −24, 15, −6, 1 with one component and degree 4; W(3,7) must give 1, −8, 28, −62, 104, −140, 155 and so on; the determinants of W(3,n) for n = 5, 7, 11, 13 must equal L_n², which is 121, 841, 39601 and 271441; and the non-alternating 8_19 must still have a zero coefficient inside its span, so that the control genuinely fails.

Pinning to Lₙ² rather than to the printed decimal matters: Lucas numbers come from their own recurrence, so the check cannot drift.

## Check it yourself

On the [[knot-braid-drawer]] page:

1. In *Your own braid word*, set **Strands** to **3** and type the **Braid word** `(σ1 σ2^-1)^5`.
2. Read *Components* **1**, *Crossings* **10**, *Writhe (exponent sum)* **0**.
3. Read *Alexander polynomial Δ(t)*: **t^4 − 6t^3 + 15t^2 − 24t + 29 − 24t^-1 + 15t^-2 − 6t^-3 + t^-4**. Those are the paper's nine numbers.
4. Read *Determinant |Δ(−1)|* **121** and *Genus at least* **4 (half the span of Δ)**. 121 = 11², and 11 is the fifth Lucas number.
5. Change the word to `(σ1 σ2^-1)^7`: the determinant becomes **841 = 29²** and the genus 6. Then try `(σ1 σ2^-1)^3` and watch *Components* jump to **3** — that closure is the Borromean rings, not a knot, which is why multiples of 3 are left out above.
6. For the control, choose **8_19** in the *Named knots and links* table: Δ(t) comes out with a **0** coefficient in the middle, and the alternating-sign condition fails.

## What researchers can use it for

- **Test a coefficient conjecture on a family** instead of one example: write the family as braid words with a power and loop over the parameter ([[knot-braid-drawer]]).
- **Check a printed Alexander polynomial** before building on it, by computing it independently from a braid word.
- **Get the genus of an alternating knot** for free, as the degree of Δ, by Murasugi's theorem.
- **Keep a negative control in the loop**: a non-alternating knot such as 8_19 shows that your test can fail, which is what gives the passes meaning.
- **Spot integer patterns in invariants**, such as determinants that are squares, and then go looking for the proof.

## The fine print

- The Alexander polynomial is defined only up to a factor ±tᵏ. The tool normalises a knot's polynomial so that it is symmetric with Δ(1) = 1; comparing with a printed polynomial means lining the powers up first, which is what we did for W(3,5).
- Passing the three tests on sixteen knots is evidence, not a proof. Fox's conjecture is open, and the paper is a survey of partial results, not a proof either.
- det W(3,n) = Lₙ² is our observation from eight values, not a theorem we prove.
- 12a146's coefficients were not recomputed: the tool has no braid word for it, and we did not invent one.
- The MDPI page's own rights metadata says CC BY 3.0; Crossref records CC BY 4.0, and MDPI is known to report 3.0 for 4.0 articles. We used the Crossref value.
