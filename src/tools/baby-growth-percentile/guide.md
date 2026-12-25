---
name: Baby growth
num: 3223
shelf: everyday
code: T1204
section: baby-care
title: "Baby growth percentile calculator: weight, length and head size"
summary: "Type your baby's age, weight, length and head size to see WHO growth percentiles and z-scores for 0 to 24 months, with the median shown. An estimate, not medical advice."
status: live
ads: false
order: 3223
icon: curve
works: offline
updated: 2026-12-05
related: [baby-feeding-log, due-date-calculator, pregnancy-week-by-week, health-log, baby-milestones, baby-clothes-size]
sources:
  - "WHO Multicentre Growth Reference Study Group (2006). WHO Child Growth Standards: length/height-for-age, weight-for-age, weight-for-length, weight-for-height and body mass index-for-age: methods and development. Geneva: World Health Organization. Official LMS tables for 0 to 24 months, weight-for-age, length-for-age, head circumference-for-age and weight-for-length, girls and boys (who.int/tools/child-growth-standards/standards, tables checked 2026-12-05). The L, M and S values are copied unchanged."
  - "Cole TJ, Green PJ (1992). Smoothing reference centile curves: the LMS method and penalized likelihood. Statistics in Medicine 11: 1305–1319 (z = ((x/M)^L − 1) / (L × S))."
  - "Normal distribution function: Abramowitz M, Stegun IA (1964). Handbook of Mathematical Functions, formula 26.2.17."
flow:
  - { icon: sliders, label: "Age, sex" }
  - { icon: ruler, label: "Measures" }
  - { icon: curve, label: "Percentile" }
  - { icon: check, label: "Copy" }
---

## What it does

Health visitors and doctors compare a baby's weight, length and head size with the **WHO Child Growth Standards**, which describe how healthy, mostly breastfed babies from six countries grew. This page does the same sum for you. Type the age, the sex and any of the measurements, and it shows the **percentile** (a baby on the 40th percentile weighs more than 40 out of 100 babies of the same age and sex), the **z-score** (how many standard deviations from the median) and the WHO median for comparison.

It covers weight for age, length for age, head size for age and weight for length, from birth to 24 months. These are estimates for learning, not medical advice: one reading says little, and a steady line over several visits matters more than any single percentile. Ask your health visitor, paediatrician or doctor if you are worried.

Work out the age with the [[due-date-calculator]] or [[pregnancy-week-by-week]], and keep feeds and nappies in the [[baby-feeding-log]].

## How to use it

1. Choose **girl** or **boy** and type the **age in months**. A decimal such as 2.5 is fine.
2. Type the **weight**, the **length** (measured lying down) and, if you have it, the **head circumference**.
3. Switch **units** to pounds and inches if that is what your clinic used.
4. Read the table. Press **Copy result** or **Download CSV** to take it to a visit.

## What each setting does

- **Age in months**: the table is read at your exact age by joining the neighbouring months with a straight line.
- **Length lying down**: the WHO standard for under 2s uses recumbent length, which reads about 0.7 cm more than standing height.
- **Weight for length**: compares weight with the median weight of babies of the same length, whatever their age. It works for lengths of 45 to 110 cm.
- **Usual range**: the WHO calls −2 to +2 standard deviations (about the 2nd to 98th percentile) the usual range.

## Worked example

A 6-month-old girl weighs 7.0 kg. The WHO values for girls at 6 months are L −0.0756, M 7.297 and S 0.12204, so the median weight is 7.30 kg and her z-score works out to about **−0.34**, which is the **37th percentile**. In plain words: about 37 of 100 girls that age weigh less, 63 weigh more, and she sits comfortably in the usual range.

## FAQs

**Is a low percentile a problem?** Not by itself. Healthy babies sit anywhere in the usual range; what doctors watch is whether the baby keeps to a similar line over time.

**Why WHO and not the CDC charts?** The WHO standards describe growth under ideal feeding and care, mostly breastfeeding, and are recommended for babies under 2 in most countries including Canada, India and the UK.

**My baby was born early.** Use the age counted from the due date until about 2 years, and tell the clinic.

**Does anything leave my device?** No. The tables are part of the page and the sums run in your browser.
