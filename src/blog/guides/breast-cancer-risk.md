---
title: "What a 5-year breast cancer risk means, and how the Gail model works it out"
seoTitle: "What does a 5-year breast cancer risk mean? Gail model"
summary: "How the Gail model turns age, periods, births, biopsies and family history into a 5-year and lifetime risk, why 1.67 % matters, and who the model does not fit."
tools: [breast-cancer-risk, breast-screening-schedule, risk-icon-array, oncology-questions]
updated: 2026-12-19
sources:
  - "Gail MH et al. (1989), Projecting individualized probabilities of developing breast cancer for white females who are being examined annually, J Natl Cancer Inst 81: 1879-1886 (the model)."
  - "US National Cancer Institute, Breast Cancer Risk Assessment Tool (bcrisktool.cancer.gov) and its BCRA R package (rates, relative risks and attributable risks for each group; the tool's results match it). Gail MH et al. (2007) JNCI 99: 1782 (Black women); Matsuno RK et al. (2011) JNCI 103: 951 (Asian and Pacific Islander women); Banegas MP et al. (2017) JNCI 109 (Hispanic women)."
  - "The 1.67 % 5-year threshold comes from the NSABP P-1 prevention trial (Fisher B et al. 1998, JNCI 90: 1371) and is used in US guidance on risk-reducing medicines (USPSTF 2019, checked 2026-12-19)."
  - "The women in the worked example are made up; every number comes from the tool's own code."
---

> **For learning, not medical advice.** A risk model gives an estimate for a group of people like you, not a forecast for you. Talk to a doctor before acting on any number here, and check the official source for screening rules where you live.

The breast cancer risk tool estimates the chance that a woman will be diagnosed with invasive breast cancer in the next five years and by age 90, using the Gail model that the US National Cancer Institute (NCI) runs as its Breast Cancer Risk Assessment Tool. This guide explains what those percentages mean, where they come from and when to trust them. Once you have a number, the [[breast-screening-schedule|screening schedule]] shows what your age group is offered, the [[risk-icon-array]] turns the percentage into a picture of 100 women, and the [[oncology-questions|question list]] helps you take it to a doctor.

## What it is

The Gail model starts from how often breast cancer is diagnosed in women of your age and ethnic group in the US cancer registries. It then scales that rate up or down by a **relative risk** built from six answers:

- how many breast biopsies you have had, and whether any showed atypical hyperplasia
- your age at your first period
- your age when your first child was born (or no births)
- how many first-degree relatives (mother, sisters, daughters) had breast cancer

Each answer adds a fixed amount to a score, and the relative risk is e raised to that score. A woman with no risk factors in the model can still have a relative risk above 1, because the reference is "first period at 14 or later, first child before 20, no biopsies and no relatives with breast cancer".

The model then works year by year from your age. In each year it takes the breast cancer rate for that age, multiplied by your relative risk, and the chance of dying of something else first. Adding up the years gives an **absolute risk**: the share of women with your answers who would be diagnosed in the period. The tool shows this for the next 5 years and for your lifetime (to age 90), next to the same figure for an average woman of your age and group.

A 5-year risk of **1.67 % or more** has a special meaning in the US. It was the entry level for a large trial of risk-reducing medicines, and doctors still use it as the point to discuss them.

## How to use it

1. Tick any of the three boxes in **First, is this model for you?** If one applies, stop: the model is not built for you.
2. Type your **age** (35 to 85) and choose your **race or ethnicity**. The model uses different registry rates for each group.
3. Choose your **age at first period**, **age at first live birth** and the number of **mother, sisters or daughters** with breast cancer. "Unknown" is allowed and counts as the lowest-risk answer.
4. Choose the number of **breast biopsies**. If you had any, say whether one showed **atypical hyperplasia**.
5. Read your 5-year and lifetime risk next to the average, the dots picture and the relative risk under and over 50. Save it as a PDF to take to an appointment.

## A worked example

Two made-up white women are both 50. Both had their first period at 12 and their first child at 27.

- **Ana** has never had a biopsy and no close relative with breast cancer. Her 5-year risk is **1.07 %** and her lifetime risk **9.9 %**. Her relative risk is 1.70 (from her first period and first birth), the same before and after 50.
- **Beth** has the same history, plus one biopsy that showed no atypical hyperplasia and a mother who had breast cancer. Her 5-year risk is **2.25 %** and her lifetime risk **19.6 %**. An average woman of 50 has **1.29 %** and **11.2 %**.

Beth's 5-year risk is above 1.67 %, so a US doctor might talk with her about risk-reducing medicines and screening. In dots, 2 of 100 women like Beth would be diagnosed within five years, and 98 would not.

## Checked with the tools

The chart below runs the tool's own code (`src/lib/sci/bcrat.ts`) for both women at every age from 35 to 80. The tool's results were checked against the NCI's own BCRA package to seven decimal places on ten test women.

<!-- fig:age -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Five-year risk rises with age for all three; Beth passes the 1.67 % line at about 40, dips at 50 when her biopsy counts for less, then rises again." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>5-year risk of invasive breast cancer by age</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">5-year risk of invasive breast cancer by age</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="214.9" y2="214.9" style="stroke:var(--line)"/><text x="52" y="218.9" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="73.6" y2="73.6" style="stroke:var(--line)"/><text x="52" y="77.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="112.2" x2="112.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="112.2" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="329.1" x2="329.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="329.1" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="437.6" x2="437.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="437.6" y="279" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Age (years)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">5-year risk (%)</text><line x1="58" x2="546" y1="183.3" y2="183.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="178.3" text-anchor="end" style="fill:var(--muted)">1.67 %</text><path d="M58 219.2L68.8 211.4L79.7 203.7L90.5 196L101.4 188.2L112.2 180.5L123.1 172.9L133.9 165.3L144.8 157.7L155.6 150.1L166.4 142.6L177.3 145.2L188.1 147.9L199 150.6L209.8 153.4L220.7 156.1L231.5 151.4L242.4 146.7L253.2 142L264 137.3L274.9 132.8L285.7 127L296.6 121.4L307.4 115.8L318.3 110.3L329.1 104.9L340 99.8L350.8 94.8L361.6 90L372.5 85.4L383.3 81L394.2 78.9L405 77.1L415.9 75.6L426.7 74.4L437.6 73.6L448.4 71.6L459.2 70.2L470.1 69.3L480.9 69L491.8 69.1L502.6 69.7L513.5 71.3L524.3 73.9L535.2 77.6L546 82.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 246.7L68.8 244L79.7 241.2L90.5 238.4L101.4 235.6L112.2 232.8L123.1 230.1L133.9 227.4L144.8 224.6L155.6 221.9L166.4 219.1L177.3 217.6L188.1 216L199 214.5L209.8 213L220.7 211.4L231.5 209.2L242.4 206.9L253.2 204.7L264 202.4L274.9 200.2L285.7 197.5L296.6 194.7L307.4 192L318.3 189.4L329.1 186.8L340 184.3L350.8 181.9L361.6 179.6L372.5 177.3L383.3 175.2L394.2 174.2L405 173.3L415.9 172.6L426.7 172L437.6 171.5L448.4 170.7L459.2 169.9L470.1 169.5L480.9 169.3L491.8 169.4L502.6 169.7L513.5 170.5L524.3 171.7L535.2 173.5L546 175.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 248.8L68.8 245.9L79.7 243.2L90.5 240.3L101.4 237.5L112.2 234.7L123.1 231L133.9 227.4L144.8 223.7L155.6 220.1L166.4 216.4L177.3 213.4L188.1 210.4L199 207.3L209.8 204.3L220.7 201.3L231.5 199.4L242.4 197.6L253.2 195.8L264 193.9L274.9 192.2L285.7 189.3L296.6 186.4L307.4 183.6L318.3 180.8L329.1 178.1L340 175.8L350.8 173.6L361.6 171.5L372.5 169.4L383.3 167.4L394.2 165.2L405 163.2L415.9 161.2L426.7 159.5L437.6 157.8L448.4 157.1L459.2 156.6L470.1 156.4L480.9 156.4L491.8 156.8L502.6 157.6L513.5 158.8L524.3 160.6L535.2 162.9L546 165.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Beth (biopsy, mother)</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">Ana (no biopsy, no relative)</text><line x1="462.8" x2="474.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="478.8" y="40" style="fill:var(--muted)">Average woman</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Gail 5-year risk for the two made-up women of the worked example and the average white woman, ages 35 to 80, computed with the tool's own code. The dashed line is the average; 1.67 % is the US threshold for discussing risk-reducing medicines.</figcaption></figure>
<!-- /fig:age -->

The risk climbs with age, because breast cancer becomes more common. Beth passes 1.67 % at about 40. Her line dips at 50 because the model gives a biopsy less weight from that age (her relative risk falls from 4.8 to 3.6), then climbs again. Ana stays close to the average woman all along.

## Where it is used

- **Family doctors and breast clinics** use it to decide who to refer to a high-risk service, or who to offer risk-reducing medicine.
- **Researchers** use it to pick people for prevention trials and to compare newer models.
- **Teachers** use it to show how relative and absolute risk differ: a relative risk of 2 sounds large, but on a low starting rate it is still a small absolute number.

## Common mistakes

1. **Using it after a breast cancer, DCIS or LCIS diagnosis.** The model does not apply; your care team uses other tools.
2. **Using it with a known BRCA1 or BRCA2 change, or a strong family history on the father's side.** Gail only counts first-degree relatives and misses inherited genes. Models such as CanRisk (BOADICEA) use the full family tree.
3. **Reading 2 % as "I will get it".** It means about 2 in 100 women with your answers are diagnosed in five years.
4. **Forgetting that the rates are American.** Outside the US, rates differ, so treat the result as a rough guide.

## Questions people ask

**Is a lifetime risk of 20 % "high risk"?** Many guidelines call a lifetime risk of 20 % or more "high", but they usually work it out with family-history models, not Gail. Ask for a referral if your family history is strong.

**Does breast density change the answer?** Not in this model. Density raises risk a little, and some newer models include it.

**Why does choosing "unknown" lower my risk?** The model treats unknown answers as the lowest-risk choice, so fill in what you can.
