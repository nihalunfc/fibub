---
title: "Why the same hazard ratio can mean a big or a tiny benefit"
seoTitle: "Hazard ratio vs absolute risk: why HR 0.7 can mean little"
summary: "What a hazard ratio from a cancer trial does and does not tell you, how it turns into absolute risk and number needed to treat once you know the starting risk, and when that conversion breaks down."
tools: [hazard-ratio-to-absolute-risk, nnt-calculator, risk-icon-array, survival-analysis]
updated: 2026-12-19
sources:
  - "Cox DR (1972), Regression models and life-tables, J R Stat Soc B 34: 187-220 (proportional hazards: S1(t) = S0(t)^HR)."
  - "Altman DG and Andersen PK (1999), Calculating the number needed to treat for trials where the outcome is time to an event, BMJ 319: 1492-1495."
  - "Spruance SL et al. (2004), Hazard ratio in clinical trials, Antimicrob Agents Chemother 48: 2787-2792."
  - "The survival figures in this article are made up; the results come from the tool's own code."
---

> **For learning, not medical advice.** Trial results apply to groups like the people in the trial. Ask your care team what a treatment is expected to do for someone with your own starting risk.

The hazard ratio tool takes a hazard ratio from a trial, such as 0.70, and the share of people in the control group still free of the event at a given time, and works out the treated group's figure, the absolute difference, the relative risk reduction at that time and the number needed to treat. This guide explains why the same hazard ratio can mean very different things for different people. For a plain before-and-after risk use the [[nnt-calculator|NNT calculator]], to show the result as 100 people use the [[risk-icon-array]], and to get a hazard ratio from your own data use [[survival-analysis|survival analysis]].

## What it is

A **hazard** is the rate at which events happen among people who have not had one yet, for example recurrences per year. A **hazard ratio (HR)** compares that rate between two groups: HR 0.70 means the treated group has events at 70 % of the control group's rate at every moment. It is a **relative** measure, and on its own it does not say how many people benefit.

To get an absolute answer you need the **baseline**: how many people in the control group are event-free at some time, S₀(t). If the hazard ratio is the same over time (the **proportional hazards** assumption), the treated group's event-free share at that time is

**S₁(t) = S₀(t)^HR**

Then:

- **Absolute difference** = S₁ − S₀ (in percentage points).
- **Number needed to treat (NNT)** = 1 ÷ absolute difference: how many people need the treatment for one more to be event-free at that time.
- **Relative risk reduction at that time** = 1 − (1 − S₁) ÷ (1 − S₀). It is close to 1 − HR when events are rare, but smaller when they are common.

Because S₀ is raised to a power, a low-risk group gains little in absolute terms even from a strong treatment, and a high-risk group gains a lot from the same hazard ratio.

## How to use it

1. Type the **control group event-free** percentage at a time point, from the trial's Kaplan-Meier curve or your own baseline risk.
2. Type the **hazard ratio**, and its **95 % interval** if you have it.
3. Optionally type the **time** in words (such as "5 years") so the results read naturally.
4. Read the treated group's figure, the absolute difference, the NNT (or number needed to harm if HR is above 1), the 100-dot picture and the two curves.
5. To go the other way, type two survival percentages read off a published curve to see the **hazard ratio they imply**.

## A worked example

A made-up trial reports HR **0.70** for recurrence.

- **Lower-risk patients**: 90 % of the control group are recurrence-free at 5 years. Treated: 0.90^0.70 = **92.9 %**. Absolute difference **2.9 points**, NNT = 1 ÷ 0.029 = 34.6, rounded up to **35**. Recurrence falls from 10 % to 7.1 %, a relative reduction of 29 % at five years.
- **Higher-risk patients**: 60 % of the control group are recurrence-free. Treated: 0.60^0.70 = **69.9 %**. Difference **9.9 points**, NNT **11**. Recurrence falls from 40 % to 30.1 %, a relative reduction of 25 %.

Same hazard ratio, more than three times the absolute benefit. A stronger treatment, HR 0.50, in the lower-risk group gives 94.9 % against 90 %, a difference of 4.9 points and NNT 21: still smaller than the weaker treatment in the higher-risk group.

## Checked with the tools

The chart runs the tool's own `hrToAbsolute()` (`src/lib/sci/survtools.ts`) for every control event-free level from 1 % to 99 % and three hazard ratios.

<!-- fig:abs -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For HR 0.7 the gain is 9.9 points when 60 per cent of the control group are event-free but 2.9 points at 90 per cent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Absolute benefit of the same hazard ratio at different baselines</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Absolute benefit of the same hazard ratio at different baselines</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="102.4" y2="102.4" style="stroke:var(--line)"/><text x="52" y="106.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Control group event-free (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Extra event-free (percentage points)</text><line x1="350.8" x2="350.8" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="354.8" y="62" text-anchor="start" style="fill:var(--muted)">60 %</text><line x1="497.2" x2="497.2" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="501.2" y="62" text-anchor="start" style="fill:var(--muted)">90 %</text><path d="M62.9 184.7L72.6 144.9L82.4 122.1L92.2 106.4L101.9 94.9L111.7 86.2L121.4 79.5L131.2 74.5L141 70.7L150.7 68L160.5 66.3L170.2 65.3L180 65L189.8 65.2L199.5 66.1L209.3 67.4L219 69.1L228.8 71.2L238.6 73.7L248.3 76.6L258.1 79.7L267.8 83.1L277.6 86.8L287.4 90.7L297.1 94.9L306.9 99.3L316.6 103.9L326.4 108.6L336.2 113.6L345.9 118.7L355.7 124.1L365.4 129.5L375.2 135.1L385 140.9L394.7 146.8L404.5 152.8L414.2 158.9L424 165.2L433.8 171.6L443.5 178.1L453.3 184.7L463 191.4L472.8 198.2L482.6 205.1L492.3 212L502.1 219.1L511.8 226.3L521.6 233.5L531.4 240.9L541.1 248.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M62.9 229.7L72.6 210.2L82.4 197.5L92.2 188.1L101.9 180.7L111.7 174.7L121.4 169.9L131.2 166L141 162.8L150.7 160.2L160.5 158.2L170.2 156.6L180 155.5L189.8 154.8L199.5 154.4L209.3 154.4L219 154.6L228.8 155.1L238.6 155.8L248.3 156.8L258.1 157.9L267.8 159.3L277.6 160.9L287.4 162.6L297.1 164.5L306.9 166.6L316.6 168.8L326.4 171.2L336.2 173.7L345.9 176.3L355.7 179L365.4 181.9L375.2 184.9L385 188L394.7 191.2L404.5 194.5L414.2 197.9L424 201.4L433.8 205L443.5 208.7L453.3 212.5L463 216.3L472.8 220.2L482.6 224.2L492.3 228.3L502.1 232.5L511.8 236.7L521.6 241L531.4 245.3L541.1 249.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M62.9 244.6L72.6 236.5L82.4 230.8L92.2 226.3L101.9 222.7L111.7 219.7L121.4 217.2L131.2 215.1L141 213.3L150.7 211.8L160.5 210.6L170.2 209.6L180 208.8L189.8 208.2L199.5 207.7L209.3 207.5L219 207.3L228.8 207.3L238.6 207.5L248.3 207.7L258.1 208.1L267.8 208.6L277.6 209.2L287.4 209.8L297.1 210.6L306.9 211.5L316.6 212.4L326.4 213.4L336.2 214.5L345.9 215.6L355.7 216.9L365.4 218.2L375.2 219.5L385 221L394.7 222.5L404.5 224L414.2 225.6L424 227.3L433.8 229L443.5 230.7L453.3 232.5L463 234.4L472.8 236.3L482.6 238.3L492.3 240.3L502.1 242.3L511.8 244.4L521.6 246.5L531.4 248.7L541.1 250.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">HR 0.5</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="143.2" y="40" style="fill:var(--muted)">HR 0.7</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="212.4" y="40" style="fill:var(--muted)">HR 0.85</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Extra percentage points event-free with treatment, S0^HR − S0, for hazard ratios 0.5, 0.7 and 0.85 across control event-free levels from 1 % to 99 %, from the tool's own code. Assumes the hazard ratio is constant over time.</figcaption></figure>
<!-- /fig:abs -->

Each curve peaks in the middle: when almost everyone is event-free there is little to prevent, and when almost no one is, the treatment can only delay events, not stop many of them by that time.

## Where it is used

- **Shared decisions in cancer care.** Online tools such as Predict Breast turn trial hazard ratios into absolute benefits for a person's own baseline risk in the same way.
- **Reading trial reports.** Press releases quote "30 % lower risk"; the absolute numbers tell you how many people that is.
- **Health economics.** NNT feeds cost per event prevented.

## Common mistakes

1. **Reading HR 0.70 as "30 % of patients benefit".** It is a ratio of rates, not a share of people.
2. **Using the hazard ratio when the curves cross or come together.** Then the hazard ratio changes over time and the formula does not hold. Look at the curves.
3. **Mixing time points.** The control figure and the answer refer to the same time; the NNT at 10 years differs from that at 5.
4. **Using the trial's control group as your own baseline.** Your own risk may be higher or lower; that changes everything.

## Questions people ask

**Why is the NNT rounded up?** You cannot treat part of a person, so 34.6 becomes 35.

**What if the interval of the hazard ratio includes 1?** Then the data are consistent with no benefit, and the NNT interval runs to infinity; the tool says so.

**Is a hazard ratio the same as a relative risk?** Not quite. They are close when events are rare, and drift apart when many people have the event.
