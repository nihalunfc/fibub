---
title: "What a C-index of 0.7 means, and why Harrell's and Uno's C differ"
seoTitle: "What does a C-index of 0.7 mean? Harrell vs Uno explained"
summary: "How the concordance index scores a survival model by comparing pairs of people, what values like 0.5, 0.7 and 0.8 mean, and why heavy censoring nudges Harrell's C but not Uno's."
tools: [concordance-index, survival-analysis, censoring-simulator, roc-curve]
updated: 2026-12-19
sources:
  - "Harrell FE et al. (1982), Evaluating the yield of medical tests, JAMA 247: 2543-2546; Harrell FE, Lee KL and Mark DB (1996), Stat Med 15: 361-387."
  - "Uno H, Cai T, Pencina MJ, D'Agostino RB and Wei LJ (2011), On the C-statistics for evaluating overall adequacy of risk prediction procedures with censored survival data, Stat Med 30: 1105-1117."
  - "The tool's Harrell's C follows the lifelines package and its Uno's C follows scikit-survival's concordance_index_ipcw. The six people and the simulation in this article are made up."
---

The concordance index tool scores how well a risk score or survival model **ranks** people: does the person the model calls higher risk really have the event sooner? It gives Harrell's C and Uno's C, with bootstrap intervals and a comparison of two scores on the same people. This guide explains what the number means and when the two versions disagree. To fit the model in the first place use [[survival-analysis|survival analysis]], to see how censoring distorts simpler methods try the [[censoring-simulator]], and for yes-or-no outcomes without time use the [[roc-curve|ROC curve]].

## What it is

Take every pair of people where we can tell who had the event first. The pair is **concordant** if the model gave the earlier person the higher risk score, and **discordant** if it gave them the lower one. The C-index is

**C = (concordant + ½ × tied scores) ÷ comparable pairs**

- **0.5** means the model ranks no better than tossing a coin.
- **0.6 to 0.7** is modest, typical of models built from a few clinical facts.
- **0.7 to 0.8** is good for most survival models in medicine.
- **Above 0.8** is strong, and worth double-checking for a mistake such as testing on the data used to build the model.
- **Below 0.5** usually means the score runs the other way (higher means longer survival).

The catch is **censoring**. A pair is only comparable when the shorter time is an event. If person A was censored at 6 months and person B had the event at 8, we cannot say who would have had it first. **Harrell's C** simply uses the pairs it can compare. With heavy censoring, those pairs are mostly early events, so the answer describes the model's ranking early in follow-up.

**Uno's C** fixes this by weighting. It estimates how likely each person was to still be in the study at their event time, G(t), from the censoring pattern, and gives each comparable pair a weight of 1 ÷ G(t)². Late events, which survived a lot of censoring, count more, so the answer matches what you would get with no censoring up to a chosen time **τ (tau)**.

## How to use it

1. Paste rows of **time, event (1 or 0) and score**, or load a file.
2. Say whether **a higher score means higher risk** or longer survival.
3. Optionally set **tau** for Uno's C (it defaults to the last event time) and the number of **bootstrap resamples** for an interval.
4. Read Harrell's and Uno's C with their intervals and Somers' D (2C − 1). Open **How the pairs were counted** to see the concordant, discordant and tied pairs.
5. Add a second score column to compare two models on the same people.

## A worked example

Six made-up people, with time in months, event (1) or censored (0), and a risk score:

| Person | Time | Event | Score |
|---|---|---|---|
| A | 2 | 1 | 0.9 |
| B | 5 | 1 | 0.4 |
| C | 6 | 0 | 0.7 |
| D | 8 | 1 | 0.6 |
| E | 10 | 0 | 0.2 |
| F | 12 | 1 | 0.5 |

- A's event comes first, so A is compared with all five others; 0.9 beats every score: **5 concordant**.
- B (event at 5) is compared with C, D, E and F. B's 0.4 is lower than C, D and F (**3 discordant**) and higher than E (**1 concordant**).
- D (event at 8) beats E and F: **2 concordant**. C and E are censored, so they never start a pair; F has no one after it.

Harrell's C = 8 ÷ 11 = **0.727**. For Uno's C the censoring curve drops to 0.75 after C leaves at month 6, so D's two pairs get a weight of 1 ÷ 0.75² = 1.78 each: Uno's C = (5 + 1 + 3.56) ÷ (5 + 4 + 3.56) = **0.761**. D's pairs were both concordant, so giving them more weight raises the score.

## Checked with the tools

We simulated 400 people per study with a score that truly predicts risk, and added more and more censoring, repeating each level 20 times. Both C values come from the tool's own code (`src/lib/sci/cindex.ts`).

<!-- fig:cens -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Harrell's C rises from about 0.695 to about 0.713 as censoring goes from 0 to 80 per cent; Uno's C stays near 0.709." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Harrell's and Uno's C as censoring rises</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Harrell's and Uno's C as censoring rises</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0.68</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">0.69</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">0.70</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">0.71</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">0.72</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">0.73</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="166.4" x2="166.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="166.4" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="491.8" x2="491.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="491.8" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">People censored (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">C-index (mean of 20 studies)</text><path d="M58 191L170.8 176.9L242.9 169.6L292.2 159.1L358.9 155L412.1 142.1L462 129.2L494.5 117.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 138.9L170.8 136.5L242.9 137.3L292.2 130.8L358.9 133.6L412.1 130.8L462 136.5L494.5 134" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="58" cy="191" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="170.8" cy="176.9" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="242.9" cy="169.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="292.2" cy="159.1" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="358.9" cy="155" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="412.1" cy="142.1" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="462" cy="129.2" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="494.5" cy="117.5" r="2.2" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Harrell's C</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">Uno's C (tau 2.5)</text><circle cx="316.6" cy="36" r="4" style="fill:var(--ink)"/><text x="327.6" y="40" style="fill:var(--muted)">points</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Mean C over 20 simulated studies of 400 people at each censoring level, computed with the tool's own code. Simulated data with a known true model, not a real study.</figcaption></figure>
<!-- /fig:cens -->

Uno's C (τ = 2.5 time units) stays near the value it has with no censoring at all, while Harrell's C creeps up as censoring rises, because it ends up judging mostly the early part of follow-up. The drift here is small, a couple of hundredths, but that is the size of the difference papers often argue about.

## Where it is used

- **Cancer prognostic scores.** Papers on tools such as CTS5 or the Nottingham Prognostic Index report a C-index to show how well they separate patients.
- **Machine learning.** Survival models from random survival forests to deep learning are compared by C-index.
- **Credit and engineering.** Time to default or to failure is ranked the same way.

## Common mistakes

1. **Getting the direction wrong.** A C of 0.3 is a good model read backwards; set "higher score means" correctly.
2. **Reading C as accuracy.** C says nothing about whether predicted risks are the right size (calibration).
3. **Comparing Harrell's C across studies with very different follow-up.** Use Uno's C with the same tau.
4. **Testing on the training data.** C looks better than it will be on new people.

## Questions people ask

**Is the C-index the same as the AUC?** For a yes-or-no outcome with no censoring, Harrell's C equals the ROC AUC. With time and censoring, C is the survival version.

**What does Somers' D add?** It is 2C − 1, running from −1 to 1, with 0 for no ranking ability.

**How many events do I need?** The interval narrows with the number of events, not people; with under 50 events expect a wide one.
