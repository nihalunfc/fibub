---
name: Survival sample size
num: 4181
shelf: science
code: T1881
section: biostatistics
title: "Survival sample size: events and patients for log-rank, non-inferiority and one-sample trials online (free)"
summary: "How many events and patients a time-to-event study needs: Schoenfeld and Freedman formulas for the log-rank test with accrual, follow-up, loss to follow-up, piecewise survival, non-inferiority margin, one-sample log-rank and power curves."
status: live
ads: false
order: 4181
icon: sliders
works: offline
updated: 2026-12-08
related: [survival-analysis, sample-size, competing-risks, fine-gray-regression]
sources:
  - "Schoenfeld (1983), Sample-size formula for the proportional-hazards regression model, Biometrics 39:499-503; Freedman (1982), Tables of the number of patients required in clinical trials using the logrank test, Statistics in Medicine 1:121-129; Finkelstein, Muzikansky and Schoenfeld (2003), Comparing survival of a sample to that of a standard population, Journal of the National Cancer Institute 95:1434-1439; Wu (2015) for the one-sample log-rank sample size; Latouche, Porcher and Chevret (2004), Sample size formula for proportional hazards modelling of competing risks, Statistics in Medicine 23:3263. Checked against independent python (numpy, scipy) implementations, scipy numerical integration and a 1,500-run Monte Carlo log-rank simulation."
flow:
  - { icon: sliders, label: "Set effect" }
  - { icon: table, label: "Set survival" }
  - { icon: check, label: "Read N" }
  - { icon: chart, label: "Power curve" }
---

## What it does

A survival study is powered by events, not patients: the log-rank test has the power you want once enough events have happened. This tool turns an assumed hazard ratio into the number of events needed (Schoenfeld or Freedman), then into the number of patients you must enrol, given how fast the control group has events, how long you recruit, how long you follow, and how many patients drop out. It also does non-inferiority (a margin on the hazard ratio), power for a given sample size, a one-sample log-rank test against a standard population, a simple competing-risks allowance, power curves and a table for other hazard ratios. It replaces the everyday use of the survival modules in PASS and nQuery. For a study with a binary or continuous outcome see [[sample-size]]; to analyse the data afterwards see [[survival-analysis]] and [[competing-risks]].

## How to use it

1. Choose the design (two groups, or one group against a standard population) and what to find (sample size for a power, or power for a sample size).
2. Enter the hazard ratio, the allocation (new treatment patients per control patient), the significance level and the power.
3. Describe the control survival: a median, a constant rate, survival at one time, or a piecewise table such as "0, 0.08" and "12, 0.04" (the rate switches to 0.04 from month 12).
4. Enter the accrual time, the total study time and the loss to follow-up and competing-event rates (percent of patients per time unit).

## What each option does

- **Schoenfeld** and **Freedman**: two classic formulas for the events needed; they agree closely for modest effects.
- **Non-inferiority**: the test is one-sided and the hazard ratio is compared with a margin above 1 (for example 1.3) instead of 1.
- **Loss to follow-up**: patients leave at a constant rate; more patients are needed because fewer reach an event.
- **Competing event**: another event removes patients before they can have the one you study, treated as an extra constant hazard in both groups.

## The method

Events: d = (z_a + z_b)^2 (1 + k)^2 / (k (ln HR)^2). Patients: each patient enters at a random time in the accrual period and is followed to the end of the study; the chance of an event in each arm is found by integrating hazard times survival over that follow-up, and patients = events / the average chance. Power for a given number of patients first turns patients into events, then power = Phi(sqrt(d k) / (1 + k) |ln HR| - z_a).

## Worked example

A trial expects a control median of 12 months and a hazard ratio of 0.7, with two-sided 5 % significance, 80 % power and equal groups. It needs 247 events (253 with Freedman's formula). With recruitment over 12 months and total study time 30 months, 74.5 % of control and 61.7 % of new-treatment patients have an event, so 364 patients (182 per group) are needed. If 1 % of patients are lost each month, 400 are needed. For 90 % power the trial needs 331 events. With only 300 patients the power drops to 72 %. For non-inferiority with a true hazard ratio of 1, a margin of 1.3, one-sided 2.5 % significance and 90 % power, 611 events and 820 patients are needed. A simulation of 1,500 trials with 363 patients gave a power of 79.6 %.

![Power against number of patients for the example trial](/guides/survival-sample-size/power-curve.png)

## Limits

The packages also offer group-sequential and adaptive designs, non-proportional hazards (weighted log-rank), cure models, stratified and cluster designs, Weibull and other survival distributions and enrolment that is not uniform. This tool assumes proportional hazards, uniform accrual, exponential or piecewise-exponential survival and constant loss to follow-up. The competing-risk allowance is a rough guide that treats the hazard ratio as a subdistribution hazard ratio and the competing hazard as constant.

## Privacy

Everything is worked out in your browser. Nothing is uploaded or stored.

## FAQs

**Why are events, not patients, the target?** The log-rank test only uses the times of events, so power depends on how many happen. Patients matter because they are how you get events.

**Which hazard ratio should I assume?** The smallest effect that would matter clinically, or a value from earlier studies, usually shrunk a little. A smaller effect needs many more events.

**What does the allocation ratio do?** Unequal groups need more events overall: 2:1 needs 12.5 % more events than 1:1 for the same power.

**Is the one-sample test the same as comparing to a historical control?** It compares your observed events with those expected from a known standard survival curve, which is only fair if the standard curve is accurate and your patients are like it.
