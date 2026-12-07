---
title: "Ten Jimusar shale oil wells fitted with Arps exponents above 2, and what that costs"
summary: "A 2022 study fits decline curves to ten shale oil wells with b from 1.25 to 5.06. We recover the missing unit of Di and show why there is no final reserve."
tools: [decline-curve, well-test-analyser, curve-fitter, npv-irr-calculator]
updated: 2026-11-30
sources:
  - "Luo S, Su H (2022), Study on the Production Decline Characteristics of Shale Oil: Case Study of Jimusar Field, Frontiers in Energy Research 10: 845651, doi:10.3389/fenrg.2022.845651. Licence read verbatim from the publisher's PDF and confirmed on Crossref, 2026-11-30: 'This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY).' Received 30 December 2021, published 27 May 2022. Values quoted here: the Arps hyperbolic decline written as q = qi (1 + b Di t) to the power -1/b with t in days, qi the initial production rate, Di the initial decline rate and b the decline exponent; for ten horizontal wells, the fitted b and Di (2.56 and 0.224; 5.06 and 0.370; 2.20 and 0.025; 3.60 and 0.105; 2.17 and 0.046; 1.37 and 0.019; 2.88 and 0.011; 1.25 and 0.012; 2.77 and 0.103; 2.65 and 0.051), with peak daily production of 69.5, 17.9, 31.0, 36.2, 39.7, 52.1, 68.9, 80.0, 31.6 and 74.0 t, cumulative oil production of 23274.3, 8399.7, 10252.9, 17135.5, 5575.3, 9086.9, 15789.0, 21297.0, 3178.7 and 7590.4 t, and production times of 2391, 1775, 1328, 1823, 422, 511, 608, 656, 390 and 253 days. The paper also fits a stretched-exponential model and a Duong model, which we do not use."
  - "Arps, J. J. (1945), Analysis of decline curves, Transactions of the AIME 160: 228-247 (the original exponential, hyperbolic and harmonic forms and the 0 < b <= 1 range). Robertson, S. (1988) and later shale practice introduced the terminal exponential decline used to bound a hyperbolic forecast."
paper:
  title: "Study on the Production Decline Characteristics of Shale Oil: Case Study of Jimusar Field"
  authors: "Luo S, Su H"
  journal: "Frontiers in Energy Research"
  year: 2022
  doi: "10.3389/fenrg.2022.845651"
  url: "https://doi.org/10.3389/fenrg.2022.845651"
  licence: "CC BY 4.0"
  reviewed: true
---

Shale oil wells decline steeply and then refuse to stop, which is why the hundred-year-old Arps decline curve is still the workhorse of reserves estimation and still argued about. A 2022 study in *Frontiers in Energy Research* fits three decline models to ten horizontal wells in the Jimusar field in northwest China and prints the fitted parameters for each. The Arps part of that table is a gift to anyone with a decline-curve tool: it gives a decline exponent *b* and an initial decline rate *Di* for every well, alongside each well's peak rate, cumulative oil and days on production — four numbers for a two-parameter curve, so the table checks itself. This article does that check with the [[decline-curve]] tool: it recovers the time unit the paper leaves out, and then shows what a *b* above 1 does to a reserve estimate. For the pressure-transient side of the same wells see the [[well-test-analyser]], and for fitting any other curve shape, the [[curve-fitter]].

## The paper in brief

Jimusar is a tight, low-permeability shale oil play, developed with long horizontal wells and multi-stage hydraulic fracturing — the paper's ten example wells have between 15 and 35 fracture stages and took 16,000 to 70,000 m³ of fracturing fluid. The authors select ten "typical" wells with long enough records, and fit three decline models to each: **Arps hyperbolic decline (AHD)**, written in the paper as

> q = qi (1 + b Di t)^(−1/b),   t in days,

a **stretched exponential** with parameters n and τ, and the **Duong** model with parameters a and m. They report that negative fitted parameters forced them to discard some fits (three wells for Arps, four for the stretched exponential, nineteen for Duong), and conclude that the stretched exponential gives the more satisfactory predictions overall, with the three curves close together for a couple of wells.

What the paper does not give is the **unit of Di**. It says t is in days and that Di is "the initial decline rate", and leaves it there. It also gives no estimated ultimate recovery, no economic limit and no forecast period. And its own table headings slip: the column headed "Production time (day)" holds the year the well started (2012, 2013, 2018...), while the days on production sit in a column headed "Valid date (day)"; the peak daily production column is labelled in tonnes rather than tonnes per day; and the first well's cumulative oil is printed with the comma in the wrong place ("2,3274.3" for 23,274.3 t). None of that affects the fits, but it does mean a reader has to work out which column is which before using the table.

**Our assumption for the check below:** the Arps *qi* is taken to be the peak daily production the paper lists, because the fitting table gives no qi of its own. That is what the paper's own definition implies — qi is the initial production rate and the fit starts at the peak — but it is an assumption, and it is the main reason the agreement below is good rather than exact.

## Checked with the tools

### 1. The decline rate is per day

The tool's `cumulative` function integrates the Arps curve in closed form. For each well we know *b*, *Di*, *qi* and the number of days on production, so the predicted cumulative oil follows — and the paper separately prints the **measured** cumulative oil. Reading Di as per day, per month or per year gives three candidate predictions, and only one of them can be right.

<!-- fig:units -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Ratio of the Arps cumulative production to the measured cumulative oil for all ten wells, with the published decline rate read as per day, per month and per year. Only the per-day reading clusters around 1." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Does the decline rate mean per day, month or year?</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Does the decline rate mean per day, month or year?</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="210.1" y2="210.1" style="stroke:var(--line)"/><text x="52" y="214.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="148.1" y2="148.1" style="stroke:var(--line)"/><text x="52" y="152.1" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="111.9" y2="111.9" style="stroke:var(--line)"/><text x="52" y="115.9" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="66.3" y2="66.3" style="stroke:var(--line)"/><text x="52" y="70.3" text-anchor="end" style="fill:var(--muted)">5</text><line x1="77.9" x2="77.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="77.9" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="177.5" x2="177.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="177.5" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="227.3" x2="227.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="227.3" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="277.1" x2="277.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="277.1" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="326.9" x2="326.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="326.9" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="376.7" x2="376.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="376.7" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="426.5" x2="426.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="426.5" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="526.1" x2="526.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="526.1" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Well (in the order the paper lists them)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Arps cumulative ÷ measured cumulative</text><line x1="58" x2="546" y1="210.1" y2="210.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="205.1" text-anchor="end" style="fill:var(--muted)">perfect agreement</text><circle cx="77.9" cy="243.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="127.7" cy="214.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="177.5" cy="214.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="227.3" cy="223.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="277.1" cy="222" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="326.9" cy="223.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="376.7" cy="187.1" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="426.5" cy="234" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="476.3" cy="204.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="526.1" cy="214.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="77.9" cy="131" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="127.7" cy="155.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="177.5" cy="114.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="227.3" cy="144.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="277.1" cy="131.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="326.9" cy="126.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="376.7" cy="131" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="426.5" cy="139.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="476.3" cy="118.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="526.1" cy="143.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="77.9" cy="67.2" r="3" style="fill:var(--ink);opacity:1"/><circle cx="127.7" cy="118.3" r="3" style="fill:var(--ink);opacity:1"/><circle cx="177.5" cy="89.7" r="3" style="fill:var(--ink);opacity:1"/><circle cx="227.3" cy="104.7" r="3" style="fill:var(--ink);opacity:1"/><circle cx="277.1" cy="114.1" r="3" style="fill:var(--ink);opacity:1"/><circle cx="326.9" cy="115.2" r="3" style="fill:var(--ink);opacity:1"/><circle cx="376.7" cy="123.7" r="3" style="fill:var(--ink);opacity:1"/><circle cx="426.5" cy="130.5" r="3" style="fill:var(--ink);opacity:1"/><circle cx="476.3" cy="93.5" r="3" style="fill:var(--ink);opacity:1"/><circle cx="526.1" cy="130.9" r="3" style="fill:var(--ink);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Di per day</text><circle cx="161" cy="36" r="4" style="fill:var(--c-tools)"/><text x="172" y="40" style="fill:var(--muted)">Di per month</text><circle cx="273.4" cy="36" r="4" style="fill:var(--ink)"/><text x="284.4" y="40" style="fill:var(--muted)">Di per year</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. For each of the ten wells, the cumulative oil the published Arps parameters predict over the published production time, divided by the cumulative oil the paper measured. Reading the decline rate as "per day" lands within about 15 % for eight of the ten wells; per month and per year overshoot by two to five times.</figcaption></figure>
<!-- /fig:units -->

| Reading of Di | Geometric mean of predicted ÷ measured | Range | Mean absolute error |
|---|---|---|---|
| **per day** | **0.912** | 0.69 to 1.29 | **14.6 %** |
| per month | 2.350 | 1.84 to 2.91 | 137 % |
| per year | 3.108 | 2.42 to 4.95 | 218 % |

Read as **per day**, the Arps integral lands within 15 % of the measured cumulative oil on average, and within 6 % for four of the ten wells. Read as per month or per year it overshoots by a factor of two to five on every single well. The answer is not ambiguous, and the remaining 15 % scatter is what you would expect from treating the peak rate as qi, from shut-in periods (the paper mentions one well shut in for 200-400 days after its peak), and from real wells not being exactly hyperbolic.

A second, independent confirmation comes from the physics. Using the per-day reading, the tool's `effectiveDecline` puts the **first-year decline between 58.5 % and 87.6 %** across the ten wells, with a median near 77 %. That is squarely in the range published for tight-oil wells. The per-month reading would make those first-year declines indistinguishable from 100 %.

### 2. Every well was fitted with b above 1, and most above 2

Arps set out the hyperbolic form for **0 < b ≤ 1**, and the useful physical range for boundary-dominated flow stops at 1; shale practice stretches it to about 2 for the long transient-flow period. The paper's ten fitted exponents are 1.25, 1.37, 2.17, 2.20, 2.56, 2.65, 2.77, 2.88, 3.60 and 5.06. **All ten are above 1 and eight are above 2.**

That is not a slip, it is what an unconstrained least-squares fit does to three or four years of a steeply declining shale well: the data cannot tell a very large *b* apart from a slightly different *Di*. The consequence is arithmetic, not opinion. For b ≥ 1 the Arps cumulative

> Np(t) = qi^b / ((1 − b) Di) × (qi^(1−b) − q(t)^(1−b))

has **no finite limit as t grows**. There is no estimated ultimate recovery to quote; there is only the cumulative at whatever cut-off you choose, and the choice does most of the work:

| Well (b) | 10 years | 30 years | 50 years | 100 years | 500 years |
|---|---|---|---|---|---|
| JHW036 (b = 1.25) | 32.9 kt | 47.4 kt | 55.3 kt | 67.5 kt | 103.2 kt |
| JHW032 (b = 1.37) | 18.0 kt | 26.7 kt | 31.8 kt | 39.8 kt | 65.5 kt |
| JHW015 (b = 5.06) | 14.2 kt | 34.3 kt | 51.8 kt | 90.3 kt | 328.4 kt |

The well with b = 5.06 produces more in its second century than in its first three decades, which is a statement about the model and not about the rock. The tool's interface caps the exponent at 2 for exactly this reason: its *Largest b allowed* choice offers 1 (boundary-dominated flow) or 2 (tight and shale wells), and nothing above.

### 3. A decline floor is what makes the number usable

The standard repair is a **terminal decline**: once the hyperbolic curve's own decline rate falls to some floor — 5 to 10 % a year is normal for shale — the forecast switches to a plain exponential, and the reserve becomes finite. The tool does this with one field, and `switchTime` says when the handover happens.

<!-- fig:eur -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Cumulative oil for well JHW036 from the published hyperbolic parameters: the plain curve keeps climbing past 67,000 tonnes at 100 years, while adding a 5 per cent a year terminal decline at 15.4 years caps the estimate near 54,500 tonnes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A b of 1.25 has no final reserve; a decline floor gives one</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A b of 1.25 has no final reserve; a decline floor gives one</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="210.3" y2="210.3" style="stroke:var(--line)"/><text x="52" y="214.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--line)"/><text x="52" y="152.7" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Years from first oil</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cumulative oil (thousand tonnes)</text><line x1="58" x2="546" y1="206.3" y2="206.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="201.3" text-anchor="end" style="fill:var(--muted)">produced by the paper’s cut-off</text><line x1="133.2" x2="133.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="137.2" y="90" text-anchor="start" style="fill:var(--muted)">floor takes over</text><path d="M58 272L62.9 234.7L67.8 219.2L72.6 208.6L77.5 200.4L82.4 193.7L87.3 187.9L92.2 182.8L97 178.3L101.9 174.2L106.8 170.4L111.7 167L116.6 163.7L121.4 160.7L126.3 157.9L131.2 155.2L136.1 152.6L141 150.2L145.8 147.8L150.7 145.6L155.6 143.5L160.5 141.4L165.4 139.5L170.2 137.6L175.1 135.7L180 134L184.9 132.2L189.8 130.6L194.6 128.9L199.5 127.4L204.4 125.8L209.3 124.3L214.2 122.9L219 121.5L223.9 120.1L228.8 118.7L233.7 117.4L238.6 116.1L243.4 114.8L248.3 113.6L253.2 112.4L258.1 111.2L263 110L267.8 108.9L272.7 107.7L277.6 106.6L282.5 105.6L287.4 104.5L292.2 103.4L297.1 102.4L302 101.4L306.9 100.4L311.8 99.4L316.6 98.4L321.5 97.5L326.4 96.5L331.3 95.6L336.2 94.7L341 93.8L345.9 92.9L350.8 92L355.7 91.2L360.6 90.3L365.4 89.5L370.3 88.6L375.2 87.8L380.1 87L385 86.2L389.8 85.4L394.7 84.6L399.6 83.8L404.5 83.1L409.4 82.3L414.2 81.6L419.1 80.8L424 80.1L428.9 79.4L433.8 78.7L438.6 77.9L443.5 77.2L448.4 76.5L453.3 75.9L458.2 75.2L463 74.5L467.9 73.8L472.8 73.2L477.7 72.5L482.6 71.9L487.4 71.2L492.3 70.6L497.2 69.9L502.1 69.3L507 68.7L511.8 68.1L516.7 67.5L521.6 66.9L526.5 66.3L531.4 65.7L536.2 65.1L541.1 64.5L546 63.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L62.9 234.7L67.8 219.2L72.6 208.6L77.5 200.4L82.4 193.7L87.3 187.9L92.2 182.8L97 178.3L101.9 174.2L106.8 170.4L111.7 167L116.6 163.7L121.4 160.7L126.3 157.9L131.2 155.2L136.1 152.6L141 150.2L145.8 147.9L150.7 145.7L155.6 143.6L160.5 141.6L165.4 139.7L170.2 138L175.1 136.3L180 134.6L184.9 133.1L189.8 131.7L194.6 130.3L199.5 129L204.4 127.7L209.3 126.5L214.2 125.4L219 124.3L223.9 123.3L228.8 122.4L233.7 121.5L238.6 120.6L243.4 119.8L248.3 119L253.2 118.2L258.1 117.5L263 116.8L267.8 116.2L272.7 115.6L277.6 115L282.5 114.5L287.4 113.9L292.2 113.5L297.1 113L302 112.5L306.9 112.1L311.8 111.7L316.6 111.3L321.5 111L326.4 110.6L331.3 110.3L336.2 110L341 109.7L345.9 109.4L350.8 109.1L355.7 108.9L360.6 108.6L365.4 108.4L370.3 108.2L375.2 108L380.1 107.8L385 107.6L389.8 107.4L394.7 107.3L399.6 107.1L404.5 106.9L409.4 106.8L414.2 106.7L419.1 106.5L424 106.4L428.9 106.3L433.8 106.2L438.6 106.1L443.5 106L448.4 105.9L453.3 105.8L458.2 105.7L463 105.6L467.9 105.5L472.8 105.5L477.7 105.4L482.6 105.3L487.4 105.3L492.3 105.2L497.2 105.1L502.1 105.1L507 105L511.8 105L516.7 104.9L521.6 104.9L526.5 104.9L531.4 104.8L536.2 104.8L541.1 104.7L546 104.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Arps hyperbolic as published (b = 1.25)</text><line x1="364.8" x2="376.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="380.8" y="40" style="fill:var(--muted)">with a 5 % a year decline floor</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Cumulative oil for well JHW036 from its published b = 1.25 and Di = 0.012 per day. Because b is above 1 the hyperbolic curve has no finite limit, so a reserve can only be quoted with a cut-off; a 5 % a year decline floor, which the Decline curve tool applies for you, caps it at about 54,500 tonnes.</figcaption></figure>
<!-- /fig:eur -->

For JHW036 (b = 1.25, Di = 0.012 per day):

| Treatment | Switch | Final estimate |
|---|---|---|
| no floor, read at 30 years | — | 47.4 kt |
| no floor, read at 100 years | — | 67.5 kt |
| **5 % a year floor** | at 15.4 years, when the rate is 2.28 t/d | **54.5 kt** |
| **8 % a year floor** | at 9.4 years, when the rate is 3.36 t/d | **47.0 kt** |

The two floors differ by 16 % on the final answer — much less than the 44 % spread between reading the unbounded curve at 30 and 100 years, and far more defensible, because a floor is a statement about the field's abandonment behaviour rather than about a number you stopped reading. The same treatment gives **45.4 kt** for JI172_H and **162.0 kt** for JHW034 at a 5 % floor. The floor also changes well life: JHW036 reaches 1 t/d after **43.5 years** on the raw hyperbolic curve and **31.5 years** with the floor.

### 4. Can the tool get the paper's parameters back?

To check the published triples are self-consistent rather than merely printed, we rebuilt one well's curve from its own parameters — 44 monthly rates for JI36_H from b = 2.20, Di = 0.025 per day and qi = 31.0 t/d, rounded to 0.01 t/d, exactly what a published data table looks like — and fitted it again.

| Fit | qi (t/d) | Di (per day) | b | R² | Cumulative at 1328 days |
|---|---|---|---|---|---|
| truth (the paper's values) | 31.0 | 0.025 | 2.20 | — | 9,780 t |
| hyperbolic, b free to 6 (library only) | **30.999 ± 0.023** | **0.02502 ± 0.00006** | **2.201 ± 0.0007** | 0.9999992 | 9,780 t |
| hyperbolic, b capped at 2 (what the tool offers) | 26.84 ± 0.58 | 0.01478 ± 0.00109 | 2.000 | 0.99828 | 9,704 t |
| exponential (b = 0) | 14.23 | 0.00119 | 0 | 0.8147 | 9,484 t |
| harmonic (b = 1) | 18.35 | 0.00322 | 1 | 0.9371 | 9,485 t |

Two things stand out. The free fit recovers the published parameters to four figures, so the paper's triple is internally consistent and was not mistyped. And the capped fit is a good illustration of why the cap costs little in practice: clipping b from 2.20 to 2.00 drags qi down by 13 % and Di down by 41 %, yet the **cumulative over the fitted period changes by only 0.8 %**. The parameters of a high-b hyperbolic fit are nearly unidentifiable; the volume under the curve is not. Quote the volume, not the exponent.

| Paper says | Tool gives |
|---|---|
| Di = 0.224, 0.370, 0.025 ... (no unit) | per day: the only reading that reproduces the measured cumulative oil (14.6 % mean error, against 137 % and 218 %) |
| b = 1.25 to 5.06 for all ten wells | all above the Arps range; eight above the tool's own cap of 2 |
| no EUR reported | none exists for b ≥ 1 without a cut-off; 47.4 kt at 30 years and 67.5 kt at 100 years for JHW036 |
| — | with a 5 % a year decline floor, JHW036's estimate is 54.5 kt, switching at 15.4 years |
| b = 2.20, Di = 0.025, qi = 31.0 for JI36_H | refitted from its own curve: 2.201, 0.02502, 30.999 |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/jimusar-shale-oil-arps-b-exponent-above-two.mjs` in fibub's public code. It uses six functions from `src/lib/sci/eng-decline.ts`, the maths behind the [[decline-curve]] tool:

- `rate(p, t, terminal)` for the Arps curve, with the optional switch to exponential decline,
- `cumulative(p, t, terminal)` for the closed-form volume under it, which is where the unit test and all the reserve figures come from,
- `switchTime(p, terminal)` for when a decline floor takes over and `timeToRate(p, qLimit)` for the time to an economic limit,
- `effectiveDecline(p, days)` for the first-year decline, and `fitArps(t, q, model, space, bMax)` for the refit in section 4.

Inputs quoted from the paper: the ten triples of b and Di, each well's peak daily production, cumulative oil and days on production, and the form of its Arps equation. **Our assumptions:** that qi equals the printed peak daily production; that a month is 30.4375 days and a year 365.25 days for the unit test; that a decline floor of 5 or 8 % a year is representative of shale practice; and, in section 4, that a clean 44-point monthly series rounded to 0.01 t/d stands in for a published data table. The paper's own production data are not public, so section 4 is a **recovery test on a synthetic curve**, not a refit of its measurements.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/decline-curve.mjs` on every change to fibub, pinning the Arps maths against an independent Python implementation:

- all six fits of the made-up example well (exponential, hyperbolic and harmonic, each on rates and on log rates) must match `scipy.optimize.curve_fit` in both parameters and standard errors: the hyperbolic fit on rates must give qi 799.885, Di 2.91328 × 10⁻³ and b 0.710706;
- the closed-form `cumulative` must match `scipy.integrate.quad` — 622,606.39 bbl to the economic limit, and 677,679.52 bbl to 10,000 days with a 6 % a year terminal decline — and must equal a Simpson integration of `rate` for b = 0, 1 and 1.5;
- `timeToRate` must match `brentq` (6,161.749 days to 20 bbl/d), `switchTime` must put the terminal switch at 8,082.451 days, and the rate must be continuous across it.
- New with this article: the published parameters of JHW036 (b = 1.25, Di = 0.012 per day, qi = 80 t/d) must give a cumulative of 47,405.69 t at 30 years and 67,492.68 t at 100 years; with a 5 % a year decline floor the switch must fall at 5,629.98 days and the bounded estimate at 54,470.70 t; and refitting JI36_H's own curve with b free to 6 must return b = 2.2007, Di = 0.0250157 and qi = 30.9986.

## Check it yourself

On the [[decline-curve]] page, in the *Production data* card:

1. Replace the example in *Time and rate* with 24 monthly rates built from JI36_H's published parameters, one pair per line: **1, 19.82**; **2, 15.89**; **3, 13.71**; **4, 12.26**; **5, 11.21**; **6, 10.4**; **7, 9.76**; **8, 9.22**; **9, 8.77**; **10, 8.39**; **11, 8.05**; **12, 7.75**; **13, 7.49**; **14, 7.25**; **15, 7.04**; **16, 6.84**; **17, 6.66**; **18, 6.5**; **19, 6.34**; **20, 6.2**; **21, 6.07**; **22, 5.95**; **23, 5.83**; **24, 5.72**.
2. Set *Time column is in* to **months**, *Rate unit (volume)* to **t**, *Rate is per* **day**, *Model for the forecast* to **Hyperbolic**, *Largest b allowed* to **2**, *Economic limit (rate)* to **1** and *Longest forecast (years)* to **30**. Leave *Terminal decline* empty.
3. The fit reads **qi 27.5 t/d, Di 0.016 per day, b 2.00, R² 0.9989**, and the forecast gives **EUR about 29,900 t** — but look at the forecast end: it stops at the 30-year limit with the rate still at **1.47 t/d**, because a b of 2 never reaches the economic limit.
4. Now type **5** into *Terminal decline (% per year)*. The forecast now **does** reach 1 t/d, at **28.1 years**, and the EUR falls to about **27,200 t**, 9 % lower. That difference is the whole argument of section 3 in one field.
5. Change *Largest b allowed* to **1**. R² drops to **0.957** and qi to **20.2 t/d**: the data clearly want a b above 1, which is the trap the paper's unconstrained fits fell into.
6. Read the *All three models* table at the bottom: the exponential fit manages R² **0.866** on the same points. Decline model choice is not cosmetic.

## What researchers can use it for

- **Recover a missing unit** from a published parameter table by integrating the curve and comparing with a reported cumulative — the same trick works for any model whose integral is known.
- **Bound a hyperbolic forecast properly**: set a terminal decline rather than quoting the curve at an arbitrary year, and report the floor you used.
- **Test whether a reported b is identifiable** by refitting the same curve with the exponent capped: if the cumulative barely moves while the parameters move a lot, the parameters should not be interpreted.
- **Compare exponential, hyperbolic and harmonic fits on one data set** before choosing, with R² and standard errors for each.
- **Carry a reserve estimate into economics** by taking the forecast volumes into the [[npv-irr-calculator]], where the difference between a 5 % and an 8 % floor shows up as a discounted cash flow.

## The fine print

- Taking the printed peak daily production as the Arps qi is **our assumption**; the fitting table gives no qi. A fit that starts a few months after the peak would shift Di and shrink the residual 15 %.
- The 15 % mean deviation in the unit test is not evidence of an error in the paper. Real wells are shut in, worked over and recompleted, and none of that is in an Arps curve.
- We used only the paper's Arps fits. It also fits a stretched exponential and a Duong model, and concludes that the stretched exponential works better; nothing here contradicts that.
- The reserve figures are model arithmetic, not reserves. A booked reserve needs an economic limit, operating costs, well interventions and a competent person's judgement.
- Section 4 refits a synthetic curve built from the paper's own parameters, not its production data, which are not public.
