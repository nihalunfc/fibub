---
title: "Recovering the unprinted interaction terms from a published BMI-by-residence odds-ratio table"
summary: "A 2025 cross-sectional study of 6,231 Indonesian adults prints eight joint BMI-and-residence odds ratios but no interaction coefficients. We refit its cross-tabulation with fibub's GLM calculator, recover the three missing terms, and find two of eight p-values in its first table cannot come from its own counts."
tools: [glm-calculator, hypothesis-tests, ordinal-regression, descriptive-stats]
updated: 2026-12-08
sources:
  - "Ayuningrum IY, Murti B, Mulyani S (2025), Interaction of Body Mass Index and Place of Residence as a Modifier of Diabetes Risk among Indonesian Adults, BIO Web of Conferences 193, 00069, doi:10.1051/bioconf/202519300069. Licence CC BY 4.0, from the article PDF's own statement (\"This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0\") and the copyright line \"© The Authors, published by EDP Sciences\", checked 2026-12-08. Confirmed from Crossref the same day (licence https://creativecommons.org/licenses/by/4.0/, start 2025-11-03, content-version vor; no update-to or update-policy record, and the three authors in the order given). Values used here: 7,579 selected for testing and 6,231 analysed; Table 1's counts and percentages for the outcome, body-mass-index category and place of residence; Table 2's full cross-tabulation of eight characteristics against the two outcome columns, with its p-value column; and Table 3's eighteen adjusted odds ratios with their 95 % confidence intervals and p values."
  - "Fisher scoring for generalized linear models: McCullagh, P. and Nelder, J. A. (1989), Generalized Linear Models, 2nd edition. Wald intervals on the log-odds scale and the multiplicative interaction ratio: Hosmer, D. W., Lemeshow, S. and Sturdivant, R. X. (2013), Applied Logistic Regression, 3rd edition."
paper:
  title: "Interaction of Body Mass Index and Place of Residence as a Modifier of Diabetes Risk among Indonesian Adults"
  authors: "Ayuningrum IY, Murti B, Mulyani S"
  journal: "BIO Web of Conferences"
  year: 2025
  doi: "10.1051/bioconf/202519300069"
  url: "https://www.bio-conferences.org/articles/bioconf/abs/2025/44/bioconf_icophtcd2025_00069/bioconf_icophtcd2025_00069.html"
  licence: "CC BY 4.0"
  reviewed: true
---

A cross-tabulation with its counts intact is a complete data set in miniature. Every count can be expanded back into rows, and a regression fitted to those rows reproduces exactly the model the counts support — which means a reader can compute, from a published table alone, the estimates the authors did not print. A 2025 paper in *BIO Web of Conferences* on 6,231 Indonesian adults publishes a full cross-tabulation and a table of eighteen adjusted odds ratios, but no interaction coefficients, even though effect modification is its subject. This article refits the table with [[glm-calculator|fibub's GLM calculator]], recovers the three missing interaction terms and audits the published p-values. This is an **arithmetic audit only**: we make no claim about body weight, diabetes, where anyone lives or any medical matter, and readers who want the substance should read the paper. For the plain tests see [[hypothesis-tests]]; for an ordered outcome see [[ordinal-regression]]; and [[descriptive-stats]] does the count-and-percentage bookkeeping of Step 1.

## The paper in brief

The authors analysed a national Indonesian survey: 7,579 adults were selected for HbA1c testing and 6,231 remained after exclusions. The outcome is HbA1c of 6.5 % or more, which 510 people (8.18 %) had. Body-mass-index category, sex, age band, childhood hunger, physical activity, fried-food frequency, place of residence and province are all cross-tabulated against that outcome in Table 2, with counts and row percentages.

Table 3 reports a multiple logistic regression. Age, sex, physical activity, fried food, residence and province appear as ordinary adjusted odds ratios. Then, in place of body-mass-index main effects, it lists **seven combinations of body-mass-index category and place of residence**, with normal weight and rural as the reference: underweight-rural 1.01, underweight-urban 0.67, normal-urban 1.48, overweight-rural 3.05, overweight-urban 3.97, obese-rural 6.60 and obese-urban 4.92, each with a 95 % interval. The paper's conclusion is that place of residence modifies the association between body-mass-index category and the outcome.

Those seven numbers plus the reference are the eight cells of a four-by-two table. They are not interaction coefficients, and the paper never prints the three numbers that would say how large the interaction is.

## Checked with the tools

**Step 1: the counts close, every one of them.** This is the check that licenses everything else. Each of Table 2's eight characteristics must sum to the same margins. All eight do: every one gives 5,721 in the HbA1c-below column, 510 in the at-or-above column and 6,231 in total. The row totals also match Table 1 exactly — underweight 816 + 31 = 847, normal 3,280 + 187 = 3,467, overweight 1,249 + 208 = 1,457, obese 376 + 84 = 460, and those four sum to 6,231; rural 2,431 + 184 = 2,615 and urban 3,290 + 326 = 3,616.

Table 1's percentages recover the counts to the last unit: 13.59 % of 6,231 is 846.8 for underweight's 847, 55.64 % is 3,466.9 for 3,467, 41.97 % is 2,615.2 for 2,615 and 8.18 % is 509.7 for 510. Nothing in this table is a transcription of something else. That makes it worth refitting.

**Step 2: the crude odds ratios, which the paper does not report.** Expanding Table 2's counts into one row per person gives a 6,231-row data set for each characteristic, and the GLM calculator's binomial family with a logit link returns the crude odds ratio with a Wald interval. The result beside the paper's adjusted figures:

| Comparison | Crude OR (tool, 95 % CI) | Paper's adjusted OR |
|---|---|---|
| Underweight vs normal | 0.67 (0.45 to 0.98) | — (joint categories only) |
| Overweight vs normal | 2.92 (2.37 to 3.60) | — |
| Obese vs normal | 3.92 (2.97 to 5.18) | — |
| Male vs female | **0.88 (0.73 to 1.06)** | **1.31** |
| Age 25-39 vs 15-24 | 2.30 (1.45 to 3.67) | 1.63 |
| Age 40-59 | 7.28 (4.71 to 11.27) | 5.10 |
| Age 60+ | 8.59 (5.53 to 13.36) | 7.35 |
| Childhood hunger ever | 1.54 (1.17 to 2.02) | 1.11 |
| Moderate activity | 0.92 (0.76 to 1.12) | 0.82 |
| Vigorous activity | 0.55 (0.39 to 0.76) | 0.58 |
| Fried food 4+ days | 1.48 (1.21 to 1.80) | 1.39 |
| Urban vs rural | 1.31 (1.09 to 1.58) | 1.21 |
| Kalimantan-Sulawesi-W. Nusa Tenggara | 1.20 (0.95 to 1.53) | 1.47 |

<!-- fig:crude -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="Crude odds ratios from the published counts against the paper’s adjusted ones, on log axes. Most sit near the line of equality; sex sits on the far side of 1, so adjustment reverses its direction." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Crude odds ratios against the published adjusted ones</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Crude odds ratios against the published adjusted ones</text><line x1="58" x2="546" y1="266.8" y2="266.8" style="stroke:var(--line)"/><text x="52" y="270.8" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="219.5" y2="219.5" style="stroke:var(--line)"/><text x="52" y="223.5" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="172.2" y2="172.2" style="stroke:var(--line)"/><text x="52" y="176.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="109.7" y2="109.7" style="stroke:var(--line)"/><text x="52" y="113.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="62.4" y2="62.4" style="stroke:var(--line)"/><text x="52" y="66.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="90" x2="90" y1="282" y2="286" style="stroke:var(--muted)"/><text x="90" y="299" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="189.5" x2="189.5" y1="282" y2="286" style="stroke:var(--muted)"/><text x="189.5" y="299" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="288.9" x2="288.9" y1="282" y2="286" style="stroke:var(--muted)"/><text x="288.9" y="299" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="420.4" x2="420.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="420.4" y="299" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="519.8" x2="519.8" y1="282" y2="286" style="stroke:var(--muted)"/><text x="519.8" y="299" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Adjusted odds ratio (paper)</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Crude odds ratio (tool)</text><path d="M58 282L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="228.2" cy="228.2" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="259.6" cy="162.6" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="423.2" cy="84.1" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="475.7" cy="72.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="190.1" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="161" cy="225.3" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="111.3" cy="260.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="236.7" cy="192.9" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="216.8" cy="201.1" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="244.7" cy="206.9" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="188" cy="227.2" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Equality</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">Eleven rows</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The crude odds ratio the GLM calculator gets from each of the paper's own cross-tabulations, against the adjusted odds ratio the paper reports, on log axes. Points near the dashed line are unaffected by adjustment. The point at an adjusted 1.31 with a crude 0.88 is sex, where adjustment reverses the direction.</figcaption></figure>
<!-- /fig:crude -->

Most adjusted estimates sit inside their crude interval, which is what you expect. Two do not. **Sex changes direction**: crude 0.88 (men lower) against adjusted 1.31 (men higher), which is the signature of a confounder correlated with both — here, almost certainly the age and body-mass-index distributions differing between men and women. And **childhood hunger** drops from a clearly non-null 1.54 to 1.11, consistent with its crude association being carried by age. Neither of these is in the paper, and both are useful context for anyone citing its numbers: the adjusted sex estimate is not a weaker version of a crude association, it is the opposite of one.

**Step 3: two of Table 2's eight p-values cannot come from its own counts.** Recomputing a Pearson chi-square on each of Table 2's own cross-tabulations gives:

| Characteristic | chi-square (df) | Recomputed p | Printed p |
|---|---|---|---|
| Body-mass-index category | 193.09 (3) | 1.3 x 10^-41 | < 0.001 |
| Sex | 1.87 (1) | 0.171 | 0.438 |
| Age band | 210.54 (3) | 2.2 x 10^-45 | < 0.001 |
| Childhood hunger | 9.62 (1) | 0.0019 | 0.002 |
| Physical activity | 13.28 (2) | 0.0013 | 0.002 |
| Fried food | 15.20 (1) | 0.000097 | < 0.001 |
| Place of residence | 7.91 (1) | 0.0049 | 0.089 |
| Province | 4.09 (2) | 0.129 | 0.483 |

Five agree. Three do not, and all three are printed *larger* than the counts give.

Here is why that cannot be a row-ordering slip in our reading of the table. The printed column contains **three values above 0.05** (0.438, 0.089, 0.483), while the eight cross-tabulations can produce only **one** such value (0.171, for sex). No matter which printed p is paired with which characteristic, at least two of them are unobtainable from these counts by a chi-square test. The conclusion survives every reading of the row order, which is what makes it evidence rather than a transcription quibble.

<!-- fig:pvals -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="Each characteristic as its printed p-value against the one its own counts give. Five sit on or near the line; sex, place of residence and province sit well above it, and all three printed values are larger." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Table 2's p-values against its own counts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Table 2's p-values against its own counts</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--line)"/><text x="52" y="286" text-anchor="end" style="fill:var(--muted)">0.0001</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0.001</text><line x1="58" x2="546" y1="166" y2="166" style="stroke:var(--line)"/><text x="52" y="170" text-anchor="end" style="fill:var(--muted)">0.01</text><line x1="58" x2="546" y1="108" y2="108" style="stroke:var(--line)"/><text x="52" y="112" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="282" y2="286" style="stroke:var(--muted)"/><text x="58" y="299" text-anchor="middle" style="fill:var(--muted)">0.00001</text><line x1="155.6" x2="155.6" y1="282" y2="286" style="stroke:var(--muted)"/><text x="155.6" y="299" text-anchor="middle" style="fill:var(--muted)">0.0001</text><line x1="253.2" x2="253.2" y1="282" y2="286" style="stroke:var(--muted)"/><text x="253.2" y="299" text-anchor="middle" style="fill:var(--muted)">0.001</text><line x1="350.8" x2="350.8" y1="282" y2="286" style="stroke:var(--muted)"/><text x="350.8" y="299" text-anchor="middle" style="fill:var(--muted)">0.01</text><line x1="448.4" x2="448.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="448.4" y="299" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="546" x2="546" y1="282" y2="286" style="stroke:var(--muted)"/><text x="546" y="299" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Recomputed chi-square p (log scale)</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Printed p (log scale)</text><line x1="58" x2="546" y1="125.5" y2="125.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="120.5" text-anchor="end" style="fill:var(--muted)">p = 0.05</text><line x1="419" x2="419" y1="50" y2="282" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="415" y="62" text-anchor="end" style="fill:var(--muted)">0.05</text><path d="M58 340L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="58" cy="241.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="471.2" cy="70.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="58" cy="241.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="281" cy="206.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="264.5" cy="206.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="154.1" cy="241.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="320.7" cy="110.9" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="459.2" cy="68.3" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Equality</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">Eight rows</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Each of Table 2's eight p-values against the Pearson chi-square p-value its own counts give. Five agree. Sex, place of residence and province are printed larger than their counts allow — and the printed column holds three values above 0.05 where the counts can produce only one, so the mismatch survives any reading of the row order.</figcaption></figure>
<!-- /fig:pvals -->

The one that matters is place of residence. Its printed 0.089 reads as "not significant on its own", which fits the paper's framing of residence as a modifier rather than a cause. Its own counts — 7.04 % against 9.02 % on 2,615 and 3,616 people — give chi-square 7.91 and p = 0.005, and the crude logistic fit agrees (odds ratio 1.31, Wald p = 0.005, likelihood-ratio p = 0.0046). With a continuity correction it is 0.0057, still nowhere near 0.089. Residence is associated with the outcome in this data set before any adjustment. Whether that changes the paper's interpretation is for its authors; the arithmetic is not in doubt. A likely explanation is that the p-column came from a survey-weighted or cluster-adjusted procedure rather than from the unweighted counts beside it, but the three disagreements do not share one design-effect factor, so we offer that as a possibility and not a diagnosis.

**Step 4: Table 3 passes completely, and tells us its multiplier.** All eighteen rows are internally consistent. The geometric centre of each interval — the square root of the product of its ends — reproduces the printed odds ratio to three decimals in every row (1.627 for 1.63, 5.103 for 5.10, 6.604 for 6.60, 4.919 for 4.92 and so on), so the intervals are symmetric Wald intervals on the log-odds scale. Dividing the log of the interval's ratio by twice 1.95996 recovers the standard error, and the implied Wald p-values land on the printed ones throughout: 0.0588 against 0.061, 0.0361 against 0.038, 0.0025 against 0.003, 0.0009 against 0.001, 0.0631 against 0.067, 0.0175 against 0.018, 0.0321 against 0.033. The two loose ones (childhood hunger 0.524 against 0.508, Sumatera 0.945 against 0.984) are rows where the estimate sits almost exactly at the null, so the p-value is extremely sensitive to the second decimal of the interval. The multiplier is the normal 1.96, not a t value — which is right for a logistic model.

So the regression table can be trusted, and the first table's p-column cannot. That asymmetry is worth knowing before citing either.

**Step 5: recovering the three interaction terms.** The eight joint odds ratios are a four-by-two surface, and the question "does residence modify the body-mass-index association?" has a number: the ratio of what urban residence does at each weight category to what it does at normal weight. Written out, for each category,

interaction ratio = OR(category, urban) / [ OR(category, rural) x OR(normal, urban) ]

which is exactly the product-term coefficient a logistic model with an interaction would report. From the paper's own eight numbers:

| Body-mass-index category | Rural OR | Urban OR | If urban acted the same way (x1.48) | Recovered interaction ratio |
|---|---|---|---|---|
| Underweight | 1.01 | 0.67 | 1.49 | **0.448** |
| Normal | 1.00 (ref) | 1.48 | 1.48 | 1 (by definition) |
| Overweight | 3.05 | 3.97 | 4.51 | **0.880** |
| Obese | 6.60 | 4.92 | 9.77 | **0.504** |

<!-- fig:joint -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="The paper’s eight joint odds ratios. The dashed line is where the urban points would fall if urban residence multiplied the odds by 1.48 at every weight category. The underweight and obese urban points fall far below it." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Residence does not simply multiply</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Residence does not simply multiply</text><line x1="58" x2="546" y1="285.2" y2="285.2" style="stroke:var(--line)"/><text x="52" y="289.2" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="245.1" y2="245.1" style="stroke:var(--line)"/><text x="52" y="249.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="190.7" y2="190.7" style="stroke:var(--line)"/><text x="52" y="194.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="158.8" y2="158.8" style="stroke:var(--line)"/><text x="52" y="162.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="118.7" y2="118.7" style="stroke:var(--line)"/><text x="52" y="122.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="64.3" y2="64.3" style="stroke:var(--line)"/><text x="52" y="68.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="98.7" x2="98.7" y1="292" y2="296" style="stroke:var(--muted)"/><text x="98.7" y="309" text-anchor="middle" style="fill:var(--muted)">under</text><line x1="234.2" x2="234.2" y1="292" y2="296" style="stroke:var(--muted)"/><text x="234.2" y="309" text-anchor="middle" style="fill:var(--muted)">normal</text><line x1="369.8" x2="369.8" y1="292" y2="296" style="stroke:var(--muted)"/><text x="369.8" y="309" text-anchor="middle" style="fill:var(--muted)">over</text><line x1="505.3" x2="505.3" y1="292" y2="296" style="stroke:var(--muted)"/><text x="505.3" y="309" text-anchor="middle" style="fill:var(--muted)">obese</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Body-mass-index category</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Adjusted odds ratio (log scale)</text><line x1="58" x2="546" y1="245.1" y2="245.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="240.1" text-anchor="end" style="fill:var(--muted)">reference</text><circle cx="98.7" cy="244.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="234.2" cy="245.1" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="369.8" cy="157.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="96.9" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="98.7" cy="276.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="234.2" cy="214.3" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="369.8" cy="136.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="505.3" cy="120" r="4.5" style="fill:var(--c-tools);opacity:1"/><path d="M98.7 213.5L234.2 214.3L369.8 126.8L505.3 66.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Rural</text><circle cx="125" cy="36" r="4" style="fill:var(--c-tools)"/><text x="136" y="40" style="fill:var(--muted)">Urban</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="198" y="40" style="fill:var(--muted)">If x1.48</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The eight joint body-mass-index-and-residence odds ratios from the paper's Table 3, with normal weight in a rural area as the reference. The dashed line shows where the urban points would sit if urban residence multiplied the odds by the same 1.48 at every weight category. Underweight and obese fall to about half that, which are the interaction ratios 0.448 and 0.504.</figcaption></figure>
<!-- /fig:joint -->

These three numbers are the paper's finding, stated as the quantity that states it, and they are not in the paper. Two of them are large: at normal weight, urban residence multiplies the odds by 1.48, while at obesity it multiplies them by 4.92/6.60 = **0.75** — the opposite direction. The departure from multiplicativity is a factor of about two for underweight and obese adults and only about 12 % for overweight ones. A reader can now see what "modification" means here in a way that eight separate odds ratios do not show: the two factors do not simply multiply, and the non-multiplicativity is concentrated at the two ends of the weight scale.

**Step 6: the reading we cannot settle, and why it does not matter.** There are two ways a table like this is produced, and the paper does not say which.

Under the first reading, the model contained the eight joint categories as a single eight-level variable (seven dummies) *and* a separate residence term. That model is not identified: seven dummies already describe all eight cells, so adding residence makes the design matrix rank-deficient by exactly one. We built that design on a small, clearly synthetic eight-cell data set of our own and handed it to the tool, which refuses it outright: "The column residence[Urban] is a copy or combination of the columns before it, so its effect cannot be told apart. Leave it out." That refusal is the correct answer, and it is the quickest way to find out that a design of this shape cannot be fitted.

Under the second reading — the usual one — the model had body-mass-index dummies, a residence term and three product terms, and the seven joint odds ratios in the table were computed from it for presentation. That model is identified, and the three product terms are precisely the 0.448, 0.880 and 0.504 recovered above. We prefer this reading because it makes the table self-consistent, and because the printed residence odds ratio of 1.21 is then the main effect it looks like. Either way, the three interaction ratios are the numbers the published eight imply, so Step 5 holds under both readings.

| What we checked | Paper | Tool |
|---|---|---|
| Table 2 margins, eight characteristics | 5,721 / 510 / 6,231 | all eight close exactly |
| Table 1 percentages against counts | 13.59, 55.64, 23.38, 7.38, 41.97, 58.03, 8.18 % | 13.593, 55.641, 23.383, 7.382, 41.968, 58.032, 8.185 % |
| Crude odds ratio, urban vs rural | not reported | 1.309 (1.085 to 1.580), p = 0.005 |
| Crude odds ratio, male vs female | not reported | 0.880 (0.733 to 1.057) — adjusted 1.31 reverses it |
| Table 2 p-values | 3 of 8 above 0.05 | at most 1 can be |
| Table 3 interval centres | 18 odds ratios | all 18 reproduce to 3 decimals |
| Table 3 multiplier | not stated | 1.95996, the normal one |
| Interaction terms | not reported | 0.448, 0.880, 0.504 |

## How we made the graphs

The script is `scripts/blog-figures/bmi-residence-joint-category-odds-ratios-submultiplicative.mjs`. It imports `runGlm` from `src/lib/sci/glm-calculator.ts`, the module behind the GLM calculator, and `chi2Sf` from `src/lib/sci/hyptest.ts`, and draws with `chart`, `figure` and `inject` from `scripts/blog-figures/svg.mjs`.

Where every input comes from:

- **All 32 counts of Table 2**, the outcome totals and the Table 1 percentages: the paper.
- **The expanded data set**: *built by us* from those counts, one row per person per characteristic, which is an exact representation of the cross-tabulation and nothing more. The script prints it as CSV when run with `--csv`.
- **The eighteen adjusted odds ratios, their intervals and p values**: the paper's Table 3.
- **The crude odds ratios, intervals, Wald z values and likelihood-ratio tests**: computed by `runGlm` with family `binomial` and link `logit`, the tool's own code path, with the paper's reference categories.
- **The interaction ratios**: *our* arithmetic on the paper's eight joint odds ratios, as set out in Step 5.
- **The collinear design of Step 6**: *our own* synthetic eight-cell table, labelled as such; it illustrates a property of the design matrix, not of the authors' data.

The first figure plots the crude odds ratio from the tool against the paper's adjusted one on a log scale, with the line of equality, so confounding shows as distance from the line. The second plots the printed p-values against the recomputed chi-square p-values on a log scale with the 0.05 lines, where the three disagreements stand out. The third plots the eight joint odds ratios against body-mass-index category, rural and urban, with the dashed line showing where the urban points would lie if the two factors simply multiplied.

## How we test the maths

The checks are in `tests/sci-tools/glm-calculator.mjs`, which already pins the tool against statsmodels for Poisson, negative binomial, gamma and binomial fits and runs with `node tests/sci.mjs` on every change.

New with this article:

- **Logistic regression on a two-by-two table returns the cross-product ratio exactly.** For the residence counts, the tool's odds ratio equals (326 x 2431) / (184 x 3290) to 10^-11 — the closed form, not a decimal we printed. The same identity is checked for the fried-food and childhood-hunger rows.
- **The counts close.** All eight of Table 2's characteristics are checked to sum to 5,721, 510 and 6,231.
- **The crude urban odds ratio and its interval** are pinned at 1.30915 (1.08459 to 1.58020) with a Wald p of 0.00502 and a likelihood-ratio statistic of 8.0234 on 1 degree of freedom, p = 0.004618.
- **The Pearson chi-square for place of residence** is pinned at 7.9098 on 1 degree of freedom, p = 0.004916, and the test records that at most one of Table 2's eight cross-tabulations can give a p above 0.05.
- **The Wald interval multiplier** is checked by rebuilding each printed interval: the geometric centre of the tool's own interval equals its odds ratio to 10^-12, which is the identity Step 4 uses on the paper's table.
- **The interaction identity** is pinned to the closed form: OR(obese, urban) divided by OR(obese, rural) times OR(normal, urban) is 0.5037, and the three ratios are checked against the published eight odds ratios directly.

## Check it yourself

Two parts: a small typed table that shows the method is exact, and the full fit.

**The identity, in sixteen rows.** Open the [[glm-calculator|GLM calculator]], set **Example** to "My own data", and paste this into the table box:

```
place,high
rural,no
rural,no
rural,no
rural,no
rural,no
rural,no
rural,yes
rural,yes
urban,no
urban,no
urban,no
urban,yes
urban,yes
urban,yes
urban,yes
urban,yes
```

Set **Response (y)** to `high`, **Family** to "Binomial (yes/no)", **Link** to `logit`, **Counts as "yes"** to `yes`, and tick `place` under **Predictors (x)**. The odds ratio for urban comes out as exactly **5**, which is the cross-product ratio (5 x 6) / (2 x 3). That is the identity the whole audit rests on: for a two-by-two table, logistic regression and the cross-product ratio are the same number.

**The real table.** The residence cross-tabulation is 6,231 rows, too many to type, so run the article's script with `--csv` to write them out and load the file with the tool's file picker. With **Response** `dm`, **Family** "Binomial (yes/no)", **Link** `logit`, "yes" counted as `1` and `residence` as the only predictor with `Rural` as the reference, you should see:

- odds ratio **1.3091**, 95 % interval **1.0846 to 1.5802**
- coefficient 0.26938, standard error 0.09601, z = 2.806, p = **0.0050**
- a likelihood-ratio test against the intercept-only model of 8.023 on 1 degree of freedom, p = **0.0046**

Compare that with the 0.089 printed beside the same counts.

## What researchers can use it for

- **Expand any published cross-tabulation and refit it.** A table of counts is a complete data set; [[glm-calculator]] turns it into crude odds ratios, intervals and likelihood-ratio tests that the paper may not have reported, in one paste.
- **Check an adjusted estimate against its crude one.** A sign reversal, as with sex here, is a confounding story worth a sentence in any paper that cites the adjusted figure.
- **Audit an odds-ratio table from its intervals alone.** The geometric centre must equal the point estimate, and the interval width recovers the standard error, the z value and the p-value. Eighteen rows took one run and found no error — which is exactly what makes the first table's three mismatches evidence.
- **Recover an interaction the authors did not print.** Joint-category odds ratios divide into product terms with no extra data, and the quotient is the quantity an effect-modification claim is actually about.
- **Test whether your own design is identified before fitting it.** Joint categories and a main effect of one of their components cannot both be estimated, and the tool names the offending column instead of returning numbers — the cheapest way to find that out.

## The fine print

- **This is an arithmetic audit, not a health study.** We make no claim about body weight, diabetes, diet, physical activity, where anyone lives, or any clinical or dietary matter. Nothing here is medical advice. The substantive questions belong to the paper and its authors.
- **We never saw the individual records.** The crude odds ratios come from expanding the paper's own published counts, which reproduces the cross-tabulation exactly and carries no information beyond it.
- **Crude and adjusted odds ratios are different quantities**, and the differences in Step 2 are what adjustment is for. We report them as context, not as corrections.
- **Our interaction ratios inherit the rounding of the published odds ratios**, which are printed to two decimals, so each carries about 1 to 2 % of uncertainty. The directions and the factor-of-two departures are far larger than that.
- **We cannot confirm what produced Table 2's p-column.** We show only that at least two of its values cannot come from a chi-square on the counts printed beside them, under any ordering of the rows. A survey-weighted procedure is the obvious candidate and we do not assert it.
- **Step 6 is deliberately two-sided.** We give both readings of Table 3's structure and show the recovered interaction ratios hold under either.
- **The paper is not retracted or corrected.** Crossref's record for the DOI carries no `update-to` or `update-policy` entry, and the PDF carries none of the retraction marks EDP Sciences prints on every page of a withdrawn article, both checked 2026-12-08.
