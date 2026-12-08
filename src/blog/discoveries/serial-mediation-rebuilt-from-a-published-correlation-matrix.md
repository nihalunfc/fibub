---
title: "A serial mediation rebuilt from its published correlation matrix"
summary: "From one table of means, SDs and correlations, fibub's Path analysis tool recovers a 2026 study's whole two-mediator chain, and finds two effects that do not fit."
tools: [path-analysis, mediation-analysis, correlation-matrix]
updated: 2026-12-08
sources:
  - "Zhao, S., Song, G., Xiang, Y., Tian, P., Zhou, X., Zhang, R. and Zhao, X. (2026), Digital literacy is associated with digital teaching self-efficacy among pre-service physical education teachers: the indirect roles of professional identity and teaching self-efficacy, Frontiers in Psychology 17: 1886664, doi:10.3389/fpsyg.2026.1886664. Licence CC BY, printed on the article's own PDF page, checked 2026-12-08. Values used here: n = 776; the means, standard deviations and the six correlations of the four scales; the six path coefficients with their standard errors, t values and standardised betas; and the six bootstrap effects with their 95 % intervals (5,000 resamples)."
  - "Hayes, A. F. (2018), Introduction to Mediation, Moderation, and Conditional Process Analysis, 2nd edition, Guilford Press (the serial two-mediator model and the decomposition of the total effect)."
paper:
  title: "Digital literacy is associated with digital teaching self-efficacy among pre-service physical education teachers: the indirect roles of professional identity and teaching self-efficacy"
  authors: "Zhao S, Song G, Xiang Y, Tian P, Zhou X, Zhang R, Zhao X"
  journal: "Frontiers in Psychology"
  year: 2026
  doi: "10.3389/fpsyg.2026.1886664"
  url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1886664/full"
  licence: "CC BY 4.0"
  reviewed: true
---

A mediation analysis is usually reported as a result you have to take on trust: the raw data stay with the authors, and the reader sees a path diagram and a table of bootstrap intervals. That is not actually necessary. For any model built only from linear regressions on the same people, the **means, standard deviations, correlations and the sample size are enough** — a covariance matrix contains everything the estimator ever sees. A 2026 paper in *Frontiers in Psychology* prints all of that for 776 trainee physical-education teachers, so we rebuilt its entire two-mediator chain in fibub's [[path-analysis|Path analysis]] tool. Every path, every standard error and every bootstrap interval comes back; two of the printed effects do not fit the table they are supposed to come from. For single-mediator work [[mediation-analysis]] does the same job with a simpler form, and [[correlation-matrix]] is where a published matrix gets checked before you use it.

## The paper in brief

The study surveyed **776 pre-service physical-education teachers** on four scales: **digital literacy** (DL), **professional identity** (PI), general **teaching self-efficacy** (TSE) and **digital teaching self-efficacy** (DTSE), the outcome. The model is a *serial* mediation: digital literacy is thought to raise professional identity, professional identity to raise teaching self-efficacy, and both in turn to raise digital teaching self-efficacy, with digital literacy also acting directly.

The paper reports six paths, all highly significant, and four effects with bootstrap intervals from 5,000 resamples: a **total effect of 0.4141**, a **direct effect of 0.2494**, a **total indirect effect of 0.1640**, and three specific indirect routes — through professional identity (0.0651), through teaching self-efficacy (0.0703) and the serial chain through both (0.0282). None of the intervals crosses zero, so the authors conclude that both mediators carry part of the effect and the chain route is real.

## Checked with the tools

Everything here is a **recomputation from the paper's printed summary statistics**. The only inputs are its four standard deviations, its six correlations, n = 776, and the model as the paper describes it. No raw data and no simulated data are involved.

**Step 1: the table is self-consistent, which is what makes the rest meaningful.** Each standardised coefficient should equal the unstandardised one times the ratio of the predictor's standard deviation to the outcome's. All six reproduce from the paper's own numbers: 0.604 × 0.856 ÷ 1.251 = 0.4133 against a printed 0.413; 0.148 × 1.481 ÷ 0.812 = 0.2699 against 0.270; and so on for the other four, each to the last printed digit. Dividing each coefficient by its standard error reproduces each printed *t* to within rounding (0.110 ÷ 0.022 = 5.00 against a printed 4.936, which implies a standard error of 0.0223 — exactly what the full model gives). Table 2 and Table 5 of the paper were produced by the same software run on the same people.

**Step 2: the tool rebuilds the model from the matrix.** We wrote the four standard deviations and six correlations into a covariance matrix, typed the model as three lines (`PI ~ DL`, `TSE ~ DL + PI`, `DTSE ~ DL + PI + TSE`) and gave the tool n = 776. It returns:

| Path | Paper b (SE) | Rebuilt b (SE) | Paper β | Rebuilt β |
|---|---|---|---|---|
| DL → PI | 0.604 (0.048) | **0.6036 (0.0478)** | 0.413 | 0.4130 |
| DL → TSE | 0.472 (0.061) | **0.4745 (0.0608)** | 0.273 | 0.2743 |
| PI → TSE | 0.315 (0.042) | **0.3146 (0.0416)** | 0.266 | 0.2657 |
| DL → DTSE | 0.249 (0.033) | **0.2480 (0.0326)** | 0.263 | 0.2614 |
| PI → DTSE | 0.110 (0.022) | **0.1104 (0.0223)** | 0.170 | 0.1700 |
| TSE → DTSE | 0.148 (0.019) | **0.1476 (0.0185)** | 0.270 | 0.2692 |

Five of the six coefficients land within one unit of the paper's last printed decimal, and **all six standard errors match**. The explained variance follows too: 17.1 % for professional identity, 20.6 % for teaching self-efficacy and 29.5 % for the outcome. A detail worth noting: this model is **saturated** (nine free parameters for nine distinct statistics), so the tool reports df = 0, χ² = 0, CFI = 1 and RMSEA = 0. Those are not evidence of a good model; they mean there is nothing left to test. The baseline χ² of 595.6 on 6 df only says the four variables are correlated.

**Step 3: giving the published table a rounding budget.** Every correlation and standard deviation is printed to three decimals, so each may be anywhere within half a unit of its last place. We sampled that ten-dimensional box 6,000 times and recorded how far each effect can move. The result is a hard range for every published number.

<!-- fig:box -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 334" role="img" aria-label="The six effects of the published serial mediation. Each rebuilt value carries a bar showing the whole range the printed correlation matrix allows once every entry is given its rounding slack. The printed values for the indirect effect through professional identity, and for the total effect, fall outside their bars." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Published effects against what the summary table allows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Published effects against what the summary table allows</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="223.7" y2="223.7" style="stroke:var(--line)"/><text x="52" y="227.7" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="175.5" y2="175.5" style="stroke:var(--line)"/><text x="52" y="179.5" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="127.2" y2="127.2" style="stroke:var(--line)"/><text x="52" y="131.2" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="546" y1="79" y2="79" style="stroke:var(--line)"/><text x="52" y="83" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="91.7" x2="91.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="91.7" y="289" text-anchor="middle" style="fill:var(--muted)">via PI</text><line x1="175.8" x2="175.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="175.8" y="289" text-anchor="middle" style="fill:var(--muted)">via TSE</text><line x1="259.9" x2="259.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="259.9" y="289" text-anchor="middle" style="fill:var(--muted)">serial</text><line x1="344.1" x2="344.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="344.1" y="289" text-anchor="middle" style="fill:var(--muted)">indirect</text><line x1="428.2" x2="428.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="428.2" y="289" text-anchor="middle" style="fill:var(--muted)">direct</text><line x1="512.3" x2="512.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="512.3" y="289" text-anchor="middle" style="fill:var(--muted)">total</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Effect of digital literacy on digital teaching self-efficacy</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Unstandardised effect</text><circle cx="91.7" cy="239.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="175.8" cy="238.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="259.9" cy="258.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="344.1" cy="192.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="428.2" cy="152.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="512.3" cy="72.9" r="3" style="fill:var(--c-blog);opacity:1"/><line x1="91.7" x2="91.7" y1="240.1" y2="239.6" style="stroke:var(--c-blog)"/><line x1="175.8" x2="175.8" y1="238.4" y2="238" style="stroke:var(--c-blog)"/><line x1="259.9" x2="259.9" y1="258.6" y2="258.4" style="stroke:var(--c-blog)"/><line x1="344.1" x2="344.1" y1="192.9" y2="192.2" style="stroke:var(--c-blog)"/><line x1="428.2" x2="428.2" y1="152.9" y2="151.7" style="stroke:var(--c-blog)"/><line x1="512.3" x2="512.3" y1="73.3" y2="72.4" style="stroke:var(--c-blog)"/><circle cx="105.1" cy="240.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="189.3" cy="238.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="273.4" cy="258.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="357.5" cy="192.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="441.7" cy="151.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="525.8" cy="72.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Rebuilt</text><circle cx="139.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="150.4" y="40" style="fill:var(--muted)">Printed</text><text class="fibub-mark" x="546" y="328" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The six effects. Bars show the full range each effect can take when every correlation and standard deviation in the published table is allowed its rounding slack of half a unit in the third decimal. The indirect effect through professional identity (printed 0.0651, range 0.0662 to 0.0670) and the total effect (printed 0.4141, range 0.4117 to 0.4136) lie outside.</figcaption></figure>
<!-- /fig:box -->

| Effect | Paper | Rebuilt | Range the table allows | Fits? |
|---|---|---|---|---|
| Indirect via PI | 0.0651 | 0.0666 | 0.0662 to 0.0670 | **no** |
| Indirect via TSE | 0.0703 | 0.0700 | 0.0696 to 0.0704 | yes |
| Serial, PI then TSE | 0.0282 | 0.0280 | 0.0278 to 0.0282 | yes |
| Total indirect | 0.1640 | 0.1647 | 0.1640 to 0.1654 | yes (at the edge) |
| Direct | 0.2494 | 0.2480 | 0.2468 to 0.2492 | no, by 0.0002 |
| Total | 0.4141 | 0.4126 | 0.4117 to 0.4136 | **no** |

Two numbers are clearly outside: the indirect effect through professional identity (0.0651 against a possible 0.0662 to 0.0670) and the total effect (0.4141 against 0.4117 to 0.4136). The direct effect misses the edge by 0.0002, which is small enough to be a rounding convention. Figure 3 asks what would make the smallest indirect effect come out at 0.0651: the correlation between professional identity and the outcome would have to be **0.3770** rather than the printed 0.380.

<!-- fig:sens -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="How the indirect effect through professional identity depends on one cell of the published correlation matrix. The printed correlation of 0.380 gives 0.0666; the printed effect of 0.0651 would need the correlation to be about 0.377." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The indirect effect through professional identity</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The indirect effect through professional identity</text><line x1="58" x2="546" y1="194.6" y2="194.6" style="stroke:var(--line)"/><text x="52" y="198.6" text-anchor="end" style="fill:var(--muted)">0.06</text><line x1="58" x2="546" y1="116.5" y2="116.5" style="stroke:var(--line)"/><text x="52" y="120.5" text-anchor="end" style="fill:var(--muted)">0.07</text><line x1="58" x2="546" y1="38.3" y2="38.3" style="stroke:var(--line)"/><text x="52" y="42.3" text-anchor="end" style="fill:var(--muted)">0.08</text><line x1="106.8" x2="106.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="106.8" y="271" text-anchor="middle" style="fill:var(--muted)">0.36</text><line x1="204.4" x2="204.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="204.4" y="271" text-anchor="middle" style="fill:var(--muted)">0.37</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">0.38</text><line x1="399.6" x2="399.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="399.6" y="271" text-anchor="middle" style="fill:var(--muted)">0.39</text><line x1="497.2" x2="497.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="497.2" y="271" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Correlation between professional identity and digital teaching self-efficacy</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Indirect effect via PI</text><line x1="58" x2="546" y1="154.8" y2="154.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="149.8" text-anchor="end" style="fill:var(--muted)">printed 0.0651</text><line x1="302" x2="302" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="56" text-anchor="start" style="fill:var(--muted)">printed r = 0.380</text><line x1="273" x2="273" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="269" y="74" text-anchor="end" style="fill:var(--muted)">needs 0.3770</text><path d="M58 242.1L62.9 240.1L67.8 238.1L72.6 236.2L77.5 234.2L82.4 232.2L87.3 230.2L92.2 228.2L97 226.2L101.9 224.3L106.8 222.3L111.7 220.3L116.6 218.3L121.4 216.3L126.3 214.4L131.2 212.4L136.1 210.4L141 208.4L145.8 206.4L150.7 204.4L155.6 202.5L160.5 200.5L165.4 198.5L170.2 196.5L175.1 194.5L180 192.6L184.9 190.6L189.8 188.6L194.6 186.6L199.5 184.6L204.4 182.6L209.3 180.7L214.2 178.7L219 176.7L223.9 174.7L228.8 172.7L233.7 170.7L238.6 168.8L243.4 166.8L248.3 164.8L253.2 162.8L258.1 160.8L263 158.9L267.8 156.9L272.7 154.9L277.6 152.9L282.5 150.9L287.4 148.9L292.2 147L297.1 145L302 143L306.9 141L311.8 139L316.6 137.1L321.5 135.1L326.4 133.1L331.3 131.1L336.2 129.1L341 127.1L345.9 125.2L350.8 123.2L355.7 121.2L360.6 119.2L365.4 117.2L370.3 115.2L375.2 113.3L380.1 111.3L385 109.3L389.8 107.3L394.7 105.3L399.6 103.4L404.5 101.4L409.4 99.4L414.2 97.4L419.1 95.4L424 93.4L428.9 91.5L433.8 89.5L438.6 87.5L443.5 85.5L448.4 83.5L453.3 81.6L458.2 79.6L463 77.6L467.9 75.6L472.8 73.6L477.7 71.6L482.6 69.7L487.4 67.7L492.3 65.7L497.2 63.7L502.1 61.7L507 59.8L511.8 57.8L516.7 55.8L521.6 53.8L526.5 51.8L531.4 49.8L536.2 47.9L541.1 45.9L546 43.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The indirect effect through professional identity as one correlation is moved, everything else held at its printed value. The printed correlation gives 0.0666; the printed effect of 0.0651 needs a correlation of 0.3770.</figcaption></figure>
<!-- /fig:sens -->

**Step 4: the paper disagrees with itself, independently of our rebuild.** In any mediation model the specific indirect effects add up to the total indirect effect, and the direct effect plus the total indirect effect equals the total effect. These are identities, not approximations. On the paper's own printed values:

- 0.0651 + 0.0703 + 0.0282 = **0.1636**, against a printed total indirect effect of **0.1640**.
- 0.2494 + 0.1640 = **0.4134**, against a printed total effect of **0.4141**.

With everything printed to four decimals the slack in the first sum is ±0.00015 and in the second ±0.0001, so both identities fail. The rebuilt values satisfy both exactly: 0.0666 + 0.0700 + 0.0280 = 0.1647 = the total indirect effect, and 0.2480 + 0.1647 = 0.4126 = the total effect. A third, independent arithmetic check agrees with the rebuild: with a single predictor the total effect is just the correlation times the ratio of standard deviations, 0.435 × 0.812 ÷ 0.856 = **0.41264**, which is the rebuilt total, not the printed 0.4141.

**Step 5: the bootstrap intervals, on the other hand, are fine.** The tool draws its own 5,000 resamples from the fitted model and gets intervals that sit almost on top of the published ones.

<!-- fig:ci -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The published bootstrap confidence intervals beside the intervals the Path analysis tool produces from the correlation matrix alone. The widths agree closely for all six effects." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Bootstrap 95 % intervals: printed and rebuilt</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Bootstrap 95 % intervals: printed and rebuilt</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.6" y2="186.6" style="stroke:var(--line)"/><text x="52" y="190.6" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="91.7" x2="91.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="91.7" y="289" text-anchor="middle" style="fill:var(--muted)">via PI</text><line x1="175.8" x2="175.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="175.8" y="289" text-anchor="middle" style="fill:var(--muted)">via TSE</text><line x1="259.9" x2="259.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="259.9" y="289" text-anchor="middle" style="fill:var(--muted)">serial</text><line x1="344.1" x2="344.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="344.1" y="289" text-anchor="middle" style="fill:var(--muted)">indirect</text><line x1="428.2" x2="428.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="428.2" y="289" text-anchor="middle" style="fill:var(--muted)">direct</text><line x1="512.3" x2="512.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="512.3" y="289" text-anchor="middle" style="fill:var(--muted)">total</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Effect</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Unstandardised effect</text><circle cx="91.7" cy="244.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="175.8" cy="242" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="259.9" cy="260" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="344.1" cy="202" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="428.2" cy="165.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="512.3" cy="95.2" r="3" style="fill:var(--c-blog);opacity:1"/><line x1="91.7" x2="91.7" y1="256.3" y2="232.1" style="stroke:var(--c-blog)"/><line x1="175.8" x2="175.8" y1="252.7" y2="231.3" style="stroke:var(--c-blog)"/><line x1="259.9" x2="259.9" y1="264.8" y2="255.1" style="stroke:var(--c-blog)"/><line x1="344.1" x2="344.1" y1="217.4" y2="186.6" style="stroke:var(--c-blog)"/><line x1="428.2" x2="428.2" y1="193" y2="138.1" style="stroke:var(--c-blog)"/><line x1="512.3" x2="512.3" y1="121" y2="69.4" style="stroke:var(--c-blog)"/><circle cx="108.5" cy="243.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="192.6" cy="242.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="276.8" cy="260" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="360.9" cy="201.7" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="445" cy="166.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="529.2" cy="95.8" r="3" style="fill:var(--c-tools);opacity:1"/><line x1="108.5" x2="108.5" y1="255.3" y2="231.9" style="stroke:var(--c-tools)"/><line x1="192.6" x2="192.6" y1="253" y2="231.2" style="stroke:var(--c-tools)"/><line x1="276.8" x2="276.8" y1="264.7" y2="255.4" style="stroke:var(--c-tools)"/><line x1="360.9" x2="360.9" y1="218" y2="185.4" style="stroke:var(--c-tools)"/><line x1="445" x2="445" y1="193.3" y2="138.9" style="stroke:var(--c-tools)"/><line x1="529.2" x2="529.2" y1="121.3" y2="70.4" style="stroke:var(--c-tools)"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Printed</text><circle cx="139.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="150.4" y="40" style="fill:var(--muted)">Rebuilt</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The published bootstrap intervals (left of each pair) beside the intervals the Path analysis tool produces from the correlation matrix and n = 776 alone, with 5,000 resamples and seed 1.</figcaption></figure>
<!-- /fig:ci -->

| Effect | Paper 95 % CI | Rebuilt 95 % CI |
|---|---|---|
| Indirect via PI | 0.0373 to 0.0940 | 0.0404 to 0.0952 |
| Indirect via TSE | 0.0468 to 0.0969 | 0.0464 to 0.0976 |
| Serial | 0.0180 to 0.0409 | 0.0179 to 0.0397 |
| Total indirect | 0.1281 to 0.2001 | 0.1287 to 0.2051 |
| Direct | 0.1851 to 0.3138 | 0.1846 to 0.3120 |
| Total | 0.3536 to 0.4746 | 0.3525 to 0.4717 |

The widths agree to a few thousandths across the board, and every interval still excludes zero. **The paper's conclusions are unaffected.** What has gone wrong is small-scale bookkeeping — most likely two tables assembled from different software runs — and the point worth taking away is that the reader could find it without the data.

## How we made the graphs

The charts and every number come from `scripts/blog-figures/serial-mediation-rebuilt-from-a-published-correlation-matrix.mjs` in fibub's public code. It imports `src/lib/sci/path-analysis.ts`, the maths behind the [[path-analysis|Path analysis]] tool, and calls:

- `parseModel(text, names)` — reads the three-line model in the same lavaan-style syntax the tool's own box takes.
- `fitPath(spec, names, S, N)` — fits the model from the covariance matrix and the sample size, returning each path's estimate, standard error, z, p and standardised value, the explained variance per outcome, and the fit statistics.
- `bootEffects(...)` — enumerates every direct, indirect and total effect the model implies and gives each a bootstrap interval (5,000 resamples, seed 1).

The covariance matrix is built from the paper's printed standard deviations and correlations. The model structure is the one the paper describes in words and draws in its figure. The rounding box in Figure 1 is **our construction**: 6,000 draws with every correlation and standard deviation shifted uniformly within half a unit of its last printed decimal, refitting the whole model each time.

## How we test the maths

`tests/sci-tools/path-analysis.mjs` (new with this article) pins the tool to results that can be checked by hand:

- **A saturated recursive model must reproduce its own input.** Fitting the three-equation chain to the published matrix gives χ² = 0 on 0 df and an SRMR below 10⁻¹⁵, because nine parameters exactly fill nine statistics.
- **Each path must equal the ordinary regression coefficient.** The first equation has one predictor, so `DL → PI` must be r × SD(PI)/SD(DL) = 0.413 × 1.251 ÷ 0.856 = 0.60358, and the test pins it to that closed form.
- **The total effect must equal the simple regression slope**: 0.435 × 0.812 ÷ 0.856 = 0.41264, which the enumerated effects reproduce.
- **The decomposition identities must hold inside the tool**: the three specific indirect effects sum to the total indirect effect, and direct plus total indirect equals the total, both to one part in 10¹².
- **The standardised coefficients must equal b × SD(predictor)/SD(outcome)** for all six paths, to one part in 10¹².
- The published six standard errors, to the three decimals they are printed with.

These run with every change through `node tests/sci.mjs`.

## Check it yourself

On the real [[path-analysis|Path analysis]] tool page, with nothing but the paper's Table 2.

1. Set **1. Your data** to *Covariance matrix + N*.
2. Paste this covariance matrix, worked out from the paper's correlations and its standard deviations of 0.856, 1.251, 1.481 and 0.812 (each cell is the correlation times the two standard deviations; the diagonal is each SD squared):

```
DL       PI       TSE      DTSE
0.732736 0.442264 0.486811 0.302356
0.442264 1.565001 0.702185 0.386009
0.486811 0.702185 2.193361 0.521916
0.302356 0.386009 0.521916 0.659344
```

3. Set **Sample size N** to `776`.
4. In **2. Model**, type the three lines:

```
PI ~ DL
TSE ~ DL + PI
DTSE ~ DL + PI + TSE
```

5. Leave **Bootstrap resamples** at 5000, **Random seed** at 1 and **Confidence level** at 95 %.
6. Under **Paths** you should read 0.6036, 0.4745, 0.3146, 0.2480, 0.1104 and 0.1476, with standard errors 0.0478, 0.0608, 0.0416, 0.0326, 0.0223 and 0.0185.
7. Under **Indirect and total effects**, `DL → PI → DTSE` reads **0.0666** with a 95 % interval of 0.0404 to 0.0952, and `DL → DTSE (total)` reads **0.4126** (0.3525 to 0.4717). The paper prints 0.0651 and 0.4141.
8. **Does the model fit?** will say the model is saturated. That is correct and is not a compliment to the model.

## What researchers can use it for

1. **Audit a published mediation before citing its effect sizes.** If the paper prints means, SDs, correlations and n — most psychology and education papers do — [[path-analysis|Path analysis]] reproduces the whole thing in a minute, including the bootstrap intervals.
2. **Recover an effect the paper did not report.** The rebuilt model gives every indirect route, not only the ones the authors chose to print; here it supplies the PI → TSE → DTSE route (0.0464) that the paper never lists.
3. **Plan a replication without the original data.** Fit the published matrix, then refit it at your own planned n to see which intervals would still exclude zero.
4. **Check the decomposition identities first.** Specific indirect effects summing to the total indirect, and direct plus indirect summing to the total, are free arithmetic on any mediation table, and they caught the problem here before any model was fitted.
5. **Teach what a covariance matrix is for.** Showing a class that a whole structural model comes out of ten numbers makes the point better than any derivation.

## The fine print

- The paper is open access under **CC BY**, printed on its own page (checked 2026-12-08) and confirmed as CC BY 4.0 in the Crossref record. Nothing is copied from it: all figures and numbers are our recomputation, and the summary statistics are used as facts.
- **This is not a challenge to the study's findings.** Every interval we rebuild still excludes zero, in the same direction and with nearly the same width. The two mismatched numbers are at the fourth decimal place and change no conclusion.
- The paper may include control variables we cannot see. If it does, our rebuild should have failed everywhere rather than in two places, so the covariates (if any) cannot be doing much. We say this as a limitation, not as a claim.
- Fitting from a covariance matrix assumes complete data on all four scales for all 776 people. If some cases were dropped per equation, the paths would shift slightly — but not the identities in step 4, which use only the paper's own printed values.
- The bootstrap in the tool is **parametric**: it resamples from the fitted model rather than from rows of raw data. For a saturated recursive model with n = 776 the two are close, which is what Figure 2 shows, but they are not the same procedure, and for small samples or badly non-normal data they can differ.
