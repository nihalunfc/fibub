---
name: Hazard ratio to absolute risk
num: 4524
shelf: science
code: T2224
section: biostatistics
title: "Hazard ratio to absolute risk and NNT calculator (survival at a time point)"
summary: "Turn a trial's hazard ratio and the control group's survival at a time into the treated group's survival, the absolute difference and the number needed to treat, with intervals. Also works back from two survival values to the hazard ratio."
status: live
ads: false
order: 4524
icon: percent
works: offline
updated: 2026-12-19
related: [nnt-calculator, survival-analysis, meta-analysis]
sources:
  - "Proportional hazards: S1(t) = S0(t)^HR (Cox 1972, J R Stat Soc B 34:187). Absolute risk and NNT from survival data: Altman and Andersen (1999), Calculating the number needed to treat for trials where the outcome is time to an event, BMJ 319:1492."
  - "Example numbers are made up for teaching."
flow:
  - { icon: table, label: "Control" }
  - { icon: percent, label: "Hazard ratio" }
  - { icon: calculator, label: "Absolute" }
---

## What it does

Trials of cancer treatments usually report a **hazard ratio (HR)**: the treated group's event rate as a fraction of the control group's. An HR of 0.75 means events happen at three quarters of the rate. That sounds like a 25 % benefit, but what it means for a person depends on how likely the event was to begin with. This tool turns the hazard ratio into absolute numbers at a time you choose: the share of people event-free in each group, the difference in percentage points, and the number needed to treat (NNT) for one more person to be event-free.

If the hazards are proportional, the treated group's survival at any time is the control group's survival raised to the power HR. So 80 % event-free at 5 years with an HR of 0.75 becomes 0.80^0.75 = 84.6 %. The second box goes the other way: from two survival percentages at the same time it gives the hazard ratio they imply.

For the NNT from simple event counts use the [[nnt-calculator]]; to draw the survival curves from your own data, [[survival-analysis]]; and to pool hazard ratios from several trials, [[meta-analysis]].

## How to use it

1. Read the control group's event-free (or overall) survival at a time from the paper's Kaplan-Meier curve or text, for example 80 % at 5 years.
2. Type the hazard ratio for the same outcome and, if you have it, its 95 % confidence interval.
3. Read the treated group's survival, the absolute difference and the NNT, each with an interval from the HR's interval.

## What each setting does

- **Control group event-free at the time**: the baseline. A higher-risk patient (lower survival) gains more points from the same hazard ratio.
- **The time**: only a label, so results say "at 5 years".
- **Hazard ratio and interval**: the interval is pushed through the same formula, so it shows how sure the absolute benefit is.

## Worked example

A made-up trial reports a hazard ratio of 0.75 (95 % CI 0.62 to 0.91) for recurrence or death, and the control group is 80 % event-free at 5 years. Treated survival is 0.80^0.75 = 84.6 %, a gain of 4.6 percentage points. The NNT is 1 / 0.046 = 21.8, so about 22 people are treated for 5 years for one more to be event-free. Using the interval ends, treated survival is between 81.6 % and 87.1 %. Of 100 people, 15 have an event either way, about 5 avoid it, and 80 stay event-free either way.

## When it does not hold

The formula needs **proportional hazards**: the treatment cuts the event rate by the same fraction all through follow-up. If the curves cross, or the benefit fades after treatment stops, read the survival values straight from each arm's curve instead. The drawn curves assume a constant hazard, only to make the picture; the numbers do not depend on that.

## FAQs

**Is a hazard ratio the same as a relative risk?** Not quite. At a fixed time the relative risk of the event (here 0.154 / 0.200 = 0.77) is close to the HR when events are rare, and drifts away when they are common.

**Why does the same HR help some people more?** The absolute gain is bigger when the baseline risk is higher. A person with 60 % expected survival gains about 8 points from an HR of 0.75; one with 95 % gains about 1 point.

**Can I use it for overall survival?** Yes: use the control group's overall survival and the HR for death.

For study and teaching, not medical advice. Check with a qualified professional.
