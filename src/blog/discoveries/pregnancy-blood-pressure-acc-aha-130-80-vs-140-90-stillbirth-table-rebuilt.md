---
title: "Pregnancy blood pressure: 130/80 vs 140/90 for stillbirth, tables rebuilt"
summary: "In 9,448 pregnancies, 130/80 flagged 7 times as many women as 140/90 but found stillbirths less sharply. Rebuilt 2 × 2 tables match the paper and show a swapped pair."
tools: [blood-pressure-checker, diagnostic-test-calculator, odds-risk-ratio]
updated: 2026-12-07
sources:
  - "Nisar MI, Kabole I, Khanam R, Shahid S, Bakari BA, Chowdhury NH, Qazi MF, Dutta A, Rahman S, Khalid J, et al. (2024), Does the implementation of revised American College of Cardiology and American Heart Association (ACC/AHA) guidelines improve the identification of stillbirths and preterm births in hypertensive pregnancies: a population-based cohort study from South Asia and sub-Saharan Africa, BMC Pregnancy and Childbirth 24: 451, doi:10.1186/s12884-024-06637-2. Licence CC BY 4.0, checked on the publisher's page (link.springer.com) and on Crossref, 2026-12-07; no correction or retraction recorded on Crossref. Values used here, from the abstract and Results text (the tables were not readable): 9,448 women with blood pressure readings; elevated 1,168 (12.4 %), stage 1 1,437 (15.2 %), stage 2 234 (2.5 %); 310 stillbirths, 9,109 live births, 887 preterm births; stillbirth sensitivity 8.4 (JNC7) and 28.1 (ACC/AHA), specificity 97.7 and 82.7, PPV 11.0 and 5.2, NPV 97.0 for both; preterm sensitivity 3.5 and 17.2, specificity given in the Results as 'ACC/AHA 97.9 and JNC7 82.7, respectively', PPV 15.3 (JNC7) and 9.9 (ACC/AHA), NPV 90.3 and 90.1; RR for stillbirth 1.8 (1.4 to 2.3) ACC/AHA and 3.6 (2.5 to 5.3) JNC7; RR for preterm birth 1.6 (JNC7; 95 % CI 1.2 to 2.2 in the abstract, 1.1 to 2.2 in the Results) and 1.0 (0.8 to 1.2, ACC/AHA); 23 and 81 more stillbirths per 1,000; numbers needed to diagnose 43 and 12 (stillbirth), 7154 and 18 (preterm). Visit value = mean of the second and third of three readings."
  - "Blood pressure categories in the tool: 2025 AHA/ACC High Blood Pressure Guideline, as cited on the Blood pressure checker page (checked 2026-12-05). The 2025 categories use the same cut-offs as the 2017 ACC/AHA guideline used by the paper."
paper:
  title: "Does the implementation of revised American College of Cardiology and American Heart Association (ACC/AHA) guidelines improve the identification of stillbirths and preterm births in hypertensive pregnancies: a population-based cohort study from South Asia and sub-Saharan Africa"
  authors: "Nisar MI, Kabole I, Khanam R, Shahid S, Bakari BA, Chowdhury NH, Qazi MF, Dutta A, Rahman S, Khalid J, et al."
  journal: "BMC Pregnancy and Childbirth"
  year: 2024
  doi: "10.1186/s12884-024-06637-2"
  url: "https://doi.org/10.1186/s12884-024-06637-2"
  licence: "CC BY 4.0"
  reviewed: true
---

In 2017 the American College of Cardiology and American Heart Association lowered the line for high blood pressure from **140/90** to **130/80**, and the 2025 guideline kept it. Should the lower line also be used in pregnancy, where high blood pressure is a warning sign for stillbirth and early birth? A 2024 study in *BMC Pregnancy and Childbirth* followed **9,448 pregnant women** in Bangladesh, Pakistan and Tanzania to find out. Its answer: the lower line flags far more women but picks out risk much less sharply. The categories it compares are exactly the ones in fibub's [[blood-pressure-checker]], so we used them, and the paper's own counts, to rebuild its tables with the [[diagnostic-test-calculator]] and [[odds-risk-ratio|risk ratio tool]].

## The paper in brief

Community health workers measured each woman's blood pressure three times, three minutes apart, at visits from 24 weeks of pregnancy to two months after birth, and used the **mean of the second and third readings**. Each woman was placed in the highest category she ever reached. Under the ACC/AHA scheme, **12.4 %** (1,168 women) reached "elevated", **15.2 %** (1,437) stage 1 (130 to 139 or 80 to 89) and **2.5 %** (234) stage 2 (140 or more, or 90 or more). The older JNC7 rule calls only the stage 2 women hypertensive.

There were **310 stillbirths** and **887 preterm births** among 9,109 live births. With the 140/90 rule, women flagged had **3.6 times** the risk of stillbirth; with 130/80, **1.8 times**. The 140/90 rule needed to flag **12 women** to find one stillbirth; the 130/80 rule needed **43**. For preterm birth the 130/80 rule found no extra risk at all (RR 1.0). The authors concluded that the lower threshold did not improve the identification of these outcomes.

## Checked with the tools

**Step 1: the cut-offs.** We ran the Blood pressure checker's `category` function at every boundary. 119/79 is normal, 120/79 elevated, 130/79 and 119/80 stage 1, 140/89 and 139/90 stage 2: identical to the paper's definitions. The tool has one extra band, "very high" at 180/120 or more, which sits inside stage 2. So "JNC7 hypertension" is the tool's stage 2 or very high, and "ACC/AHA hypertension" is stage 1 or above.

**Step 2: averaging.** The paper drops the first reading; the tool averages every line you type. For three readings of 138/88, 128/78 and 126/76 the tool gives **131/81, stage 1**; typing only the second and third gives **127/77, elevated**. The first reading of a sitting is often the highest, which is why study protocols drop it.

**Step 3: rebuilding the stillbirth table.** Because every woman flagged by 140/90 is also flagged by 130/80, the counts give the number who tested positive under each rule: **234** and **1,437 + 234 = 1,671**. Positive predictive value times positives, divided by sensitivity, must return the number of stillbirths. It gives **306** from the JNC7 figures and **309** from the ACC/AHA figures, both within the rounding of the printed percentages of the true **310**. Filling in the two 2 × 2 tables (26 of 234 flagged women and 284 of the rest for 140/90; 87 of 1,671 and 223 of the rest for 130/80, out of the 9,419 women with a recorded birth) and putting them through the Diagnostic test calculator and the risk ratio tool reproduces the paper:

| Stillbirth | Paper, 140/90 | Rebuilt | Paper, 130/80 | Rebuilt |
|---|---|---|---|---|
| Sensitivity | 8.4 % | 8.4 % | 28.1 % | 28.1 % |
| Specificity | 97.7 % | 97.7 % | 82.7 % | 82.6 % |
| Positive predictive value | 11.0 % | 11.1 % | 5.2 % | 5.2 % |
| Negative predictive value | 97.0 % | 96.9 % | 97.0 % | 97.1 % |
| Risk ratio (95 % CI) | 3.6 (2.5 to 5.3) | 3.59 (2.46 to 5.26) | 1.8 (1.4 to 2.3) | 1.81 (1.42 to 2.30) |
| Extra stillbirths per 1,000 flagged | 81 | 80.2 | 23 | 23.3 |
| Number needed to diagnose | 12 | 12.5 | 43 | 42.9 |

Every stillbirth figure in the paper closes on the same two small tables, which is good evidence they were computed correctly.

**Step 4: where the extra risk sits.** The rebuilt tables split the women into three groups (Figure 1). Below 130/80 the stillbirth rate is **29 per 1,000**; in stage 1 only it is **42 per 1,000** (61 of 1,437 women); in stage 2 it is **111 per 1,000**. Stage 1 sits close to the overall rate of 33 per 1,000, so adding it to the "hypertension" group dilutes the signal. That is the paper's main finding, seen directly.

<!-- fig:risk -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 316" role="img" aria-label="Stillbirth rate in three blood pressure groups rebuilt from the paper's counts: about 29 per 1,000 below 130/80, 42 in stage 1 only and 111 in stage 2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Stillbirths per 1,000 women, by highest blood pressure category</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Stillbirths per 1,000 women, by highest blood pressure category</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="217" y2="217" style="stroke:var(--line)"/><text x="52" y="221" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="143" y2="143" style="stroke:var(--line)"/><text x="52" y="147" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="69" y2="69" style="stroke:var(--line)"/><text x="52" y="73" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">120</text><line x1="139.3" x2="139.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="139.3" y="271" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="464.7" x2="464.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="464.7" y="271" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Category: 1 = below 130/80, 2 = stage 1 only, 3 = stage 2</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Stillbirths per 1,000</text><line x1="58" x2="546" y1="193.1" y2="193.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="188.1" text-anchor="end" style="fill:var(--muted)">all women 33 per 1,000</text><circle cx="139.3" cy="200.7" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="175.6" r="6" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="48.5" r="6" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Stillbirths per 1,000 in each group, from the 2 × 2 tables rebuilt here (our reconstruction; the paper does not print rates by category). Stage 1 on its own carries about the average risk; the excess sits in stage 2, which is why the 140/90 rule finds a stillbirth for every 12 women it flags and the 130/80 rule needs 43.</figcaption></figure>
<!-- /fig:risk -->

**Step 5: the preterm figures and a swapped pair.** The same logic has a strict consequence: a rule that flags a superset of women can only have **higher** sensitivity and **lower** specificity. The Results give preterm specificity as "ACC/AHA 97.9 and JNC7 82.7". That cannot be right, because 130/80 flags 1,584 women with a live birth against 208 for 140/90. With the pairs assigned the other way (140/90: sensitivity 3.5 %, specificity 97.9 %; 130/80: 17.2 % and 82.7 %) the printed figures predict **204** and **1,575** flagged live-born babies, against **208** and **1,584** from the counts, and positive predictive values of 15.2 % and 9.7 % against the printed 15.3 % and 9.9 %. With the pairs as printed they predict 1,575 and 204, the wrong way round. The tables also give a preterm risk ratio of **1.55 (1.11 to 2.16)** for 140/90, which agrees with the Results' interval (1.1 to 2.2) rather than the abstract's (1.2 to 2.2), and **0.99** for 130/80. The preterm reconstruction assumes all 887 preterm babies are among the 9,109 live births with blood pressure data; the paper does not say so, which explains the small leftover gaps (53 against 55 extra per 1,000, a number needed to diagnose of 19 against 18).

## How we made the graphs

The script `scripts/blog-figures/pregnancy-blood-pressure-acc-aha-130-80-vs-140-90-stillbirth-table-rebuilt.mjs` imports `category`, `parseReadings` and `summarise` from `src/lib/health/blood-pressure.ts` (the Blood pressure checker's maths), `fromTable` from `src/lib/sci/diagtest.ts` and `single` from `src/lib/sci/oddsratio.ts`, and prints every number in this article. The counts and percentages are the paper's; the 2 × 2 cell counts are our reconstruction from them, rounded to whole women. The rates in Figure 1 come from those cells, not from a table in the paper.

## How we test the maths

`tests/tools/blood-pressure-checker.mjs` checks the tool in a browser: three readings average 128/82, stage 1; 118/76 normal; 125/70 elevated; 142/85 stage 2; 185/125 brings the urgent warning. New with this article, a browser-free block at the top of the same file pins the paper's boundaries (130/79 and 119/80 are stage 1, 140/89 and 139/90 stage 2) and the averaging example: 138/88, 128/78 and 126/76 average 131/81, stage 1, while the last two alone average 127/77, elevated.

## Check it yourself

1. Open the [[blood-pressure-checker]] and replace the readings with 138/88, 128/78 and 126/76, one per line. **Average** shows **131/81** and the category **Stage 1 high blood pressure**.
2. Delete the first line. The average becomes **127/77** and the category **Elevated**: the paper's way of averaging puts this woman a band lower.
3. Open the [[diagnostic-test-calculator]] with **2 × 2 table** selected and type True positives 26, False positives 208, False negatives 284, True negatives 8901. It reads **Sensitivity 8.4 %, specificity 97.7 %**, with a positive predictive value of **11.1 %**: the paper's 140/90 stillbirth figures.
4. Change the table to 87, 1584, 223 and 7525 for the 130/80 rule: sensitivity **28.1 %**, specificity **82.6 %**.

## What researchers can use it for

- **Auditing nested screening rules**: whenever one cut-off flags a subset of another, sensitivity and specificity must move in opposite, known directions, and positives × PPV ÷ sensitivity must return the same number of cases. That catches swapped columns at once.
- **Recovering 2 × 2 tables from prose**: category counts plus any two accuracy measures are enough to rebuild a table and then compute what the paper did not print, such as rates by category.
- **Teaching why lower thresholds trade precision for reach**, using real counts rather than made-up ones.
- **Protocol checks**: the Blood pressure checker shows how much dropping the first reading changes a category near a boundary.

## The fine print

The rebuilt tables are our reconstruction from rounded percentages; they reproduce the printed figures but are not the authors' data. The women came from rural and peri-urban sites in three countries, so rates elsewhere will differ. The checker uses guideline categories for adults in general; pregnancy has its own definitions (for example pre-eclampsia), and blood pressure in pregnancy should always be judged by a midwife or doctor. This is general education, not medical advice. Anyone pregnant with a reading of 140/90 or more, or with headache, vision changes or swelling, should contact their maternity service promptly.
