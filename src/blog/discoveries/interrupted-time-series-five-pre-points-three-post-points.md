---
title: "Three measurements after a school closure: enough for a trend change, not a jump"
summary: "A PLOS ONE study prints four segmented-regression coefficients for learning loss. They rebuild exactly in fibub's tool, and the design alone shows why its slope change is five times harder to estimate than its level change."
tools: [interrupted-time-series, regression-workbench, time-series-analyser]
updated: 2026-12-08
sources:
  - "van Leeuwen, F. D., Lugtig, P. and Feskens, R. (2024), The performance of interrupted time series designs with a limited number of time points: Learning losses due to school closures during the COVID-19 pandemic, PLOS ONE 19(8): e0301301, doi:10.1371/journal.pone.0301301. Licence CC BY 4.0 (Crossref licence record, vor; the PLOS page states the Creative Commons Attribution License), checked 2026-12-08. Crossref carries no update-to, so no retraction or correction. Values used here: the four coefficients printed in the Results text for cohort A, Model 1a (intercept 233.45, pre-intervention slope 29.46, step change -5.22, slope change -7.34), the statement that there are eight measurement occasions per pupil, that cohort A has three of them after the first school closure and cohort B five, the statement that the slope change is about -25 % of the slope, and that the outcome is a mathematics score on an IRT-comparable scale. The paper's tables are published as images; everything used here is from its running text."
  - "Method background: Wagner, A. K., Soumerai, S. B., Zhang, F. and Ross-Degnan, D. (2002), J. Clin. Pharm. Ther. 27: 299-309 (segmented regression for interrupted time series); Newey, W. K. and West, K. D. (1987), Econometrica 55: 703-708 (the autocorrelation-robust standard errors the tool uses)."
paper:
  title: "The performance of interrupted time series designs with a limited number of time points: Learning losses due to school closures during the COVID-19 pandemic"
  authors: "van Leeuwen FD, Lugtig P, Feskens R"
  journal: "PLOS ONE"
  year: 2024
  doi: "10.1371/journal.pone.0301301"
  url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0301301"
  licence: "CC BY 4.0"
  reviewed: true
---

An interrupted time series is four numbers: a starting level, a trend, a jump at the moment of the change, and a change in trend afterwards. Papers print those four numbers and then talk about the effect in words, which hides the part that matters most — how much the design could ever have told them. A 2024 *PLOS ONE* paper on learning loss during school closures prints its four coefficients for one cohort, and that is enough to rebuild its whole model and to work out, exactly and without any data, how precisely each coefficient could have been estimated from eight measurement occasions. We did both with fibub's [[interrupted-time-series]] tool, using the same least-squares solver that powers [[regression-workbench]] for the design arithmetic; for the autocorrelation side of the same question, see [[time-series-analyser]].

## The paper in brief

The study follows Dutch pupils through repeated mathematics tests on a comparable scale, and asks what the 2020 school closures did to their progress. It is as much a methods paper as a findings paper: its title is about how interrupted time series designs behave when there are only a few time points. Each pupil has **eight measurement occasions**. In cohort A three of them fall after the first closure; in cohort B five do.

For cohort A, Model 1a, the Results text prints an intercept of **233.45**, a pre-closure slope of **29.46** score points per occasion, a step change of **-5.22**, and a slope change of **-7.34**. The paper's tables are published as images, so these four numbers in the running text are all we use — and they are enough, because four coefficients fully determine a segmented regression.

One printed check confirms the reading before we use it. The paper describes the slope change as "about -25 %" of the slope, and -7.34/29.46 = **-24.9 %**. Two of the four numbers therefore corroborate each other and the sentence that describes them.

## Checked with the tools

**Step 1: the model rebuilds exactly.** We reconstructed the eight-point series the four coefficients imply — occasions 1 to 8, the closure taking effect at occasion 6 — and fed it to the real tool with the change point at 6 and no autocorrelation lag. It returns

**intercept 233.450000, Time 29.460000, Level change -5.220000, Slope change -7.340000**, R² = 1.

That is a round trip, not a fit: the tool's parametrisation and the paper's are the same one, and the tool reproduces the published model to six decimals. It is worth doing before anything else, because it rules out the commonest reason two analyses disagree, which is a different coding of the post-intervention terms.

**Step 2: the effect at each occasion, which the paper does not tabulate.** The tool's effect table gives the gap between the fitted series and the counterfactual at any chosen time, with the counterfactual being the pre-closure trend carried forward.

| Occasion | Counterfactual score | Gap | Gap as a share of the counterfactual |
| --- | --- | --- | --- |
| 6 (first after the closure) | 410.21 | -5.22 | -1.27 % |
| 7 | 439.67 | -12.56 | -2.86 % |
| 8 | 469.13 | -19.90 | -4.24 % |

<!-- fig:model -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Two nearly parallel rising lines that separate from occasion 6 onward, the lower one being the fitted series with the school closure." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cohort A: the published segmented model and its counterfactual</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cohort A: the published segmented model and its counterfactual</text><rect x="371.7" y="50" width="188.2" height="222" style="fill:var(--accent-soft)"/><text x="465.8" y="64" text-anchor="middle" style="fill:var(--muted)">after the closure</text><line x1="58" x2="546" y1="224.5" y2="224.5" style="stroke:var(--line)"/><text x="52" y="228.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="176.4" y2="176.4" style="stroke:var(--line)"/><text x="52" y="180.4" text-anchor="end" style="fill:var(--muted)">350</text><line x1="58" x2="546" y1="128.3" y2="128.3" style="stroke:var(--line)"/><text x="52" y="132.3" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">450</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="267.1" x2="267.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="267.1" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">measurement occasion</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">mathematics score</text><path d="M58 260.1L127.7 231.8L197.4 203.5L267.1 175.2L336.9 146.8L406.6 123.5L476.3 102.3L546 81" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L127.7 231.8L197.4 203.5L267.1 175.2L336.9 146.8L406.6 118.5L476.3 90.2L546 61.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">fitted (with the closure)</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="280" y="40" style="fill:var(--muted)">counterfactual</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper’s own four coefficients for cohort A, drawn by the Interrupted time series tool: the pre-closure trend of 29.46 points per occasion continues as the counterfactual, while the fitted line drops 5.22 at the first post-closure occasion and then loses a further 7.34 per occasion. The gap reaches 19.90 points, 4.2 % of the counterfactual, by the eighth occasion.</figcaption></figure>
<!-- /fig:model -->

In the paper's own units the loss by the eighth occasion is 19.90 score points, which is **0.68 of one occasion's normal progress** (19.90/29.46). That is the number a reader wants and the one segmented-regression tables almost never give.

**A coding warning worth printing.** The tool codes "time since the intervention" as 0 at the first post-intervention point, so the level change is the drop at that first point and nothing else. Many published ITS models code it as 1 there instead, in which case the same data give a level change of -12.56 and the *same* slope change of -7.34. The two codings fit identically and differ only in what the word "level change" means. So before comparing two papers' step changes, check which coding each used; the slope change is the coding-free quantity, which is one reason the paper's own "-25 % of the slope" statement travels better than its -5.22 does.

**Step 3: what three post-intervention points cost, exactly.** The standard errors of a segmented regression are the residual scatter times a factor that depends only on how many points sit on each side of the change. That factor needs no data at all, so we took it straight from the least-squares solver the tool uses, for five pre-intervention points and a post-intervention side of 3 to 12 points.

<!-- fig:design -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The standard error of the slope change falls steeply from 0.77 at three post points to 0.33 at twelve, while the level change barely improves, from 1.39 to 1.18." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Standard error per unit of residual scatter, 5 pre-intervention points</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Standard error per unit of residual scatter, 5 pre-intervention points</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.8" y2="195.8" style="stroke:var(--line)"/><text x="52" y="199.8" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="63.3" y2="63.3" style="stroke:var(--line)"/><text x="52" y="67.3" text-anchor="end" style="fill:var(--muted)">1.5</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="112.2" x2="112.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="112.2" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="166.4" x2="166.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="166.4" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="274.9" x2="274.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="274.9" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="329.1" x2="329.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="329.1" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="437.6" x2="437.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="437.6" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="491.8" x2="491.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="491.8" y="279" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">number of points after the intervention</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">standard error ÷ residual SD</text><line x1="58" x2="58" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="62" y="92" text-anchor="start" style="fill:var(--muted)">cohort A</text><path d="M58 77.8L112.2 84.2L166.4 89.2L220.7 93.2L274.9 96.3L329.1 98.8L383.3 100.9L437.6 102.7L491.8 104.2L546 105.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 159.4L112.2 189.4L166.4 202.7L220.7 209.5L274.9 213.2L329.1 215.4L383.3 216.7L437.6 217.6L491.8 218.2L546 218.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">level change</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">slope change</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Exact design-only standard errors from the least-squares solver the tool uses, in units of the residual standard deviation, with the pre-intervention side fixed at five points. Going from three post-intervention points to eight more than halves the standard error of the slope change (0.7746 to 0.3519) but improves the level change by only 11 % (1.3904 to 1.2315). No data are needed for this: it is a property of the design.</figcaption></figure>
<!-- /fig:design -->

With cohort A's 5 and 3, the multipliers are **1.3904 for the level change and 0.7746 for the slope change**. Going to eight post-intervention points would take the slope-change multiplier to 0.3519, a factor of 2.2, while the level change would improve only from 1.3904 to 1.2315 — 11 %. In other words, extending a short interrupted time series buys you trend information and almost no extra precision on the jump. That is the honest version of the paper's own title, and it comes out of the design matrix rather than out of a simulation.

The figures also say what scatter the paper's result could tolerate. For the printed slope change of -7.34 to clear *t* = 2 on cohort A's design, the residual standard deviation has to be under 7.34/(2 x 0.7746) = **4.74 score points**, which is 16 % of one occasion's progress. For the step change of -5.22 the residual standard deviation would have to be under 1.88 points, 6 % of one occasion's progress. On a test with eight repeated measurements per pupil that second bar is a demanding one, and it is the quantitative reason a short series can see a change in trend long before it can see a jump.

**Step 4: the two cohorts are confounded in opposite directions.** In this coding the level-change and slope-change estimates are not independent, and the sign of their correlation depends on the split. Cohort A (5 before, 3 after) gives a correlation of **-0.186**; cohort B (3 before, 5 after) gives **+0.603**, with a level-change multiplier of 1.7127 instead of 1.3904. So the same paper's two cohorts trade the two coefficients off against each other in opposite directions, and a difference between their estimated step changes is partly a design artefact.

There is a clean rule behind the sign change, and the solver confirms it to machine precision: with this coding the two estimates are **exactly uncorrelated when there is one more pre-intervention point than post-intervention points** — 4 and 3, 5 and 4, 6 and 5, and so on. Cohort A, at 5 and 3, sits one step past that balance point.

## How we made the graphs

`scripts/blog-figures/interrupted-time-series-five-pre-points-three-post-points.mjs` imports `interruptedTimeSeries` from `src/lib/sci/interrupted-time-series.ts` (the whole fit behind the Interrupted time series tool: the segmented design, Newey-West covariance, the counterfactual and the effect table) and `lstsq` from `src/lib/sci/regression.ts` (the QR solver both that tool and Regression workbench use) for the design-only covariance in Figure 2.

Inputs: the four coefficients, the eight measurement occasions and the three post-closure occasions come from the paper's running text. The reconstruction of the series — occasions numbered 1 to 8, the closure effective at occasion 6, and therefore five occasions before it — is **our assumption**, forced by "eight occasions, three after"; the paper does not number its occasions. Figure 1 is the paper's own model drawn, not data: no pupil scores were published, so there is nothing observed to plot. Figure 2 contains no data at all, published or simulated: it is the square root of the diagonal of (X'X)-1 for each design.

## How we test the maths

`tests/sci-tools/interrupted-time-series.mjs` is new with this article and pins the tool to closed forms:

- **Round trip.** A noise-free series built from four chosen coefficients must return exactly those four coefficients, with R² = 1 and a counterfactual equal to the pre-intervention line. Checked to one part in 1010 on the paper's own values.
- **The effect table is the level change plus the slope change times elapsed time.** At the paper's coefficients the gaps at occasions 6, 7 and 8 must be -5.22, -12.56 and -19.90 exactly, and the counterfactual must be 233.45 + 29.46t.
- **A closed form for the design.** With five pre-intervention points and three after, the slope-change standard error is exactly √(3/5) times the residual scatter, and with four after it is exactly √(3/10). The check pins both to the surds, not to decimals.
- **The zero-correlation rule.** For every split with one more pre-intervention point than post-intervention points, the correlation between the level-change and slope-change estimates must be zero. The check asserts it is below 10-12 for five such designs.
- **The guards.** Fewer than eight points, or fewer than three on either side, must be refused with a message; the tool must warn when the pre-intervention side has fewer than eight points, which it does for this very design.

`node tests/sci.mjs` runs every per-tool file on every change.

## Check it yourself

1. Open the Interrupted time series tool and choose to paste **One series**.
2. Paste this single column, which is the paper's own model written out (so the numbers are its coefficients, not its pupils):

```
score
262.91
292.37
321.83
351.29
380.75
404.99
427.11
449.23
```

3. Leave **Time column** as the row number, set **First period after the change** to `6`, set **Seasonality** to `None` and **Autocorrelation lag** to `0`.
4. In **Effect at these times (optional)** type `6, 7, 8`.
5. Read **Coefficients**: Intercept 233.45, Time 29.46, Level change (after) -5.22, Slope change (time since) -7.34, with an R² of 1 because the series was built from the model.
6. Read **Effect of the change at chosen times**: gaps of -5.22, -12.56 and -19.90 against counterfactuals of 410.21, 439.67 and 469.13, which are -1.27 %, -2.86 % and -4.24 %.
7. The tool prints the note "Only 5 points before the intervention: the pre-trend is poorly known" — which is the paper's own subject, stated by the tool before you ask.

## What researchers can use it for

- **Rebuild a published ITS before quoting it.** Four coefficients fully determine the model, so [[interrupted-time-series]] can redraw any published segmented regression and give you the effect at any time, with the counterfactual, even when the paper prints only a table.
- **Price a design before collecting data.** The standard-error multipliers in Figure 2 need no data. Deciding between three and six follow-up waves is a two-minute calculation, and it will usually say that the extra waves buy trend precision, not step precision.
- **Check which coding a paper used.** A level change that equals another paper's level change plus its slope change is the same model written two ways. Running both codings in the tool settles it.
- **Separate design confounding from disagreement.** Two cohorts with different pre/post splits have differently correlated estimates. [[regression-workbench]] gives the full covariance if you want the number for your own split.
- **Teach the difference between a jump and a bend.** A noise-free series built from four coefficients, as above, is the clearest classroom demonstration there is, and it takes one paste.

## The fine print

This is a reconstruction from four numbers printed in the paper's text, not a reanalysis: we have no pupil data, and nothing here is a claim about any school system, pupil or policy, nor advice of any kind about education. The numbering of the eight measurement occasions and the placing of the change point at occasion 6 are **our assumption**, consistent with the paper's statement of eight occasions with three after the closure; a different numbering would change the intercept's meaning but not the step, the slope change, the gaps or any of the design arithmetic. Figure 1 is the paper's fitted model, not observations. The standard-error multipliers assume independent residuals of constant variance; the tool's Newey-West option exists precisely because that assumption is usually wrong, and with eight points it cannot be tested. For the paper's own conclusions about learning loss, read the paper.
