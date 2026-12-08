---
name: Competing risks
num: 4067
shelf: science
code: T1767
section: biostatistics
title: "Competing risks: cumulative incidence, Gray's test and cause-specific Cox online (free)"
summary: "When one event stops another from happening, estimate the real cumulative incidence of each event (Aalen-Johansen) with intervals, compare groups with Gray's test, fit cause-specific Cox models and see how much 1 minus Kaplan-Meier overstates it."
seoTitle: "Competing risks online: free cumulative incidence"
seoDescription: "Cumulative incidence with competing events in your browser: Aalen-Johansen, Gray's test, cause-specific Cox and stacked plots. Private."
status: live
ads: false
order: 4067
icon: curve
works: offline
updated: 2026-12-08
related: [survival-analysis, broken-axis-plot, regression-workbench, sample-size, fine-gray-regression, survival-sample-size]
sources:
  - "Aalen and Johansen (1978), Scandinavian Journal of Statistics 5:141; variance as in Marubini and Valsecchi (1995), Analysing Survival Data from Clinical Trials and Observational Studies, and the cmprsk recursion; Gray (1988), Annals of Statistics 16:1141 for the K-sample test; Cox (1972) and Efron (1977) for cause-specific hazards; Kalbfleisch and Prentice (2002) for the naive estimate. Checked against R cmprsk cuminc (estimates and variances to 1e-9; Gray's chi-square within 2 %) and R survival coxph and survfit. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick columns" }
  - { icon: check, label: "Read curves" }
  - { icon: chart, label: "Compare" }
---

## What it does

In many studies a person can have one of several events, and one event prevents the others: a patient may relapse or die without relapse, a machine may fail from wear or from damage. These are competing risks. The honest question "what is the chance of relapse by 24 months?" is answered by the cumulative incidence, which counts only those who actually relapsed first. Using 1 minus Kaplan-Meier instead pretends the people who died could still relapse later, and overstates the chance. This is the everyday job people open Stata `stcompet` and `stcrreg` or R `cmprsk` for.

You paste time, status (0 = censored, 1, 2, 3 ... = the type of event) and, if you like, a group and numeric covariates. You get the cumulative incidence of each event type with intervals (Aalen-Johansen), a table at times you choose, Gray's test comparing groups, cause-specific Cox hazard ratios, the naive estimate beside the true one, and plots: curves by group, a stacked plot by event type and a naive-against-true plot. Everything runs in your browser. For ordinary survival see [[survival-analysis]], and for long axes in your own figures [[broken-axis-plot]].

## How to use it

1. Paste your data or open a CSV or Excel file. The example has 240 patients: months to the first event, status (0 censored, 1 relapse, 2 death without relapse), treatment group and age.
2. Choose the time, status and group columns, the cause of interest and, optionally, names for the event types and covariates for the Cox models.
3. Type the times you want reported (for example 12, 24, 36).
4. Read the cumulative incidence table, Gray's test, the hazard ratios and the comparison with 1 minus Kaplan-Meier, then look at the plots.

## What each setting does

- **Cause of interest**: which event the curves, Gray's headline and the naive comparison show.
- **Interval type**: log-log keeps the interval between 0 and 1; plain is estimate plus or minus z standard errors.
- **Report at these times**: the cumulative incidence is read off the curve at each, or flagged as beyond follow-up.
- **Covariates**: numeric columns added to the cause-specific Cox models, next to the group.

## The method

The cumulative incidence of event type k is F_k(t) = sum over event times t_j up to t of S(t_j-) d_kj / n_j, where S is the Kaplan-Meier survival for any event, n_j the number at risk and d_kj the events of type k. The variance is the delta-method recursion of Aalen used by cmprsk. Gray's test compares the cumulative incidence of one event across groups with a weighted logrank-type score in which people who had a competing event stay in the risk set; its variance is derived by the delta method on the hazard increments. Cause-specific Cox models treat the other event types as censored.

## Worked example

In the example data 55 of 122 patients on the new treatment and 81 of 118 on the standard one relapsed first. By 24 months the cumulative incidence of relapse is 44.3 % on the new treatment and 72.5 % on the standard treatment (95 % CI 62.6 % to 80.2 %); the naive 1 minus Kaplan-Meier for the standard group says 85.4 %, an overstatement of 18 percent. Gray's test for relapse gives chi-square 15.2 (p < 0.001; R gives 15.03). The cause-specific hazard ratio for relapse on standard against new is 1.93 (95 % CI 1.37 to 2.73), but for death without relapse it is 0.66 (0.39 to 1.13, p = 0.13). The estimates and variances equal R `cuminc` to 1e-9.

![Cumulative incidence of relapse by treatment group with confidence bands](/guides/competing-risks/example.png)

## Limits

R and Stata also fit the Fine-Gray subdistribution hazard model (a regression for the cumulative incidence itself), time-varying covariates, stratified Gray's tests and weights. This tool gives cause-specific Cox models, not Fine-Gray, and Gray's test with the usual weight (rho = 0); its chi-square agrees with R cmprsk within about 2 %, not to the last digit. Competing events must be coded as separate status values; recurrent events are out of scope.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**When do I need competing risks?** Whenever another event can stop the one you study from ever happening, such as death before relapse. If the other events are rare, 1 minus Kaplan-Meier is close, but not exact.

**Cumulative incidence or hazard ratio?** The cumulative incidence is the real chance of an event by a time. A cause-specific hazard ratio compares rates among people still event-free. Report both when you can.

**Do the curves add up?** Yes. At any time the cumulative incidences of all event types add up to the chance of any event, which is one minus the Kaplan-Meier survival for any event; the stacked plot shows this.

**What about tied times?** They are handled together at each time, as cmprsk does.
