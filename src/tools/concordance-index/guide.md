---
name: C-index calculator
num: 4523
shelf: science
code: T2223
section: biostatistics
title: "C-index calculator: Harrell's and Uno's concordance for survival models (free)"
summary: "Paste time, event and a risk score to get Harrell's C, Uno's C, Somers' D and a bootstrap interval, and compare two models on the same people. Matches scikit-survival. Runs in your browser."
status: live
ads: false
order: 4523
icon: chart
works: offline
updated: 2026-12-19
related: [survival-analysis, roc-curve, survival-sample-size]
sources:
  - "Harrell, Califf, Pryor, Lee and Rosati (1982), Evaluating the yield of medical tests, JAMA 247:2543; tied times and scores counted as in lifelines and scikit-survival (concordance_index_censored), which this tool matches exactly."
  - "Uno, Cai, Pencina, D'Agostino and Wei (2011), On the C-statistics for evaluating overall adequacy of risk prediction procedures with censored survival data, Stat Med 30:1105; matches scikit-survival's concordance_index_ipcw with the same data used for the censoring estimate."
  - "Example numbers are made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sigma, label: "Count pairs" }
  - { icon: chart, label: "C-index" }
---

## What it does

The concordance index, or C-index, says how well a survival model puts people in the right order. Take any two people where we know who had the event first. If the model gave that person the higher risk score, the pair is concordant. The C-index is the share of such pairs the model gets right: 0.5 is no better than tossing a coin, 1 is a perfect ranking. It is the survival version of the area under the ROC curve, and it is the score used by many survival prediction competitions and by papers that compare prognostic models.

The tool gives **Harrell's C** (the usual one), **Uno's C** (which corrects for heavy censoring), **Somers' D**, the counts behind them, and a bootstrap interval. Add a second score column to see if a new model ranks people better than an old one on the same patients.

For Kaplan-Meier curves and a Cox model on the same data use [[survival-analysis]]; to plan how many events a study needs, [[survival-sample-size]]; and for a yes/no outcome at one time point, the [[roc-curve]].

## How to use it

1. Paste one row per person: follow-up time, event (1 if it happened, 0 if the person was censored), and the model's score. Columns can be separated by tabs, commas or spaces, as they come from Excel, R or Python.
2. Say whether a higher score means higher risk (a Cox linear predictor, a hazard ratio, a predicted probability of the event) or longer survival (a predicted survival time).
3. Read the C-index, its interval and the counts. Open "How the pairs were counted" to see the working.
4. Download the results as CSV, or the report as an image, PDF or Word file.

## What each setting does

- **A higher score means**: flips the direction. Getting this wrong turns a C of 0.75 into 0.25.
- **Uno's C up to time (tau)**: only pairs whose earlier time is before tau count. Pick a time where a fair number of people are still followed; the default is the last event time.
- **Bootstrap resamples**: draws people with replacement and recomputes C, giving a 95 % percentile interval. With two scores the same resamples give an interval for the difference, which is the honest way to compare models fitted on the same people.

## Worked example

The example has 8 people and 4 events. The first event (time 2, score 0.9) can be paired with all 7 people still followed after it, and its score beats all of them: 7 concordant. The event at time 4 (score 0.7) is paired with 6 later people; one of them (time 5, score 0.8) scored higher, so 5 concordant and 1 discordant. The events at times 6 and 9 add 3 concordant, 1 discordant and 1 concordant, 1 discordant. That is 16 concordant out of 19 comparable pairs, so **C = 16 / 19 = 0.842**. Censored people are never the earlier member of a pair, because we do not know when their event would have happened.

## Harrell's or Uno's?

Harrell's C depends a little on how much censoring there is: when many people are censored early, pairs of early events dominate. Uno's C reweights each pair by how likely it was to be seen, so two studies with different follow-up can be compared. When censoring is light the two agree closely. Report Harrell's C for comparison with older papers and Uno's C when follow-up differs a lot.

## FAQs

**Is a C of 0.65 good?** For cancer prognosis from routine clinical data, values from 0.6 to 0.75 are typical. Above 0.8 is unusual and worth checking for leakage (a variable that is only known after the event).

**Why is my C below 0.5?** Most often the direction is the wrong way round: choose "longer survival" if your score is a predicted time.

**Can I use survival probabilities?** Yes, choose "longer survival" for a predicted chance of being event-free at a fixed time. Use the same time for everyone.

**Is the data sent anywhere?** No. Everything is worked out in your browser; nothing you paste leaves your device.
