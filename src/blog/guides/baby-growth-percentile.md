---
title: "What a baby's weight percentile means, and why the line matters more"
seoTitle: "What does a baby's weight percentile mean?"
summary: "What the 30th percentile really says, how WHO growth charts use L, M and S values, what z-scores are, and why the trend over visits matters more than one dot."
tools: [baby-growth-percentile, baby-feeding-log, due-date-calculator, health-log]
updated: 2026-12-06
sources:
  - "WHO Multicentre Growth Reference Study Group (2006). WHO Child Growth Standards: length/height-for-age, weight-for-age, weight-for-length, weight-for-height and body mass index-for-age: methods and development. Geneva: World Health Organization. Official LMS tables for 0 to 24 months, weight-for-age, length-for-age, head circumference-for-age and weight-for-length, girls and boys (who.int/tools/child-growth-standards/standards, tables checked 2026-12-05). The L, M and S values are copied unchanged."
  - "Cole TJ, Green PJ (1992). Smoothing reference centile curves: the LMS method and penalized likelihood. Statistics in Medicine 11: 1305–1319 (z = ((x/M)^L − 1) / (L × S))."
  - "Normal distribution function: Abramowitz M, Stegun IA (1964). Handbook of Mathematical Functions, formula 26.2.17."
---

"Your baby is on the 30th percentile" is not a mark on a test. This article explains what a growth percentile says, how the World Health Organization (WHO) charts behind it are built, what a z-score is, and why doctors look at the path across visits rather than any single reading. It is for new parents, carers and students of nursing or child health. Everything here is an estimate for learning, **not medical advice**: if you are worried about your baby's growth, talk to your health visitor, paediatrician or doctor. To work out an early baby's corrected age, start with the [[due-date-calculator]]; to keep feeds alongside weights, use the [[baby-feeding-log]]; and to note visits and readings over time, try the [[health-log]].

## What it is

A **percentile** compares one measurement with healthy babies of the same age and sex. On the 30th percentile, about 30 in 100 such babies are lighter and 70 are heavier. The 50th percentile is the **median**, the middle baby. A baby on the 10th percentile and one on the 90th can both be perfectly healthy.

The WHO Child Growth Standards come from a study of about 8,500 children in Brazil, Ghana, India, Norway, Oman and the USA, raised in good conditions and mostly breastfed. Because they describe how babies grow when things go well, they are used for under-2s in most countries.

**L, M and S.** Weights at a given age are not spread evenly: there is a longer tail of heavier babies. The WHO describes each age with three numbers:

- **M**: the median.
- **S**: the spread, roughly the standard deviation as a fraction of the median.
- **L**: a bend that straightens out the lopsided spread.

From these, any measurement x becomes a **z-score**:

> z = ((x ÷ M)^L − 1) ÷ (L × S)

A z-score says how many standard steps the baby is from the median: 0 is the median, −1 is about the 16th percentile, +2 about the 98th. The percentile is then read from the normal bell curve. The WHO calls −2 to +2 the usual range.

**The line matters more than the dot.** Healthy babies tend to follow roughly the same percentile line over months. A single low reading may be a full nappy or a cold. What prompts a closer look is a baby who drops across two or more of the main lines, or a weight that stops rising.

## How to use it

1. Under **Baby is**, choose a girl or a boy.
2. Type the **Age in months (0 to 24)**. A decimal such as 4.5 works.
3. Pick **Units**: kg and cm, or lb and inches.
4. Type the weight, the length measured lying down and, if you have it, the head circumference. Leave any you do not have blank.
5. Read the table: each row shows the percentile, the z-score, the WHO median and whether the reading sits in the usual range.
6. Press **Copy result** or **Download CSV** to keep a record for the next visit.

## A worked example

A made-up baby boy is weighed at five visits: **5.2 kg at 2 months, 6.6 kg at 4, 7.6 kg at 6, 8.6 kg at 9 and 9.2 kg at 12 months**.

Take the 9-month visit. The WHO values for boys at 9 months are L = 0.0917, M = 8.9014 kg and S = 0.10881.

- x ÷ M = 8.6 ÷ 8.9014 = 0.96614
- 0.96614^0.0917 = 0.99685, and 0.99685 − 1 = −0.00315
- L × S = 0.0917 × 0.10881 = 0.009978
- z = −0.00315 ÷ 0.009978 = **−0.32**, which is the **38th percentile**

Across all five visits his percentiles are **29, 30, 35, 38 and 33**. He moves a little up and down, but stays on the same part of the chart, just under the median. That is the steady line a health visitor hopes to see.

## Checked with the tools

A script (`scripts/blog-figures/baby-growth-percentile-guide.mjs`) ran each visit through the tool's own `assess()` in `src/lib/everyday/growth.ts`, which reads the official WHO tables. It gave z-scores of −0.548, −0.520, −0.391, −0.316 and −0.434, and percentiles of 29.2, 30.1, 34.8, 37.6 and 33.2. It then drew the 3rd, 50th and 97th percentile lines from the same tables.

<!-- fig:curves -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The made-up boy's five weights sit between the 29th and 38th percentile, just under the WHO median line, from 2 to 12 months." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Weight for age, boys (WHO), with one baby's visits</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Weight for age, boys (WHO), with one baby's visits</text><line x1="58" x2="546" y1="190.7" y2="190.7" style="stroke:var(--line)"/><text x="52" y="194.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="118.6" y2="118.6" style="stroke:var(--line)"/><text x="52" y="122.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="46.4" y2="46.4" style="stroke:var(--line)"/><text x="52" y="50.4" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="119" x2="119" y1="234" y2="238" style="stroke:var(--muted)"/><text x="119" y="251" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="241" x2="241" y1="234" y2="238" style="stroke:var(--muted)"/><text x="241" y="251" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="363" x2="363" y1="234" y2="238" style="stroke:var(--muted)"/><text x="363" y="251" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="424" x2="424" y1="234" y2="238" style="stroke:var(--muted)"/><text x="424" y="251" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="485" x2="485" y1="234" y2="238" style="stroke:var(--muted)"/><text x="485" y="251" text-anchor="middle" style="fill:var(--muted)">21</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Age (months)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weight (kg)</text><path d="M58 200.1L68.2 190.1L78.3 180.5L88.5 171.1L98.7 162L108.8 155.2L119 148.6L129.2 143.4L139.3 138.3L149.5 134L159.7 129.8L169.8 126.2L180 122.6L190.2 119.4L200.3 116.3L210.5 113.4L220.7 110.6L230.8 108L241 105.6L251.2 103.1L261.3 100.8L271.5 98.7L281.7 96.4L291.8 94.2L302 92.2L312.2 90L322.3 88L332.5 86L342.7 83.9L352.8 82.1L363 80L373.2 78L383.3 76.2L393.5 74.1L403.7 72.3L413.8 70.4L424 68.4L434.2 66.5L444.3 64.6L454.5 62.7L464.7 60.7L474.8 58.8L485 57L495.2 55.1L505.3 53.1L515.5 51.2L525.7 49.3L535.8 47.3L546 45.4" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><text x="552" y="49.4" text-anchor="start" style="fill:var(--ink)">97th</text><path d="M58 214.5L68.2 206.4L78.3 198.4L88.5 190.4L98.7 182.5L108.8 176.7L119 170.8L129.2 166.3L139.3 161.9L149.5 158.1L159.7 154.5L169.8 151.5L180 148.4L190.2 145.7L200.3 143.1L210.5 140.8L220.7 138.5L230.8 136.5L241 134.4L251.2 132.6L261.3 130.7L271.5 128.8L281.7 127.1L291.8 125.4L302 123.6L312.2 122L322.3 120.4L332.5 118.7L342.7 117.1L352.8 115.7L363 114.1L373.2 112.5L383.3 111.1L393.5 109.5L403.7 108L413.8 106.5L424 105L434.2 103.6L444.3 102.1L454.5 100.7L464.7 99.1L474.8 97.7L485 96.2L495.2 94.8L505.3 93.3L515.5 91.9L525.7 90.4L535.8 89L546 87.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><text x="552" y="91.6" text-anchor="start" style="fill:var(--ink)">50th</text><path d="M58 226.6L68.2 220L78.3 213.1L88.5 206.4L98.7 199.5L108.8 194.5L119 189.4L129.2 185.5L139.3 181.5L149.5 178.3L159.7 175.1L169.8 172.5L180 169.9L190.2 167.8L200.3 165.6L210.5 163.7L220.7 161.7L230.8 160.1L241 158.4L251.2 156.8L261.3 155.4L271.5 153.9L281.7 152.5L291.8 151L302 149.6L312.2 148.3L322.3 147L332.5 145.7L342.7 144.5L352.8 143.2L363 141.9L373.2 140.8L383.3 139.6L393.5 138.3L403.7 137.2L413.8 136L424 134.9L434.2 133.7L444.3 132.6L454.5 131.4L464.7 130.3L474.8 129.1L485 128.1L495.2 126.9L505.3 125.8L515.5 124.6L525.7 123.6L535.8 122.5L546 121.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><text x="552" y="125.5" text-anchor="start" style="fill:var(--ink)">3rd</text><circle cx="98.7" cy="187.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="167.6" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="153.2" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="138.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="130.1" r="4.5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>WHO weight-for-age lines for boys at the 3rd, 50th and 97th percentiles, worked out from the official LMS values by the tool's valueAtZ(), and a made-up baby's five visits. An illustration, not a real child.</figcaption></figure>
<!-- /fig:curves -->

<!-- fig:scurve -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="Near the median, 100 grams moves a 6-month-old boy about 4.5 percentiles; near the 97th percentile the same 100 grams moves it less than 1." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Percentile for each weight, boys at 6 months</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Percentile for each weight, boys at 6 months</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--line)"/><text x="52" y="208" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="169.6" y2="169.6" style="stroke:var(--line)"/><text x="52" y="173.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="135.2" y2="135.2" style="stroke:var(--line)"/><text x="52" y="139.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="100.8" y2="100.8" style="stroke:var(--line)"/><text x="52" y="104.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="66.4" y2="66.4" style="stroke:var(--line)"/><text x="52" y="70.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="204" y2="208" style="stroke:var(--muted)"/><text x="58" y="221" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="180" x2="180" y1="204" y2="208" style="stroke:var(--muted)"/><text x="180" y="221" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="302" x2="302" y1="204" y2="208" style="stroke:var(--muted)"/><text x="302" y="221" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="424" x2="424" y1="204" y2="208" style="stroke:var(--muted)"/><text x="424" y="221" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="204" y2="208" style="stroke:var(--muted)"/><text x="546" y="221" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">Weight (kg)</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Percentile</text><line x1="58" x2="546" y1="118" y2="118" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="113" text-anchor="end" style="fill:var(--muted)">median 7.93 kg</text><path d="M58 203L70.2 202.5L82.4 201.8L94.6 200.7L106.8 199.4L119 197.8L131.2 195.7L143.4 193.2L155.6 189.9L167.8 186.3L180 182L192.2 177L204.4 171.5L216.6 165.3L228.8 158.8L241 151.7L253.2 144.1L265.4 136.4L277.6 128.7L289.8 120.8L302 112.8L314.2 105.1L326.4 97.5L338.6 90.5L350.8 83.8L363 77.4L375.2 71.6L387.4 66.2L399.6 61.4L411.8 56.9L424 53.2L436.2 49.7L448.4 46.8L460.6 44.4L472.8 42.1L485 40.3L497.2 38.7L509.4 37.5L521.6 36.3L533.8 35.4L546 34.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The percentile the tool's assess() gives for each weight of a 6-month-old boy. Percentiles bunch up in the middle and spread out at the ends.</figcaption></figure>
<!-- /fig:scurve -->

The second chart explains why percentiles near the middle jump about: at 6 months, 100 grams moves a boy about 4.5 percentiles near the median but less than one near the 97th. A swing from the 35th to the 55th can be a single feed.

## Where it is used

- **Routine baby checks.** Health visitors, nurses and doctors plot each weight on the child's chart.
- **Feeding support.** A slow weight trend can prompt a feeding review; a steady one reassures.
- **Public health.** Countries report the share of children below −2 z-scores to track undernutrition.

## Common mistakes

- **Treating the 50th percentile as the goal.** It is only the middle. A baby who keeps to the 20th is growing as well as one who keeps to the 70th.
- **Comparing readings from different scales.** Home scales, clothes and nappies all add error. Compare readings from the same clinic scale.
- **Using birth age for a premature baby.** Use the age counted from the due date until about 2 years.
- **Using standing height for an under-2.** The WHO tables for this age use length lying down.

## Questions people ask

**What do the main percentile lines on paper charts mean?** Many printed charts show lines such as the 2nd, 9th, 25th, 50th, 75th, 91st and 98th. Crossing two of these spaces is what most guidance treats as worth a closer look.

**Why does my baby's percentile drop after six months?** Many babies settle onto a slightly different line as feeding changes and they become more active. Ask at your next check if the drop is large or keeps going.

**Is the WHO chart right for every country?** It is the standard for under-2s in most countries. Follow your clinic's own chart.
