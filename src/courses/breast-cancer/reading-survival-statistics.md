---
title: 'Reading survival statistics: curves, hazard ratios and absolute benefit'
seoTitle: 'Reading survival statistics: KM curves and hazard ratios'
summary: Read a Kaplan-Meier curve, understand censoring, turn a hazard ratio into an absolute benefit and a number needed to treat, and check how well a risk score ranks patients with the concordance index.
minutes: 20
updated: 2026-12-19
sources:
  - 'Kaplan, E. L. and Meier, P. (1958), Nonparametric estimation from incomplete observations, J Am Stat Assoc 53:457'
  - 'Cox, D. R. (1972), Regression models and life-tables, J R Stat Soc B 34:187'
  - 'Harrell, F. E. et al. (1982), Evaluating the yield of medical tests, JAMA 247:2543'
  - 'Altman, D. G. and Andersen, P. K. (1999), Calculating the number needed to treat for trials where the outcome is time to an event, BMJ 319:1492'
quiz:
  - q: In a trial, a patient moves abroad after 2 years without relapse. In the survival analysis she is
    choices: ['Dropped from the study', 'Counted as a relapse at 2 years', 'Censored at 2 years: counted as relapse-free up to then']
    ans: 2
    why: Censoring keeps what we know (2 relapse-free years) without guessing what happened later.
  - q: 'Control arm: 80% relapse-free at 5 years. Hazard ratio 0.75. About what is the treated arm?'
    choices: ['60%', '85%', '95%']
    ans: 1
    why: 'Under proportional hazards S_treated = 0.80^0.75 ≈ 0.846, so about 85%: an absolute gain near 5 points, NNT about 20.'
  - q: A risk score has a C-index of 0.5. It
    choices: ['Ranks patients no better than a coin toss', 'Is right half the time about who relapses', 'Is perfect']
    ans: 0
    why: C-index is the share of comparable pairs the score puts in the right order. 0.5 is chance, 1 is perfect.
---

**Module 2 · about 20 minutes · read first: 2.2.** You'll be able to read a Kaplan-Meier curve, explain censoring, convert a hazard ratio into an absolute benefit and NNT, and say what a C-index measures.

<div class="bigidea">A relative effect (hazard ratio) only means something for a person once you know their starting risk. The same drug can save 1 in 10 or 1 in 200, depending on who takes it.</div>

## 1. Time to event and censoring

Cancer trials follow people for years, but not everyone is followed to the end: some join late, some move away, the study closes. Their time is **censored**: we know they were event-free up to that point and nothing after. Dropping them would waste information; counting them as events would be wrong.

See how ignoring censoring biases the answer in the [censoring simulator](/science/censoring-simulator/).

## 2. The Kaplan-Meier curve

The **Kaplan-Meier** curve starts at 100% and steps down at each event. At each step, the survival so far is multiplied by (1 − events ÷ people still at risk). Censored people leave the "at risk" count without causing a step; they show as small ticks.

Read off the **5-year survival** (height of the curve at 5 years) and the **median** (time where it crosses 50%). Always look at the **number at risk** under the plot: the right end of a curve, where few people remain, is shaky.

Build curves from your own data with the [survival analysis tool](/science/survival-analysis/). If you only have a published figure, the [KM curve rebuild](/science/km-curve-reconstruction/) estimates the patient-level data from the curve and the numbers at risk (the Guyot method) so you can re-analyse it.

## 3. The hazard ratio

The **hazard** is the event rate among people still event-free. The **hazard ratio** (HR) from a Cox model compares the two arms: HR 0.75 means the treated arm has events at 75% of the control rate, at every time point if hazards are proportional. It is **relative**: it says nothing on its own about how many people benefit.

## 4. From relative to absolute

With proportional hazards, **S_treated(t) = S_control(t)^HR**.

Worked example: control 5-year relapse-free survival 80%, HR 0.75.

- S_treated = 0.80^0.75 = 0.846, so 84.6%.
- Absolute gain: 84.6 − 80 = 4.6 percentage points.
- **Number needed to treat** (NNT) = 1 ÷ 0.046 ≈ 22: about 22 people treated for one fewer relapse by 5 years.

Now the same HR for a low-risk patient whose control survival is 97%: 0.97^0.75 = 0.9774, a gain of 0.74 points, NNT about 135. Same drug, very different personal benefit.

Do this with the [hazard ratio to absolute risk](/science/hazard-ratio-to-absolute-risk/) converter, then show it as 100 people in the [risk icon array](/science/risk-icon-array/); the [NNT calculator](/science/nnt-calculator/) does other trial designs. For late recurrence after hormone therapy, the [CTS5 calculator](/science/cts5-calculator/) gives a real example of a validated risk score.

## 5. How good is a risk score? The C-index

Prognostic scores (NPI, CTS5, machine learning models) give each person a risk. The **concordance index** takes every pair of people where we know who had the event first and asks: did the score give the higher risk to the one who relapsed earlier? The share of pairs it gets right is the C-index.

- 0.5: no better than chance. 0.6 to 0.7: typical for clinical scores. Above 0.8: strong.
- **Harrell's C** uses all usable pairs; **Uno's C** weights pairs to correct for heavy censoring and is fairer when follow-up differs between groups.

Try it with the [concordance index calculator](/science/concordance-index/), which also gives a bootstrap confidence interval.

## 6. Common mix-ups

- "HR 0.75 means 25% fewer people die." No: it means a 25% lower event *rate*; the absolute difference depends on the baseline risk.
- "Median survival 5 years means I have 5 years." No: it is the middle of a spread; half the people live longer, some much longer.
- "The curves crossed, so the HR is wrong." When curves cross, hazards are not proportional and one HR summarises the trial poorly; look at survival at fixed times instead.

## 7. Key points

- Censored people count as event-free up to when they left.
- Kaplan-Meier multiplies the survival at each event; check the number at risk.
- S_treated = S_control^HR; absolute gain and NNT depend on the starting risk.
- The C-index measures how well a score ranks people, from 0.5 (chance) to 1.

You've finished the course. Use the [pathology report decoder](/science/breast-pathology-report/) and the [questions for your oncologist](/documents/oncology-questions/) to put it into practice.
