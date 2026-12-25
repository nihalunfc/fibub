---
name: Censoring simulator
num: 4525
shelf: science
code: T2225
section: biostatistics
title: "Censoring simulator: why Kaplan-Meier is right and simple percentages are wrong"
summary: "Simulate a survival study with staggered entry and people lost to follow-up, and watch Kaplan-Meier recover the true curve while two common shortcuts get it wrong. A swimmer plot shows who was censored and why."
status: live
ads: false
order: 4525
icon: curve
works: offline
updated: 2026-12-19
related: [survival-analysis, survival-sample-size, concordance-index]
sources:
  - "Kaplan and Meier (1958), Nonparametric estimation from incomplete observations, J Am Stat Assoc 53:457. Event times are exponential with the median you set; entry is uniform over recruitment; loss to follow-up is exponential at the yearly rate you set (Collett, Modelling Survival Data in Medical Research, 3rd ed., chapter 1)."
  - "All data are simulated in your browser with a fixed seed per study number."
flow:
  - { icon: sliders, label: "Set study" }
  - { icon: play, label: "Simulate" }
  - { icon: curve, label: "Compare" }
---

## What it does

In a survival study not everyone has the event before the study ends. Some people joined late and have only been followed a short time; some moved away. Their times are **censored**: we know they were event-free up to a point, but not what happened after. This simulator makes a study with a known true survival curve and shows three ways of reading it:

- **Kaplan-Meier**, which uses each censored person for exactly as long as they were followed;
- **counting censored people as event-free**, which assumes nobody censored ever has the event, so it is too optimistic;
- **leaving censored people out**, which keeps only the people whose outcome is known, mostly the early events, so it is too pessimistic.

Only Kaplan-Meier stays close to the truth, and the gap between the shortcuts grows with more censoring. A swimmer plot of the first 25 people shows when each joined and why their follow-up stopped.

To analyse your own data use [[survival-analysis]]; to see how censoring changes the number of patients a trial needs, [[survival-sample-size]]; and to score a model on censored data, the [[concordance-index|C-index calculator]].

## How to use it

1. Set the number of people, the true median survival, how long recruitment lasts, the follow-up after the last person joins, and the yearly loss to follow-up.
2. Read the chart: the dashed line is the truth, the thick line Kaplan-Meier, and the two thin lines the shortcuts.
3. Press **New random study** to draw another sample. Kaplan-Meier wobbles around the truth; the shortcuts stay biased.

## What each setting does

- **People**: more people make Kaplan-Meier less wobbly.
- **True median survival**: the time by which half the people would have the event.
- **Recruitment period and follow-up**: people who join late are followed for less time, so a short follow-up means more censoring when the study closes.
- **Lost to follow-up**: people who leave early for reasons unrelated to the event.
- **Read survival at**: the time used for the numbers under the chart.

## Worked example

With 200 people, a true median of 36 months, 24 months of recruitment, 24 more of follow-up and 5 % a year lost, study number 7 has 93 events, 92 people still event-free when the study closed and 15 lost. At 36 months the truth is 50.0 % event-free. Kaplan-Meier gives 51.3 %. Counting the censored as event-free gives 57.5 %, and leaving them out gives 31.5 %.

## Why it matters

Reports that say "70 % of our patients are alive" without saying how long each was followed mix people followed for ten years with people followed for one month. Kaplan-Meier assumes only that censoring is not linked to the outcome (people who leave are no sicker than those who stay). If sicker people drop out more, even Kaplan-Meier is too optimistic.

## FAQs

**Is any data real?** No, every study is simulated in your browser.

**Why does Kaplan-Meier stop early?** It cannot go past the longest follow-up. Beyond it, no method knows the answer.

**What does "not reached" mean for the median?** Fewer than half the people had the event during follow-up, so the curve never fell to 50 %.
