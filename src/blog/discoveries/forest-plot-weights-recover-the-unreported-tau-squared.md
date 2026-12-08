---
title: "A maths-teaching meta-analysis: its own forest-plot rows give a pooled effect of 0.81, not 0.97"
summary: "An education meta-analysis prints 18 effect sizes, their intervals and their weights. The weights recover the between-study variance it never reports (0.104), and the same rows pool to 0.81."
tools: [forest-plot, meta-analysis, plot-maker]
updated: 2026-12-08
sources:
  - "Tripo, J. and Debrenti, E. (2026), Mathematical development through non-digital instruction: a meta-analysis of primary and middle school education, Frontiers in Education 11: 1729068, doi:10.3389/feduc.2026.1729068. Licence CC BY 4.0 (Crossref licence record, vor, from 2026-05-20; the article page states Creative Commons Attribution without a version), checked 2026-12-08. Values used here: the 18 rows of its Table 2 (study name, Hedges' g, lower and upper 95 % limit, weight per cent), the pooled random-effects g of 0.97 with its 95 % interval 0.62 to 1.31 and Z of 5.92, the prediction interval -0.04 to 1.98, Q of 83.6 with p below .001, I-squared of 79.7 %, and its statement that the random-effects model of Meta-Essentials 1.5 was used."
  - "Method background: DerSimonian, R. and Laird, N. (1986), Control. Clin. Trials 7: 177-188 (the moment estimator of the between-study variance); Higgins, J. P. T. and Thompson, S. G. (2002), Stat. Med. 21: 1539-1558 (Q and I-squared); Higgins, J. P. T., Thompson, S. G. and Spiegelhalter, D. J. (2009), J. R. Stat. Soc. A 172: 137-159 (the prediction interval with t on k-2 degrees of freedom); Hedges, L. V. (1981), J. Educ. Stat. 6: 107-128 (the bias-corrected standardised mean difference)."
paper:
  title: "Mathematical development through non-digital instruction: a meta-analysis of primary and middle school education"
  authors: "Tripo J, Debrenti E"
  journal: "Frontiers in Education"
  year: 2026
  doi: "10.3389/feduc.2026.1729068"
  url: "https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2026.1729068/full"
  licence: "CC BY 4.0"
  reviewed: true
---

A forest plot is the most over-determined table in research. Every row carries an effect size, an interval and a weight, and those three numbers cannot be chosen independently: the interval fixes the study's standard error, the standard error fixes the weight, and the whole column of weights fixes the one quantity a random-effects meta-analysis almost never prints, the between-study variance. So any published forest plot can be audited from the page alone, with no access to the original studies. We did that to a 2026 meta-analysis of maths teaching in *Frontiers in Education*, using fibub's [[forest-plot]] tool to redraw its rows and the [[meta-analysis]] tool's arithmetic to pool them again; for the pooled value as a picture rather than a number, [[plot-maker]] draws the sweep in Figure 2.

## The paper in brief

The study asks whether teaching primary and middle-school mathematics with physical, non-digital material — counters, cards, board games, manipulatives — raises attainment compared with ordinary lessons. Sixteen studies met its criteria, two of which reported two separate experiments, so its Table 2 has **18 rows**. Each row prints the study's Hedges' *g* (a mean difference divided by a pooled standard deviation, corrected for small samples), the lower and upper limit of a 95 % interval, and a weight as a percentage.

The summary line reports a random-effects pooled *g* of **0.97**, 95 % interval 0.62 to 1.31, Z = 5.92, a prediction interval of -0.04 to 1.98, Q = 83.6 and I² = 79.7 %. The software is named as Meta-Essentials 1.5. The between-study variance τ², the degrees of freedom and the per-study standard errors are not printed — which is normal, and which is exactly why the weights are worth reading.

## Checked with the tools

**Step 0: the cheap checks first.** The 18 weights sum to 100.02 %, which is rounding to two decimals and nothing more. Every estimate lies inside its own interval, and the Forest plot tool's row parser reports no errors and no notes on the pasted table. The intervals are very nearly symmetric about their estimates: the midpoint sits above the printed *g* by between 0.000 and 0.040, and the gap grows with the standard error, which is what an exact (noncentral *t*) interval for a standardised mean difference does. So reading the standard error as half the interval width divided by 1.96 is an approximation, but a close one. These passing checks are what make the mismatch below evidence rather than nit-picking.

**Step 1: the standard errors the paper does not print.** For each row, SE = (upper - lower) / (2 x 1.95996). That runs from 0.071 for the largest study (Murtagh et al. 2022) to 0.462 for the smallest (Lin and Cheng 2022), a factor of 6.5 in precision — and a factor of 42 in inverse-variance weight, which is why the weighting scheme matters so much here.

**Step 2: the weights identify the model and recover τ².** A fixed-effect analysis would weight each row by 1/SE², which gives Murtagh et al. 46.2 % of the total on its own. The printed column gives it 9.71 %, so the weights are random-effects weights, 1/(SE² + τ²). That leaves exactly one unknown, and 18 equations for it. Fitting τ² by least squares on the 18 percentages gives

**τ² = 0.1044**, with a root-mean-square residual of **0.051 percentage points** across the 18 rows and a worst single row off by 0.121.

That is not a fit, it is an identification: the residual is the size of the rounding in the printed column. For comparison, the same measure of agreement is 0.147 percentage points at the DerSimonian-Laird value of τ² computed from these same intervals (0.0925), and 8.98 percentage points for fixed-effect weights. So the weight column is self-consistent, it is a random-effects column, and it hands us the between-study variance to three decimals. The implied between-study standard deviation is τ = 0.323 on the *g* scale.

**Step 3: pool the rows and compare.** With τ² = 0.1044 the 18 printed effects pool to

| | Paper prints | From the paper's own 18 rows |
|---|---|---|
| Pooled Hedges' *g* | 0.97 | **0.812** |
| 95 % interval | 0.62 to 1.31 | 0.610 to 1.013 |
| Standard error of the pooled *g* | not printed (0.164 from Z = 5.92) | 0.103 |
| τ² | not printed | 0.1044 (from the weights) |
| Q (df 17) | 83.6 | 46.76 (p = 0.00013) |
| I² | 79.7 % | 63.6 % |
| Prediction interval | -0.04 to 1.98 | 0.13 to 1.48 |

<!-- fig:forest -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 485" role="img" aria-label="Forest plot of the 18 rows of the paper, with the printed pooled value at 0.97 and the value recomputed from the same rows at 0.81." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:11px system-ui,sans-serif"><title>The paper's forest plot, redrawn, with both summary rows</title><text x="8" y="20.35" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start" font-weight="700">Study</text>
<text x="552" y="20.35" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end" font-weight="700">g [95% CI]</text>
<polyline points="8,30.86 552,30.86" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>
<polyline points="230.06,32.86 230.06,423.86" fill="none" stroke="var(--muted)" stroke-width="1" stroke-linejoin="round" stroke-dasharray="4 3"/>
<text x="8" y="42.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Andayani et al. (2022)</text>
<text x="552" y="42.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.94 [0.42, 1.48]</text>
<polyline points="250.54,42.49 302.22,42.49" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="269.9,36.49 281.89,36.49 281.89,48.48 269.9,48.48" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="61.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Türkoğlu (2019) A</text>
<text x="552" y="61.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.70 [0.18, 1.24]</text>
<polyline points="238.84,61.74 290.52,61.74" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="258.17,55.72 270.21,55.72 270.21,67.75 258.17,67.75" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="80.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Türkoğlu (2019) B</text>
<text x="552" y="80.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.60 [0.09, 1.13]</text>
<polyline points="234.45,80.99 285.16,80.99" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="253.28,74.95 265.35,74.95 265.35,87.03 253.28,87.03" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="100.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Celik (2020)</text>
<text x="552" y="100.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.84 [0.30, 1.41]</text>
<polyline points="244.69,100.24 298.81,100.24" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="265.15,94.37 276.89,94.37 276.89,106.11 265.15,106.11" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="119.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Cichy et al. (2020)</text>
<text x="552" y="119.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.48 [−0.10, 1.08]</text>
<polyline points="225.18,119.49 282.72,119.49" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="247.72,113.75 259.21,113.75 259.21,125.23 247.72,125.23" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="138.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Debrenti &amp; László (2020)</text>
<text x="552" y="138.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">1.23 [0.47, 2.06]</text>
<polyline points="252.98,138.74 330.51,138.74" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="285.12,133.83 294.95,133.83 294.95,143.65 285.12,143.65" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="157.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Debrenti (2025)</text>
<text x="552" y="157.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.97 [0.22, 1.78]</text>
<polyline points="240.79,157.99 316.85,157.99" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="272.37,153 282.34,153 282.34,162.97 272.37,162.97" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="177.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Debrenti (2017)</text>
<text x="552" y="177.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.90 [0.16, 1.68]</text>
<polyline points="237.86,177.24 311.98,177.24" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="268.9,172.2 278.98,172.2 278.98,182.28 268.9,182.28" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="196.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Hamden Hamid et al. (2022)</text>
<text x="552" y="196.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.39 [0.02, 0.76]</text>
<polyline points="231.04,196.49 267.12,196.49" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="242.31,189.72 255.84,189.72 255.84,203.25 242.31,203.25" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="215.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Kamii et al. (2005)</text>
<text x="552" y="215.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.75 [0.15, 1.37]</text>
<polyline points="237.37,215.74 296.86,215.74" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="260.98,210.09 272.28,210.09 272.28,221.38 260.98,221.38" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="234.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Laurens et al. (2018)</text>
<text x="552" y="234.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.40 [−0.16, 0.97]</text>
<polyline points="222.26,234.99 277.36,234.99" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="243.72,229.15 255.41,229.15 255.41,240.83 243.72,240.83" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="254.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Liang et al. (2019)</text>
<text x="552" y="254.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.52 [0.02, 1.04]</text>
<polyline points="231.04,254.24 280.77,254.24" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="249.31,248.13 261.52,248.13 261.52,260.35 249.31,260.35" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="273.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Lin &amp; Cheng (2022)</text>
<text x="552" y="273.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.93 [0.06, 1.87]</text>
<polyline points="232.99,273.49 321.24,273.49" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="270.82,268.9 279.99,268.9 279.99,278.07 270.82,278.07" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="292.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Mohammed (2020)</text>
<text x="552" y="292.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">2.43 [1.78, 3.14]</text>
<polyline points="316.85,292.74 383.17,292.74" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="343.22,287.41 353.88,287.41 353.88,298.07 343.22,298.07" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="311.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Murtagh et al. (2022)</text>
<text x="552" y="311.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.65 [0.51, 0.79]</text>
<polyline points="254.93,311.99 268.58,311.99" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="254.05,304.29 269.45,304.29 269.45,319.69 254.05,319.69" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="331.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Vogt et al. (2018)</text>
<text x="552" y="331.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">0.37 [0.10, 0.64]</text>
<polyline points="234.94,331.24 261.27,331.24" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="240.89,324.03 255.31,324.03 255.31,338.45 240.89,338.45" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="350.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Yusof &amp; Shahrill (2021) A</text>
<text x="552" y="350.49" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">1.56 [0.76, 2.44]</text>
<polyline points="267.12,350.49 349.03,350.49" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="301.36,345.72 310.89,345.72 310.89,355.25 301.36,355.25" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="369.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start">Yusof &amp; Shahrill (2021) B</text>
<text x="552" y="369.74" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end">1.33 [0.66, 2.05]</text>
<polyline points="262.24,369.74 330.02,369.74" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>
<polygon points="289.63,364.46 300.19,364.46 300.19,375.02 289.63,375.02" fill="var(--c-blog)" stroke="var(--c-blog)" stroke-width="1"/>
<text x="8" y="388.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start" font-weight="700">Pooled, as printed</text>
<text x="552" y="388.99" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end" font-weight="700">0.97 [0.62, 1.31]</text>
<polygon points="260.29,388.99 277.36,383.21 293.94,388.99 277.36,394.76" fill="var(--ink)" stroke="var(--ink)" stroke-width="1"/>
<text x="8" y="408.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="start" font-weight="700">Pooled, from these rows</text>
<text x="552" y="408.24" dy="0.35em" font-size="11" fill="var(--ink)" text-anchor="end" font-weight="700">0.81 [0.61, 1.01]</text>
<polygon points="259.8,408.24 269.65,402.46 279.45,408.24 269.65,414.01" fill="var(--ink)" stroke="var(--ink)" stroke-width="1"/>
<polyline points="181.3,423.86 425.1,423.86" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round"/>
<polyline points="181.3,423.86 181.3,428.86" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>
<text x="181.3" y="431.86" dy="0.8em" font-size="9.9" fill="var(--ink)" text-anchor="middle">−1</text>
<polyline points="230.06,423.86 230.06,428.86" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>
<text x="230.06" y="431.86" dy="0.8em" font-size="9.9" fill="var(--ink)" text-anchor="middle">0</text>
<polyline points="278.82,423.86 278.82,428.86" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>
<text x="278.82" y="431.86" dy="0.8em" font-size="9.9" fill="var(--ink)" text-anchor="middle">1</text>
<polyline points="327.58,423.86 327.58,428.86" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>
<text x="327.58" y="431.86" dy="0.8em" font-size="9.9" fill="var(--ink)" text-anchor="middle">2</text>
<polyline points="376.34,423.86 376.34,428.86" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>
<text x="376.34" y="431.86" dy="0.8em" font-size="9.9" fill="var(--ink)" text-anchor="middle">3</text>
<polyline points="425.1,423.86 425.1,428.86" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>
<text x="425.1" y="431.86" dy="0.8em" font-size="9.9" fill="var(--ink)" text-anchor="middle">4</text>
<text x="303.2" y="445.96" dy="0.8em" font-size="11" fill="var(--ink)" text-anchor="middle">Hedges' g (standardised mean difference)</text>
<text class="fibub-mark" x="554" y="479" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper's 18 rows drawn by the Forest plot tool, with two summary diamonds: the pooled value the paper prints (0.97) and the value its own rows give under the weights it prints (0.81). Squares are sized by the printed weights.</figcaption></figure>
<!-- /fig:forest -->

Taking the weighted mean with the printed percentages directly, without fitting anything, gives 0.8122 — the same answer to three decimals. So the disagreement is not about which τ² estimator to use. It is that the summary line does not belong to the table above it.

**Step 4: how far outside is 0.97?** This is the part that makes the finding hard rather than arguable. An inverse-variance weighted mean of a fixed set of effects is a one-parameter family: at τ² = 0 it is the fixed-effect value, and as τ² grows every weight converges on 1/τ² and the mean converges on the plain unweighted average. For these 18 effects that family runs from **0.679** up to a ceiling of **0.888**, and it is monotone. No value of τ², and no choice of τ² estimator, produces 0.97.

<!-- fig:ceiling -->
<svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The inverse-variance weighted mean of the 18 printed effects as the between-study variance grows, from 0.679 at zero up to the flat mean 0.888. The printed pooled value of 0.97 lies above that ceiling." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Every random-effects weighting of these 18 rows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Every random-effects weighting of these 18 rows</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">0.7</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">0.9</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">10⁻³</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">10⁻²</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">10⁻¹</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">10¹</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Between-study variance τ² (log scale)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pooled Hedges' g</text><line x1="304.3" x2="304.3" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="300.3" y="212" text-anchor="end" style="fill:var(--muted)">τ² from the printed weights</text><path d="M58 231L60 230.9L62.1 230.8L64.1 230.7L66.1 230.6L68.2 230.5L70.2 230.4L72.2 230.3L74.3 230.2L76.3 230.1L78.3 230L80.4 229.9L82.4 229.7L84.4 229.6L86.5 229.5L88.5 229.3L90.5 229.2L92.6 229L94.6 228.9L96.6 228.7L98.7 228.6L100.7 228.4L102.7 228.2L104.8 228L106.8 227.8L108.8 227.6L110.9 227.4L112.9 227.2L114.9 227L117 226.8L119 226.6L121 226.3L123.1 226.1L125.1 225.8L127.1 225.6L129.2 225.3L131.2 225L133.2 224.8L135.3 224.5L137.3 224.2L139.3 223.9L141.4 223.5L143.4 223.2L145.4 222.9L147.5 222.5L149.5 222.2L151.5 221.8L153.6 221.4L155.6 221L157.6 220.6L159.7 220.2L161.7 219.8L163.7 219.4L165.8 218.9L167.8 218.5L169.8 218L171.9 217.5L173.9 217L175.9 216.5L178 216L180 215.5L182 215L184.1 214.4L186.1 213.9L188.1 213.3L190.2 212.7L192.2 212.1L194.2 211.5L196.3 210.9L198.3 210.3L200.3 209.6L202.4 209L204.4 208.3L206.4 207.6L208.5 206.9L210.5 206.2L212.5 205.5L214.6 204.8L216.6 204.1L218.6 203.3L220.7 202.6L222.7 201.8L224.7 201.1L226.8 200.3L228.8 199.5L230.8 198.7L232.9 197.9L234.9 197.1L236.9 196.3L239 195.5L241 194.6L243 193.8L245.1 192.9L247.1 192.1L249.1 191.2L251.2 190.4L253.2 189.5L255.2 188.6L257.3 187.8L259.3 186.9L261.3 186L263.4 185.1L265.4 184.2L267.4 183.4L269.5 182.5L271.5 181.6L273.5 180.7L275.6 179.8L277.6 178.9L279.6 178L281.7 177.2L283.7 176.3L285.7 175.4L287.8 174.5L289.8 173.7L291.8 172.8L293.9 171.9L295.9 171.1L297.9 170.2L300 169.4L302 168.5L304 167.7L306.1 166.9L308.1 166L310.1 165.2L312.2 164.4L314.2 163.6L316.2 162.8L318.3 162L320.3 161.3L322.3 160.5L324.4 159.8L326.4 159L328.4 158.3L330.5 157.6L332.5 156.8L334.5 156.1L336.6 155.5L338.6 154.8L340.6 154.1L342.7 153.5L344.7 152.8L346.7 152.2L348.8 151.6L350.8 150.9L352.8 150.3L354.9 149.8L356.9 149.2L358.9 148.6L361 148.1L363 147.5L365 147L367.1 146.5L369.1 146L371.1 145.5L373.2 145L375.2 144.5L377.2 144.1L379.3 143.6L381.3 143.2L383.3 142.8L385.4 142.4L387.4 142L389.4 141.6L391.5 141.2L393.5 140.8L395.5 140.5L397.6 140.1L399.6 139.8L401.6 139.4L403.7 139.1L405.7 138.8L407.7 138.5L409.8 138.2L411.8 137.9L413.8 137.7L415.9 137.4L417.9 137.1L419.9 136.9L422 136.6L424 136.4L426 136.2L428.1 135.9L430.1 135.7L432.1 135.5L434.2 135.3L436.2 135.1L438.2 134.9L440.3 134.8L442.3 134.6L444.3 134.4L446.4 134.2L448.4 134.1L450.4 133.9L452.5 133.8L454.5 133.6L456.5 133.5L458.6 133.4L460.6 133.2L462.6 133.1L464.7 133L466.7 132.9L468.7 132.8L470.8 132.6L472.8 132.5L474.8 132.4L476.9 132.3L478.9 132.3L480.9 132.2L483 132.1L485 132L487 131.9L489.1 131.8L491.1 131.8L493.1 131.7L495.2 131.6L497.2 131.5L499.2 131.5L501.3 131.4L503.3 131.3L505.3 131.3L507.4 131.2L509.4 131.2L511.4 131.1L513.5 131.1L515.5 131L517.5 131L519.6 130.9L521.6 130.9L523.6 130.8L525.7 130.8L527.7 130.8L529.7 130.7L531.8 130.7L533.8 130.7L535.8 130.6L537.9 130.6L539.9 130.6L541.9 130.5L544 130.5L546 130.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 89.5L546 89.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 129.8L546 129.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Pooled mean</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">Printed pooled</text><line x1="290" x2="302" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="306" y="40" style="fill:var(--muted)">Ceiling (flat mean)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg>
<!-- /fig:ceiling -->

**Step 5: is the summary line at least self-consistent?** Yes, which is useful. Its interval half-width is 0.345; divided by Student's *t* on 17 degrees of freedom (2.1098) that is a standard error of 0.1635, and the printed Z of 5.92 gives 0.97 / 5.92 = 0.1639. The two agree to 0.3 %, so the pooled interval was built from a *t* quantile on k - 1 = 17 degrees of freedom and a standard error of about 0.164. The prediction interval is centred on 0.97 as well (its two limits average to exactly 0.97). Q and I² also agree with each other at 17 degrees of freedom: (83.6 - 17) / 83.6 = 79.67 %, which is the printed 79.7 %. The summary block is coherent; it is coherent about a different analysis.

**Step 6: which analysis?** The direction of each mismatch says the same thing — the summary used more spread than the printed intervals imply:

- a standard error of 0.164 for the pooled effect would need τ² = 0.389, nearly four times the 0.104 the weights give;
- the prediction interval, taken with that standard error and *t* on 17 df, implies τ² = 0.202;
- Q = 83.6 would need every within-study variance to be 0.56 times the one its printed interval gives, equivalent to intervals drawn at z = 2.62 rather than 1.96.

Three printed statements, three different values of τ² (0.104, 0.202, 0.389). We cannot say from the page what produced 0.97. One weighting of all 18 rows does land on it: weighting each study *proportionally* to its standard error instead of inversely to its variance gives 0.9734. We report that because it was the only scheme among the five we tried that reaches the printed value, not as a claim about what the authors did.

**What survives.** The paper's qualitative conclusion is untouched: on its own rows the effect is large and clearly positive (0.81, interval 0.61 to 1.01, p below 0.001), and the heterogeneity is substantial (I² = 64 %). What changes is the headline number, by 0.16 of a standard deviation, and the prediction interval, which on the paper's own rows excludes zero (0.13 to 1.48) where the printed one includes it. A reader deciding whether the next classroom should expect any benefit at all would draw the opposite conclusion from the two versions.

## How we made the graphs

The script is `scripts/blog-figures/forest-plot-weights-recover-the-unreported-tau-squared.mjs`.

- **Figure 1** is drawn by the Forest plot tool's own code: `parseForest()` reads the pasted 18-row table plus the two summary rows, and `drawForest()` paints it through the SVG painter of `src/lib/sci/plot.ts`, the same pair the tool page uses. Square sizes come from the printed weights (the tool scales them by the square root of the weight), the diamonds are the two summary rows, and `forestHeight()` sets the figure height. The only thing we added is the fibub mark.
- **Figure 2** sweeps τ² from 10⁻³ to 10 and plots the inverse-variance weighted mean at each value, drawn with `chart()` from `scripts/blog-figures/svg.mjs`.
- The pooling arithmetic is `metaAnalysis()` from `src/lib/sci/meta.ts`, which powers the Meta-analysis tool: it returns the fixed and random pooled values, DerSimonian-Laird τ², Q, I², the prediction interval, Egger's test and both weight vectors. The 1.95996 quantile is the tool's own `zFor(0.95)` in `src/lib/sci/forest-plot.ts`.
- **Where the numbers come from.** Study names, *g*, both interval limits and the weights are read from the paper's Table 2; the summary values are from its Results text. The standard errors, τ², the pooled values, Q, I² and the prediction interval in our column are computed here. **Our assumption:** that each printed interval is a 95 % normal-approximation interval, so SE = (upper - lower) / (2 x 1.95996). Step 0 shows the intervals are slightly asymmetric, so this is an approximation; using the upper and lower arms separately moves our pooled value by less than 0.005.

## How we test the maths

`tests/sci-tools/meta-analysis.mjs` pins the pooling code against statsmodels 0.15 and scipy: the eight-trial example gives a fixed-effect log odds ratio of -0.42510710 with standard error 0.14013078, Q = 10.991066 (p = 0.139009), I² = 0.3631191, DerSimonian-Laird τ² = 0.09678396 and a random-effects log odds ratio of -0.43462796, and the prediction interval -1.326615 to 0.457359 is checked against Higgins (2009) by hand. Ten random sets of 3 to 14 studies are checked against the same reference implementations, including sets with zero cells.

New with this article, `tests/sci-tools/forest-plot.mjs` pins the parsing and geometry used above: that `zFor(0.95)` is 1.9599639845400545 and `zFor(0.99)` is 2.5758293035489; that a row given as an estimate with a standard error comes back with limits at estimate ± 1.95996 SE; that the 18 rows of this paper parse with no errors and reproduce the standard error of the widest row (0.46172) and the narrowest (0.07143); that the inverse-variance weighted mean of those rows is 0.678649 at τ² = 0 and tends to the plain mean 0.888333 as τ² grows, so 0.97 is outside the family; and that the weights at τ² = 0.1044 match the paper's printed column to better than 0.13 of a percentage point. They run on every change with `node tests/sci.mjs`.

## Check it yourself

On the Meta-analysis tool page:

1. Choose **Effect + CI** at the top, with **Measure** set to *Standardised (Hedges' g)* and **Interval in the papers** left at 95 %.
2. Paste four rows of the paper's table into **Studies**, tab- or comma-separated — `Murtagh 0.65 0.51 0.79`, `Vogt 0.37 0.10 0.64`, `Mohammed 2.43 1.78 3.14`, `Lin 0.93 0.06 1.87`.
3. Leave **Model** on *Random effects* with **Between-study variance** on *DerSimonian-Laird*.
4. The **Pooled result** panel shows the pooled *g*, its interval, τ², Q, I² and the prediction interval; the **Studies** table shows each row's standard error and its random-effects weight. With all 18 rows typed in, the pooled *g* reads 0.806 with an interval of 0.612 to 1.000, τ² = 0.0925, Q = 46.76 and I² = 63.6 %.
5. Press **Download table (CSV)**, open the Forest plot tool, and paste the same rows into **Your rows** with **The values are** set to *Differences (MD, SMD): line at 0*. Add a last row `Pooled, as printed, 0.97, 0.62, 1.31` — the word *Pooled* alone makes the tool draw it as a diamond instead of a square.

## What researchers can use it for

- **Audit a forest plot you are reviewing or citing.** Paste the published rows into the Forest plot tool; if the squares it draws do not match the published figure's squares, the printed weights do not match the printed intervals. One column, one minute.
- **Recover the τ² a paper left out,** with the Meta-analysis tool, so you can compute a prediction interval, work out how much weight a new study of a given size would get, or power a replication. This is the single most useful number missing from most published meta-analyses.
- **Check a summary line against its own table** before building on it, with the ceiling test in Figure 2: compute the plain mean and the fixed-effect mean of the published effects, and any pooled value outside that interval cannot come from an inverse-variance model.
- **Redraw an old figure to journal standards.** The Forest plot tool exports SVG, PDF and 600 dpi PNG at single-column, double-column or slide width, which is often the quickest way to rescue a meta-analysis figure made in a spreadsheet.
- **Teach the weighting.** Figure 2 is the whole idea of a random-effects model in one line: as between-study variance grows, precise studies stop dominating and every study drifts towards an equal vote.

## The fine print

This is a recomputation from the numbers printed in the paper, not a re-analysis of the original studies: we did not see a single data set behind the 18 effect sizes, and if any printed interval is a typo our standard error for that row is wrong too. The audit assumes the printed intervals are 95 % intervals for the printed Hedges' *g*, which the paper's own column headings say. We have not contacted the authors, and nothing here says the pooled value is wrong rather than differently computed — only that it cannot be reproduced from the table beside it, and that the table alone gives 0.81. The paper is open access under CC BY 4.0, which is what lets us quote its values; the licence came from the Crossref record because the article page states Creative Commons Attribution without naming a version. Nothing in this article is advice about how to teach.
