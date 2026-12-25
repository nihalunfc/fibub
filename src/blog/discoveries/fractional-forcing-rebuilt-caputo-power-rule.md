---
title: "Rebuilding four fractional benchmark problems, and the answer that cannot match its own error table"
summary: "A 2019 paper solves four fractional differential equations but prints its forcing functions in a form that does not survive copying. We rebuild all four exactly, and recover the digits one printed answer is missing."
tools: [fractional-derivatives, special-functions, ode-solver]
updated: 2026-12-08
sources:
  - "Pasca, M. S., Razzaghi, M. and Lapadat, M. (2019), Approximate solutions for the Bagley-Torvik fractional differential equations with boundary conditions using the Polynomial Least Squares Method, ITM Web of Conferences 29, 01011, doi:10.1051/itmconf/20192901011. Licence CC BY 4.0, printed verbatim on the conference PDF and checked there on 2026-12-08. Values used here: the four test problems with their fractional orders 0.5, 1.5, 0.3 and 0.7 and their stated exact solutions x^2+1, x^2, x^2(1-x) and x^4(x-1); the approximate solutions printed for Applications 3 and 4; the two error tables at x = 0.1 to 1.0; the boundary conditions as printed."
  - "Caputo power rule and Gamma function values: Podlubny, I. (1999), Fractional Differential Equations, Academic Press, chapters 1 and 2 (D^alpha t^k = Gamma(k+1)/Gamma(k+1-alpha) t^(k-alpha))."
  - "Bagley-Torvik equation: Torvik, P. J. and Bagley, R. L. (1984), Journal of Applied Mechanics 51: 294-298."
paper:
  title: "Approximate solutions for the Bagley-Torvik fractional differential equations with boundary conditions using the Polynomial Least Squares Method"
  authors: "Pasca MS, Razzaghi M, Lapadat M"
  journal: "ITM Web of Conferences"
  year: 2019
  doi: "10.1051/itmconf/20192901011"
  url: "https://www.itm-conferences.org/articles/itmconf/full_html/2019/06/itmconf_iccmae2018_01011/itmconf_iccmae2018_01011.html"
  licence: "CC BY 4.0"
  reviewed: true
---

A **fractional derivative** asks for a rate of change of order between the usual whole numbers: order ½ sits half way between a function and its slope. Equations built from them describe materials that remember their past, which is why the Bagley-Torvik equation, invented to describe a plate immersed in a viscous fluid, keeps turning up. A 2019 conference paper solves four such boundary-value problems with a least-squares polynomial method and tabulates how accurate it is. Its four test problems are a useful benchmark set, except that the right-hand sides, which are where all the fractional content lives, are printed in a form that does not survive being copied out of a PDF. We rebuilt all four exactly with the [[fractional-derivatives]] tool, and then used the same maths to recover digits one of the printed answers is missing. For the Gamma function values behind every step see [[special-functions]], and for the whole-order version of the same equations, [[ode-solver]].

## The paper in brief

The authors take the **Polynomial Least Squares Method**: guess the solution as a polynomial, substitute it into the equation, and choose the coefficients that make the leftover as small as possible in a least-squares sense while the boundary conditions hold exactly. They apply it to four problems on the interval from 0 to 1, each one built backwards from a known exact solution so the error can be measured:

| Application | Equation | Exact solution | Fractional order |
|---|---|---|---|
| 1 | y″ + 0.5 D^α y + y = f | x² + 1 | α = 0.5 |
| 2 | y″ + D^α y + y = f | x² | α = 1.5 |
| 3 | y″ + D^α y = f | x²(1 − x) | α = 0.3 |
| 4 | y″ + x²y − D^α y + y = f | x⁴(x − 1) | α = 0.7 |

For Applications 1 and 2 the method returns the exact solution outright. For Applications 3 and 4 it returns a polynomial very close to it, and the paper prints a table of absolute errors at x = 0.1, 0.2, … 1.0 beside the errors of an earlier spline-collocation method, which are three to four orders of magnitude bigger.

## Checked with the tools

**Step 1: rebuild the forcing functions.** A test problem is useless without its right-hand side, and these are the parts that get mangled. Each one follows from the stated exact solution by the **Caputo power rule**, D^α xᵏ = Γ(k+1)/Γ(k+1−α) · x^(k−α), which is what the tool's `caputoPower` returns. Working through the four:

| Application | Forcing function f(x), rebuilt |
|---|---|
| 1 | 3 + x² + 0.752253 x^1.5, where 0.752253 = 1/Γ(2.5) |
| 2 | 2 + x² + 2.256758 x^0.5, where 2.256758 = 4/√π = Γ(3)/Γ(1.5) |
| 3 | 2 − 6x + 1.294762 x^1.7 − 1.438624 x^2.7, where 1.294762 = 2/Γ(2.7) and 1.438624 = 6/Γ(3.7) |
| 4 | x⁷ − x⁶ + x⁵ − x⁴ + 20x³ − 12x² − 3.151428 x^4.3 + 2.710228 x^3.3, where 3.151428 = Γ(6)/Γ(5.3) and 2.710228 = Γ(5)/Γ(4.3) |

Each one is confirmed by the fragments of the paper's own text that do survive extraction: the leading 3 in Application 1, the leading 2 in Application 2, and in Application 4 the exact factors Γ(6) = 120 over Γ(5.3) and Γ(5) = 24 over Γ(4.3). Anyone wanting to re-run these benchmarks can now type the right-hand side in.

**Step 2: check the tool's numerical derivative against that exact rule.** Before using a numerical fractional derivative to audit anything, measure it. The tool's Grünwald-Letnikov sum with Richardson extrapolation was asked for D^α of each test problem's exact solution at x = 1, for all four orders, with 20 up to 2,560 steps. The error falls like the **square of the step** in every case (an observed order of exactly 2.00 for α = 0.5, 1.5, 0.3 and 0.7), reaching 4.5 × 10⁻⁹ at α = 0.5 and 1.7 × 10⁻⁷ at α = 0.7 with 2,560 steps. The hardest case is the one with the highest-degree solution, as expected.

<!-- fig:convergence -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="The error of the tool’s Gruenwald-Letnikov Caputo derivative at x = 1, against the exact power rule, for the four fractional orders in the paper. Every curve falls steadily as the number of steps grows." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Numerical Caputo derivative against the exact power rule</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Numerical Caputo derivative against the exact power rule</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">1e-10</text><line x1="58" x2="546" y1="220.7" y2="220.7" style="stroke:var(--line)"/><text x="52" y="224.7" text-anchor="end" style="fill:var(--muted)">1e-9</text><line x1="58" x2="546" y1="199.3" y2="199.3" style="stroke:var(--line)"/><text x="52" y="203.3" text-anchor="end" style="fill:var(--muted)">1e-8</text><line x1="58" x2="546" y1="178" y2="178" style="stroke:var(--line)"/><text x="52" y="182" text-anchor="end" style="fill:var(--muted)">1e-7</text><line x1="58" x2="546" y1="156.7" y2="156.7" style="stroke:var(--line)"/><text x="52" y="160.7" text-anchor="end" style="fill:var(--muted)">1e-6</text><line x1="58" x2="546" y1="135.3" y2="135.3" style="stroke:var(--line)"/><text x="52" y="139.3" text-anchor="end" style="fill:var(--muted)">1e-5</text><line x1="58" x2="546" y1="114" y2="114" style="stroke:var(--line)"/><text x="52" y="118" text-anchor="end" style="fill:var(--muted)">1e-4</text><line x1="58" x2="546" y1="92.7" y2="92.7" style="stroke:var(--line)"/><text x="52" y="96.7" text-anchor="end" style="fill:var(--muted)">1e-3</text><line x1="58" x2="546" y1="71.3" y2="71.3" style="stroke:var(--line)"/><text x="52" y="75.3" text-anchor="end" style="fill:var(--muted)">1e-2</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1e-1</text><line x1="104.1" x2="104.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="104.1" y="259" text-anchor="middle" style="fill:var(--muted)">32</text><line x1="219.9" x2="219.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="219.9" y="259" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="335.7" x2="335.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="335.7" y="259" text-anchor="middle" style="fill:var(--muted)">316</text><line x1="451.5" x2="451.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="451.5" y="259" text-anchor="middle" style="fill:var(--muted)">1000</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Steps used (log₁₀)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Error at x = 1 (log₁₀)</text><path d="M127.7 129.7L197.4 142.5L267.1 155.4L336.8 168.2L406.6 181.1L476.3 193.9L546 206.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M127.7 118.5L197.4 131.4L267.1 144.3L336.8 157.1L406.6 170L476.3 182.9L546 195.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M127.7 123.1L197.4 135.9L267.1 148.8L336.8 161.6L406.6 174.4L476.3 187.3L546 200.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M127.7 96.4L197.4 109.2L267.1 121.9L336.8 134.8L406.6 147.6L476.3 160.4L546 173.3" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">α = 0.5</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">α = 1.5</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="226.8" y="40" style="fill:var(--muted)">α = 0.3</text><line x1="287.2" x2="299.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="303.2" y="40" style="fill:var(--muted)">α = 0.7</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The Fractional derivatives tool’s numerical Caputo derivative, measured against the exact power rule at x = 1, for the four fractional orders the paper uses. Both come from the tool’s own module; nothing here is taken from the paper.</figcaption></figure>
<!-- /fig:convergence -->

**Step 3: the answer that cannot match its own error table.** Application 3's printed approximate solution is

> ỹ = 9.51518 × 10⁻¹⁰ x + 1 · x² − 1 · x³

and the exact solution is x² − x³. Subtract: read literally, the printed answer differs from the exact one by exactly 9.51518 × 10⁻¹⁰ · x. That has two consequences, both checkable in one line.

First, at x = 1 the error would be **9.51518 × 10⁻¹⁰**. The paper's own table prints the error at x = 1 as **0**. Second, an error proportional to x grows steadily across the interval, while the printed errors rise to a maximum of 2.82 × 10⁻⁹ at x = 0.7 and then fall again. Across the nine interior points the table is between 1.79 and 5.19 times larger than the printed answer allows.

So the printed polynomial is not the polynomial the method produced: its x² and x³ coefficients have been rounded to 1 and −1. How much is hiding there? The table itself says, and only two of the paper's own numbers are needed. The zero at x = 1 fixes the three coefficients to sum to zero; the printed linear coefficient fixes the first of them. That leaves one free number, and a single least-squares fit over the nine printed errors gives it:

> ỹ = 9.51518 × 10⁻¹⁰ x + (1 + 1.688 × 10⁻⁸) x² − (1 + 1.783 × 10⁻⁸) x³

This reproduces all nine printed error values with a root-mean-square discrepancy of 2.6 × 10⁻¹², which is **0.09 per cent of the largest value in the table** — inside the table's own three-figure rounding. The departures from 1 and −1 are about **eighteen times larger** than the linear coefficient the paper did print, to six figures.

<!-- fig:app3 -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 283" role="img" aria-label="Application 3: the nine error values the paper prints, the much smaller straight line the paper’s own printed answer implies, and the cubic residual recovered from the table itself, which passes through every point." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Application 3: the printed errors and what the printed answer gives</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Application 3: the printed errors and what the printed answer gives</text><line x1="58" x2="546" y1="237" y2="237" style="stroke:var(--line)"/><text x="52" y="241" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178.6" y2="178.6" style="stroke:var(--line)"/><text x="52" y="182.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="120.1" y2="120.1" style="stroke:var(--line)"/><text x="52" y="124.1" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="61.7" y2="61.7" style="stroke:var(--line)"/><text x="52" y="65.7" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="58" y1="237" y2="241" style="stroke:var(--muted)"/><text x="58" y="254" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="237" y2="241" style="stroke:var(--muted)"/><text x="155.6" y="254" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="253.2" x2="253.2" y1="237" y2="241" style="stroke:var(--muted)"/><text x="253.2" y="254" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="350.8" x2="350.8" y1="237" y2="241" style="stroke:var(--muted)"/><text x="350.8" y="254" text-anchor="middle" style="fill:var(--muted)">0.6</text><line x1="448.4" x2="448.4" y1="237" y2="241" style="stroke:var(--muted)"/><text x="448.4" y="254" text-anchor="middle" style="fill:var(--muted)">0.8</text><line x1="546" x2="546" y1="237" y2="241" style="stroke:var(--muted)"/><text x="546" y="254" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="237" y2="237" style="stroke:var(--muted)"/><text x="302" y="275" text-anchor="middle" style="fill:var(--ink)">x</text><text transform="translate(14 143.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Error × 10⁹</text><circle cx="106.8" cy="222.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="194.7" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="159.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="123.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="92.7" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="73.4" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="72.2" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="95" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="147.6" r="3.2" style="fill:var(--c-blog);opacity:1"/><path d="M106.8 231.4L155.6 225.9L204.4 220.3L253.2 214.8L302 209.2L350.8 203.6L399.6 198.1L448.4 192.5L497.2 187" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M106.8 222.6L155.6 194.8L204.4 159.7L253.2 123.6L302 92.8L350.8 73.6L399.6 72.1L448.4 94.7L497.2 147.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Paper’s table</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">Printed answer</text><line x1="304.4" x2="316.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 3"/><text x="320.4" y="40" style="fill:var(--muted)">Recovered</text><text class="fibub-mark" x="546" y="275" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Application 3. Dots: the nine error values the paper prints. Solid line: the error its printed answer actually makes. Dashed line: the residual recovered from the table, using only the paper’s printed linear coefficient and its own zero at x = 1.</figcaption></figure>
<!-- /fig:app3 -->

The same test fails the same way for Application 4. Its printed answer differs from the exact x⁵ − x⁴ by −1.22172 × 10⁻¹⁵ x + 1.3919 × 10⁻¹³ x² + 5.10892 × 10⁻¹³ x³, which at x = 1 comes to 6.4886 × 10⁻¹³ — again, where the table prints 0, and **239 times** the largest error the table reports anywhere. Here the printed errors sit at a few units of 10⁻¹⁵, which is double-precision round-off on numbers of size 1, so the method really did return the exact solution and the two small printed coefficients are about a hundred times too big to be the ones used.

| Check | Paper | Tool |
|---|---|---|
| Forcing f(x), Applications 1 to 4 | printed, garbled in the PDF | rebuilt exactly from the Caputo power rule |
| D^α of the exact solutions | not given | reproduced to order 2 in the step, four orders tested |
| Application 3 error at x = 1 | 0 | 9.51518 × 10⁻¹⁰ from the printed answer |
| Application 3 errors, x = 0.1 to 0.9 | 2.46 × 10⁻¹⁰ to 2.82 × 10⁻⁹ | printed answer allows only 9.5 × 10⁻¹¹ to 8.6 × 10⁻¹⁰ |
| Application 3 recovered x², x³ coefficients | 1 and −1 | 1 + 1.688 × 10⁻⁸ and −(1 + 1.783 × 10⁻⁸); fits the table to 0.09 % |
| Application 4 error at x = 1 | 0 | 6.4886 × 10⁻¹³ from the printed answer |
| Boundary conditions, Applications 3 and 4 | y(0) = 0, y(1) = 1 | the stated exact solutions both give y(1) = 0 |

That last row is worth a sentence of its own. Both problems print the boundary condition y(1) = 1, but both stated exact solutions vanish at x = 1, and both error tables are 0 there. The condition that was actually imposed is y(1) = 0.

None of this touches the paper's conclusion. The least-squares polynomial method really is three to four orders of magnitude more accurate than the spline collocation it is compared against, and on Applications 1, 2 and 4 it is exact to round-off. What fails is reproducibility: a reader who types in the printed answers gets different errors from the printed ones, and cannot type in the forcing functions at all.

## How we made the graphs

The charts and every number above come from `scripts/blog-figures/fractional-forcing-rebuilt-caputo-power-rule.mjs` in fibub's public code. It imports `caputoPower` (the exact power rule), `caputo` (the numerical Grünwald-Letnikov derivative with Richardson extrapolation) and `rgamma` (the reciprocal Gamma function) from `src/lib/sci/fractional-derivatives.ts`, the maths behind the [[fractional-derivatives]] tool.

The inputs are the paper's four equations, its four stated exact solutions, its two printed approximate solutions and its two error tables, all from the paper's own text. The rebuilt forcing functions and the convergence study are the tool's output, not the paper's. The recovered coefficients in Step 3 are a **one-parameter least-squares fit**, constrained by the paper's printed linear coefficient and by its own zero at x = 1; the fit is ours, and we state the residual so a reader can judge it.

## How we test the maths

On every change to fibub, `node tests/sci.mjs` runs the per-tool checks, and `tests/eqviz2/fractional-derivatives.mjs` pins this module against closed forms:

- The half-derivative of t must equal 2√(t/π) exactly, and the Caputo derivative of t² must equal Γ(3)/Γ(3−α) t^(2−α) for every α.
- The Mittag-Leffler function must satisfy E₂(−x²) = cos x, and the fractional relaxation equation D^α y = −y with y(0) = 1 must return E_α(−t^α).
- The sticky random walk's mean squared distance must grow like t^α/Γ(1+α).

New with this article, in `tests/sci-tools/fractional-derivatives.mjs`: the four orders the paper uses must give the closed-form power-rule values at x = 1 (for example D^1.5 x² = 4/√π = 2.256758…, and D^0.3(x² − x³) = 2/Γ(2.7) − 6/Γ(3.7)) to one part in 10¹²; the numerical Caputo derivative must reach those values to better than 10⁻⁶ with 2,560 steps and must show an observed order of 2 in the step; and the one-parameter residual recovered from the paper's Application 3 table must reproduce all nine printed errors to better than 1 part in 500 of the largest.

## Check it yourself

On the [[fractional-derivatives]] tool page, in the *Derivative of order α* tab:

1. Type **t^2 - t^3** into *Function f(t), for t from 0*.
2. Leave the kind on **Caputo**.
3. Set *α* to **0.3** and *t up to* to **1**.
4. Hover or tap at the right-hand end of the curve. At t = 1 it reads about **−0.1439**, which is 2/Γ(2.7) − 6/Γ(3.7) = 1.294762 − 1.438624, the fractional part of Application 3's forcing function at x = 1.
5. Now type **t^2** and set *α* to **1.5**. At t = 1 the curve reads **2.2568**, which is 4/√π, and the dashed grey closed-form curve lies on top of it. This is Application 2's fractional term.
6. Set *α* to **0.7** and type **t^5 - t^4**: at t = 1 you get **−0.4412**, that is 2.710228 − 3.151428, Application 4's fractional term.
7. The *Numbers* card prints *Largest error vs closed form* whenever a closed form exists, which is the convergence of Figure 1 in one line.

## What researchers can use it for

- **Rebuild a benchmark whose right-hand side did not survive the PDF.** If a paper states the exact solution and the operator, the forcing function is forced, and [[fractional-derivatives]] gives it in one call. Publish f(x) with its Gamma factors written out, not only as a formula.
- **Test any printed approximate solution at the ends of the interval first.** A boundary point where the method is exact is a free, assumption-free check on the printed coefficients, and it needs no fractional arithmetic at all.
- **Recover rounded coefficients from an error table.** An error column over n points is n equations; the boundary conditions supply more. Here two of the paper's own numbers plus one fit recovered digits the paper rounded away.
- **Measure your fractional-derivative code before trusting it.** The order-2 convergence in Figure 1 took four lines; a scheme that is only first order will tell you so at once.
- **Teaching.** These four problems make a complete, self-contained worked set for a numerical-methods class: polynomial solutions, known answers, and a real reproducibility lesson attached.

## The fine print

This article audits arithmetic and reproducibility. It says nothing about the engineering uses of the Bagley-Torvik equation and should not be read as advice about any physical design.

The four equations, four exact solutions, two printed approximate solutions, two error tables and the boundary conditions are taken from the paper's text; we have not reproduced its tables or figures. Several of the paper's formulas lose their superscripts and Gamma symbols when the PDF is read by machine, so the forcing functions in Step 1 are **our reconstruction** from the stated operators and exact solutions, each cross-checked against a surviving fragment of the paper's own text, and we read the two printed polynomials and both error tables twice, in separate reads of the PDF, before drawing any conclusion from them. The licence line (CC BY 4.0) is printed on the conference PDF and we checked it there on 2026-12-08; the paper carries no retraction or correction notice.
