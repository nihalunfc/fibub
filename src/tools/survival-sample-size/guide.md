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
  - "Schoenfeld (1983), Sample-size formula for the proportional-hazards regression model, Biometrics 39:499-503; Freedman (1982), Tables of the number of patients required in clinical trials using the logrank test, Statistics in Medicine 1:121-129; Finkelstein, Muzikansky and Schoenfeld (2003), Comparing survival of a sample to that of a standard population, Journal of the National Cancer Institute 95:1434-1439; Wu (2015) for the one-sample log-rank sample size; Latouche, Porcher and Chevret (2004), Sample size formula for proportional hazards modelling of competing risks, Statistics in Medicine 23:3263. Checked against independent python (numpy, scipy) implementations, scipy numerical integration and a 1,500-run Monte Carlo log-rank simulation. Rubinstein, Gail and Santner (1981), Planning the duration of a comparative clinical trial with loss to follow-up and a period of continued observation, Journal of Chronic Diseases 34:469-479; Lakatos (1988), Sample sizes based on the log-rank statistic in complex clinical trials, Biometrics 44:229-241. The Lakatos model was checked against a continuous-time integration and a simulated log-rank trial; Rubinstein against closed-form event chances."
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
- **Rubinstein**: for exponential survival. It works from the chance each group has an event during recruitment and follow-up: the variance of the log hazard ratio is 1/(expected events in control) + 1/(expected events in the new group), and patients follow from that (Rubinstein, Gail and Santner 1981). It matches Schoenfeld within a percent or two when the hazard ratio is constant, and needs a single constant control hazard (a median, a rate or survival at one time).
- **Lakatos**: for hazard ratios that change. Two extra boxes appear. In "hazard ratio by time since randomisation" write one piece per line, for example `0, 1` and `6, 0.6` for no effect for 6 months and a hazard ratio of 0.6 afterwards (a delayed effect, as in many immunotherapy trials), or `0, 0.6` and `12, 0.9` for an effect that fades. In "recruitment speed" write relative rates, for example `0, 1` and `6, 3` for recruitment that triples after 6 months. Loss to follow-up, competing events and piecewise control hazards are all part of the model. The tool follows both groups in 1,500 small time steps (Lakatos 1988) and adds up the expected log-rank numerator and variance, so the answer is the sample size for the ordinary log-rank test under exactly that scenario. Non-inferiority works too: the margin replaces 1 in the null share of events.
- **The formulas side by side**: a table under the result shows the events and patients from all four formulas for the same study. With a constant hazard ratio they agree within a few percent. They part ways when the effect is large (Schoenfeld and Freedman), when survival is not exponential or loss to follow-up is heavy (Rubinstein), and when the hazard ratio changes or recruitment is uneven (only Lakatos sees this).
- **Non-inferiority**: the test is one-sided and the hazard ratio is compared with a margin above 1 (for example 1.3) instead of 1.
- **Loss to follow-up**: patients leave at a constant rate; more patients are needed because fewer reach an event.
- **Competing event**: another event removes patients before they can have the one you study, treated as an extra constant hazard in both groups.

## The method

Events: d = (z_a + z_b)^2 (1 + k)^2 / (k (ln HR)^2). Patients: each patient enters at a random time in the accrual period and is followed to the end of the study; the chance of an event in each arm is found by integrating hazard times survival over that follow-up, and patients = events / the average chance. Power for a given number of patients first turns patients into events, then power = Phi(sqrt(d k) / (1 + k) |ln HR| - z_a).

## Worked example

A trial expects a control median of 12 months and a hazard ratio of 0.7, with two-sided 5 % significance, 80 % power and equal groups. It needs 247 events (253 with Freedman's formula). With recruitment over 12 months and total study time 30 months, 74.5 % of control and 61.7 % of new-treatment patients have an event, so 364 patients (182 per group) are needed. If 1 % of patients are lost each month, 400 are needed. For 90 % power the trial needs 331 events. With only 300 patients the power drops to 72 %. For non-inferiority with a true hazard ratio of 1, a margin of 1.3, one-sided 2.5 % significance and 90 % power, 611 events and 820 patients are needed. A simulation of 1,500 trials with 363 patients gave a power of 79.6 %.

![Power against number of patients for the example trial](/guides/survival-sample-size/power-curve.png)

## Limits

The packages also offer group-sequential and adaptive designs, weighted log-rank tests and other tests for non-proportional hazards (the Lakatos option gives the sample size for the ordinary log-rank test when hazards are not proportional, not for a weighted test), cure models, stratified and cluster designs, Weibull and other survival distributions and enrolment that is not uniform. This tool assumes exponential or piecewise-exponential survival and constant loss to follow-up. Schoenfeld, Freedman and Rubinstein also assume a constant hazard ratio and even recruitment; Lakatos relaxes both. Lakatos uses the log-rank variance under the null (as in the original paper), and the time steps make it accurate to about 0.1 % against a continuous-time calculation. The competing-risk allowance is a rough guide that treats the hazard ratio as a subdistribution hazard ratio and the competing hazard as constant.

## Privacy

Everything is worked out in your browser. Nothing is uploaded or stored.

## FAQs

**Why are events, not patients, the target?** The log-rank test only uses the times of events, so power depends on how many happen. Patients matter because they are how you get events.

**Which hazard ratio should I assume?** The smallest effect that would matter clinically, or a value from earlier studies, usually shrunk a little. A smaller effect needs many more events.

**What does the allocation ratio do?** Unequal groups need more events overall: 2:1 needs 12.5 % more events than 1:1 for the same power.

**When should I use Lakatos instead of Schoenfeld?** Whenever you expect the curves to overlap early (a delayed effect) or to come together late, or when recruitment is far from even. In the worked example's study (median 12 months, 12 months of recruitment, 30 months in total) a hazard ratio of 0.6 from the start needs 121 events and 185 patients, but if the effect only starts after 6 months (hazard ratio 1 before, 0.6 after) the Lakatos model needs 371 events and 544 patients. The right answer depends on believing the delay, so show the sample size under your most cautious scenario.

**Is the one-sample test the same as comparing to a historical control?** It compares your observed events with those expected from a known standard survival curve, which is only fair if the standard curve is accurate and your patients are like it.
