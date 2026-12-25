---
title: "9.1 per cent of cells missing leaves anywhere from 9 to 91 per cent of rows complete"
summary: "A 2026 systematic review finds that only 20 of 88 diabetes studies said how much data were missing. We audit its own percentages, which recover four different denominators, and show with the Missing data tool why the one number it asks for is not enough."
tools: [missing-data, stats-auditor, csv-profiler, data-dictionary]
updated: 2026-12-08
sources:
  - "Liu, Y., Yang, M., Liao, Y. and Hu, Z. (2026), Global research trends, reporting and handling of missing data in observational studies of type 2 diabetes mellitus with mild cognitive impairment from 2020 to 2025: a systematic review, Frontiers in Endocrinology 17: 1649881, doi:10.3389/fendo.2026.1649881. Licence CC BY 4.0 from the Crossref record (one licence entry, creativecommons.org/licenses/by/4.0/, content-version vor, start 2026-05-11); no retraction and no update-to. The article PDF prints the shorter sentence naming the Creative Commons Attribution License (CC BY) without a version number. Checked 2026-12-08. Values used here: 88 included studies (78 English, 10 Chinese); the Table 5 and Table 6 counts and percentages for reporting and handling, with the bases the tables state (N = 88, N = 23, N = 15); the Results and Discussion sentences giving the sensitivity-analysis figure and the method-description figure; and the mean extent of missing data of 9.1 per cent with its range of 1.23 to 38.1 per cent across 20 studies. The article page was read twice, the second time with the opposite hypothesis in each question."
  - "The Bhatia-Davis inequality: the variance of a sample bounded by a minimum and a maximum is at most (mean - minimum) x (maximum - mean). Popoviciu's inequality is the weaker (maximum - minimum)^2 / 4. The Stats auditor prints both, under those names."
paper:
  title: "Global research trends, reporting and handling of missing data in observational studies of type 2 diabetes mellitus with mild cognitive impairment from 2020 to 2025: a systematic review"
  authors: "Liu Y, Yang M, Liao Y, Hu Z"
  journal: "Frontiers in Endocrinology"
  year: 2026
  doi: "10.3389/fendo.2026.1649881"
  url: "https://www.frontiersin.org/journals/endocrinology/articles/10.3389/fendo.2026.1649881/full"
  licence: "CC BY 4.0"
  reviewed: true
---

A systematic review of reporting quality is a paper made entirely of counts, which means a reader can check almost all of it. Every percentage divides out to a denominator; every subgroup has to add up to its parent; and a review that asks other people to report their numbers properly has to report its own. A 2026 review in *Frontiers in Endocrinology* asked how 88 observational studies handled missing data, and found that only 20 of them said how much was missing. This article audits the review's own arithmetic, and then uses the [[missing-data]] tool to show why the single number the review asks for — the share of values missing — does not answer the question a reader actually has. The [[stats-auditor]] does the rounding budgets, and the [[csv-profiler]] and [[data-dictionary]] are where this job starts and ends in practice.

## The paper in brief

The reviewers searched for observational studies of type 2 diabetes with mild cognitive impairment published from 2020 to 2025 and kept **88** (78 in English, 10 in Chinese). They recorded, for each one, whether missing data were acknowledged, whether the amount was given, whether reasons were given, what was done about it, and whether any sensitivity analysis was run.

The results are bleak and clearly put. **65 studies (73.9 %) did not mention missing data at all.** Of the 23 that did, 20 gave the amount and 3 were unclear. Twelve of the 23 gave reasons. Fifteen described a handling method, and of those **14 used complete-case analysis** and one used multiple imputation. One study ran a sensitivity analysis. Among the 20 studies that quantified it, the mean share of values missing was **9.1 %**, with a range of **1.23 % to 38.1 %**.

The review prints no per-variable missingness and no complete-case sample sizes, which is the gap this article ends on.

## Checked with the tools

### Step 1: the counts close, and that is what makes the rest evidence

Audit what passes before what fails. Every partition in the review adds up exactly:

- 23 studies acknowledged missing data + 65 did not mention it = **88** included.
- 20 gave the amount + 3 were unclear = **23** that acknowledged it.
- 14 complete-case + 1 multiple imputation = **15** that described a method.
- 20 + 65 + 3 = **88**, the three categories of the reporting table.

And of the twelve count-and-percentage pairs the review prints, **eleven recompute exactly** from the base the paper itself states: 20/88 = 22.7, 23/88 = 26.1, 65/88 = 73.9, 3/88 = 3.4, 20/23 = 87.0, 12/23 = 52.2, 15/23 = 65.2, 14/15 = 93.3, 1/15 = 6.7, 1/88 = 1.1 and 15/20 = 75.0. That is a well-made table, and it is what turns the remaining items into findings rather than nit-picking.

<!-- fig:denoms -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 334" role="img" aria-label="For each of the twelve count-and-percentage pairs, the denominator obtained by dividing the count by the percentage, against the base the paper states for it. Four different bases are in use: 88, 23, 20 and 15." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Each printed percentage recovers the base it was computed from</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Each printed percentage recovers the base it was computed from</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="238.7" y2="238.7" style="stroke:var(--line)"/><text x="52" y="242.7" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="220.9" y2="220.9" style="stroke:var(--line)"/><text x="52" y="224.9" text-anchor="end" style="fill:var(--muted)">23</text><line x1="58" x2="546" y1="76.6" y2="76.6" style="stroke:var(--line)"/><text x="52" y="80.6" text-anchor="end" style="fill:var(--muted)">88</text><line x1="78.3" x2="78.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="78.3" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="159.7" x2="159.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="159.7" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="200.3" x2="200.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="200.3" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="281.7" x2="281.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="281.7" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="322.3" x2="322.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="322.3" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="403.7" x2="403.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="403.7" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="444.3" x2="444.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="444.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="525.7" x2="525.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="525.7" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Count-and-percentage pair, in the order the paper gives them</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Denominator the percentage implies</text><line x1="58" x2="546" y1="76.6" y2="76.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="71.6" text-anchor="end" style="fill:var(--muted)">all 88 studies</text><line x1="58" x2="546" y1="220.9" y2="220.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="215.9" text-anchor="end" style="fill:var(--muted)">23 with missing data</text><line x1="58" x2="546" y1="238.7" y2="238.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="233.7" text-anchor="end" style="fill:var(--muted)">15 with a method</text><circle cx="78.3" cy="76.4" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="119" cy="76.4" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="159.7" cy="76.7" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="200.3" cy="76.1" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="241" cy="221" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="281.7" cy="221" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="322.3" cy="220.9" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="363" cy="238.7" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="403.7" cy="238.9" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="444.3" cy="221.5" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="485" cy="70.2" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="525.7" cy="227.6" r="4.2" style="fill:var(--ink);opacity:1"/><circle cx="78.3" cy="76.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="119" cy="76.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="159.7" cy="76.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="200.3" cy="76.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="241" cy="220.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="281.7" cy="220.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="322.3" cy="220.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="363" cy="238.7" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="403.7" cy="238.7" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="444.3" cy="220.9" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="485" cy="76.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="525.7" cy="227.6" r="2.4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--ink)"/><text x="74" y="40" style="fill:var(--muted)">Implied</text><circle cx="139.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="150.4" y="40" style="fill:var(--muted)">Stated base</text><text class="fibub-mark" x="546" y="328" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Twelve count-and-percentage pairs from the review, each divided out to recover its own denominator. Ten land exactly on a base the paper states (88, 23, 20 or 15); the two that do not are the sensitivity-analysis figure, given as 4.4 per cent of 23 in the Results and 1.1 per cent of 88 in the Discussion for the same single study.</figcaption></figure>
<!-- /fig:denoms -->

### Step 2: four denominators, unlabelled in the sentences that matter

The review is using **four different bases** — 88 included studies, 23 that acknowledged missing data, 20 that quantified it, and 15 that described a method — and the tables label them (`N = 88`, `N = 23`, `N = 15`) while several sentences in the Abstract, Results and Discussion do not. Two consequences follow, and both are the kind of thing a reader carries away wrongly.

**The same single study is reported at two rates four times apart.** One of the 88 studies ran a sensitivity analysis. The Results and Table 6 give that as **4.4 %**, of the 23 studies with missing data. The Discussion gives it as **1.1 %**, which is 1 of 88. Both are defensible on their own base and neither says which base it is using; the printed rates differ by a factor of 4.00 where the bases differ by a factor of 3.83.

**The same fifteen studies are reported at 65.2 % and at 75.0 %.** The Results say 15 studies described a handling method, 65.2 % — that is 15 of 23. The Discussion says "only 15 (75 %)" — that is 15 of 20. Same numerator, two bases, nine and a half percentage points apart.

**And one cell is simply rounded the wrong way.** 1 of 23 is 4.3478 %, which rounds to **4.3**, not the 4.4 printed in four separate places. We checked every whole-number base from 1 to 88: with a numerator of 1, **none** gives a percentage that rounds to 4.4, so this is not a different denominator being used quietly, it is a rounding slip. It changes nothing, and it is worth naming only because it is the single arithmetic error in an otherwise clean table.

### Step 3: what the mean, the minimum and the maximum allow

The extent of missingness is given as a mean of 9.1 % over 20 studies, ranging from 1.23 % to 38.1 %. No median and no standard deviation. Three things follow for free.

The 20 values must sum to **182.0**. The largest is 38.1, so the other nineteen share **143.90**, a mean of **7.57 %** — so the headline 9.1 % is being pulled up by its top value, and the typical study in that group sits nearer 7.5 %.

The spread is bounded. The **Bhatia–Davis inequality** caps the variance at (9.1 − 1.23) × (38.1 − 9.1) = 228.2, so the standard deviation is at most **15.11 percentage points**; Popoviciu's weaker bound gives 18.44. A distribution that could have an SD of 15 on a mean of 9 is one where the mean is close to meaningless, which is the argument for printing a median.

And the count above any threshold is bounded. With a total of 182.0 and a floor of 1.23 on every study, at most **8 of the 20** could have been at or above 20 % missing, at most 5 at or above 30 %, and at most 4 at the maximum (Figure 3). At most 17 could have been above 10 %. None of those numbers is in the paper, and the first one is the most useful sentence a reader could have: *no more than eight of these studies lost a fifth of their data.*

<!-- fig:bound -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 285" role="img" aria-label="The largest number of the twenty studies that could sit at or above each threshold, given only the printed mean of 9.1 per cent, minimum of 1.23 and the twenty studies. At the 20 per cent mark the ceiling is eight studies." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many of the 20 studies could have been badly affected</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many of the 20 studies could have been badly affected</text><line x1="58" x2="546" y1="239" y2="239" style="stroke:var(--line)"/><text x="52" y="243" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="197.6" y2="197.6" style="stroke:var(--line)"/><text x="52" y="201.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="156.2" y2="156.2" style="stroke:var(--line)"/><text x="52" y="160.2" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="114.8" y2="114.8" style="stroke:var(--line)"/><text x="52" y="118.8" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="73.4" y2="73.4" style="stroke:var(--line)"/><text x="52" y="77.4" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="239" y2="243" style="stroke:var(--muted)"/><text x="58" y="256" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="144.8" x2="144.8" y1="239" y2="243" style="stroke:var(--muted)"/><text x="144.8" y="256" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="231.7" x2="231.7" y1="239" y2="243" style="stroke:var(--muted)"/><text x="231.7" y="256" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="318.5" x2="318.5" y1="239" y2="243" style="stroke:var(--muted)"/><text x="318.5" y="256" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="405.3" x2="405.3" y1="239" y2="243" style="stroke:var(--muted)"/><text x="405.3" y="256" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="492.2" x2="492.2" y1="239" y2="243" style="stroke:var(--muted)"/><text x="492.2" y="256" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="239" y2="239" style="stroke:var(--muted)"/><text x="302" y="277" text-anchor="middle" style="fill:var(--ink)">Missing-data threshold (% of values)</text><text transform="translate(14 135.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Studies that could be at or above it</text><line x1="231.7" x2="231.7" y1="32" y2="239" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="235.7" y="44" text-anchor="start" style="fill:var(--muted)">20 %</text><path d="M58 63.1L92.7 94.1L144.8 125.2L196.9 145.9L231.7 156.2L318.5 176.9L405.3 187.3L492.2 197.6L546 197.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="277" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. What the printed mean of 9.1 per cent, minimum of 1.23 and count of 20 studies allow. At most 8 of the 20 studies could have lost a fifth or more of their values, and at most 5 could have lost 30 per cent or more.</figcaption></figure>
<!-- /fig:bound -->

### Step 4: 9.1 per cent of cells says nothing about how many rows survive

Here is the part that matters most, and the [[missing-data]] tool settles it in two runs.

The review's central ask is that studies report **how much** data are missing. But a complete-case analysis — which 14 of the 15 studies with a stated method used — drops a row if *any* of the variables it needs is blank. The number of rows it keeps therefore depends on the **pattern** of the gaps, not on their quantity, and the quantity does not constrain the pattern at all.

We built 1,000-row tables holding exactly 9.1 % blank cells, the review's own figure, and ran the tool's own `report()` on them. At ten variables:

- gaps packed into as few rows as possible: **909 of 1,000 rows complete, 90.9 %**, in 2 missingness patterns;
- one gap to a row, the column rotating: **90 of 1,000 rows complete, 9.0 %**, in 11 patterns.

Same 910 blank cells out of 10,000. Same 9.1 %. A complete-case analysis keeps 91 % of the data in one case and 9 % in the other — a span of **81.9 percentage points** (Figure 2).

<!-- fig:complete -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Rows kept by a complete-case analysis, counted by the Missing data tool, for tables of 1,000 rows in which exactly 9.1 per cent of the cells are blank. The upper line puts every gap into as few rows as possible; the lower line puts one gap in each row. The amount missing is identical along both." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same 9.1 per cent of cells, from 9 to 91 per cent of rows complete</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same 9.1 per cent of cells, from 9 to 91 per cent of rows complete</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Number of variables an analysis needs</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rows a complete-case analysis keeps (%)</text><line x1="448.4" x2="448.4" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="452.4" y="62" text-anchor="start" style="fill:var(--muted)">10 variables</text><path d="M58 69.3L106.8 69.3L155.6 69.3L204.4 69.3L253.2 69.3L350.8 69.3L448.4 69.3L497.2 69.3L546 69.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 88.6L106.8 107.9L155.6 127.2L204.4 146.5L253.2 165.8L350.8 204.3L448.4 242.9L497.2 262L546 262" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Gaps in few rows</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">One gap per row</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Complete-case retention counted by the Missing data tool's own report() on 1,000-row tables holding exactly 9.1 per cent blank cells. At ten variables it is 90.9 per cent of rows when the gaps are packed into few rows and 9.0 per cent when they are spread one to a row — a span of 81.9 points from one and the same published figure.</figcaption></figure>
<!-- /fig:complete -->

The lower line has a closed form: with one gap to a row, the share of rows kept is `1 − 0.091k` for k variables, so it reaches zero at eleven variables. The upper line does not move at all, because packing the gaps into whole rows spoils the same 9.1 % of rows however many columns there are. Every real data set lies between them, and nothing in "9.1 % of values were missing" says where.

So the recommendation the review's own evidence supports is stronger than the one it makes. **Report the complete-case n, not only the percentage of missing values** — one extra number, and it is the only one that tells a reader how much of the study they are actually looking at.

### Step 5: and the pattern decides whether the gaps look random

The same two tables also show why the pattern is what a missing-data method has to reason about. Running the tool's **Little's test** on them:

- the packed table: the tool answers *"No numbers are missing in the numeric columns, so there is nothing to test"* — correctly, because the 91 spoiled rows are blank the whole way across, and a row with no observed values carries no information about why it is empty;
- the spread table: χ² = 764.01 on 90 degrees of freedom, p ≈ 2 × 10⁻¹⁰⁷ over 11 patterns, 10 number columns and 1,000 rows — gaps emphatically not completely at random.

One published percentage, two tables that match it exactly, and one of them cannot be tested while the other fails the test at the hundredth decimal place. The review notes that almost none of its 88 studies examined whether their gaps were random; this is what that examination would have cost them.

### Paper says, tool gives

| Check | Paper | Tool |
|---|---|---|
| Partitions of the 88 studies | 23 + 65, 20 + 3, 14 + 1 | all close exactly |
| Count-and-percentage pairs | twelve printed | eleven recompute exactly from the stated base |
| Sensitivity analysis, one study | 4.4 % (Results), 1.1 % (Discussion) | 1/23 and 1/88; the printed rates differ 4.00-fold |
| 1 of 23 | 4.4 % | 4.3478 %, so 4.3; no base from 1 to 88 gives 4.4 |
| Studies describing a method | 65.2 % (Results), 75 % (Discussion) | 15/23 and 15/20 |
| Mean extent of missingness | 9.1 %, range 1.23 to 38.1 | the other 19 studies average 7.57 %; SD at most 15.11 |
| Studies at or above 20 % missing | not stated | at most 8 of the 20 |
| Rows kept by complete-case analysis at 9.1 % | not discussed | 9.0 % to 90.9 % at ten variables |
| Complete-case sample sizes | none printed | the number the percentage cannot replace |

## How we made the graphs

Everything comes from `scripts/blog-figures/missing-data-extent-does-not-fix-complete-case-retention.mjs` in fibub's public code.

- `report()`, `makeMissing()` and `littleMcar()` from `src/lib/sci/missing-data.ts` are the maths of the [[missing-data]] tool. Every retention figure in Step 4 is `report()` counting real tables, not a formula we wrote, and the Little's test results in Step 5 are `littleMcar()` on those same tables read as numbers.
- The tables in Steps 4 and 5 are **our constructions**, and deliberately extreme: 1,000 rows, k columns, and exactly `round(0.091 × 1000 × k)` blank cells placed either into as few rows as possible or one to a row with the column rotating. They are not anyone's data, and the script prints the cell counts so the 9.1 % can be checked at every k.
- The bounds in Step 3 are arithmetic on the three printed numbers: the sum is 20 × 9.1, the Bhatia–Davis and Popoviciu ceilings are the ones the [[stats-auditor]] reports, and the threshold ceiling is the largest k with `kt + (20 − k) × 1.23 ≤ 182`.

Inputs: the 88 studies, every count and percentage, the stated bases, and the mean and range of the extent of missingness are all **from the paper's own tables and text**. We did not see any supplementary file. The claim that no whole-number base gives 4.4 % with a numerator of 1 is a search over every base from 1 to 88, printed by the script.

## How we test the maths

`tests/sci-tools/missing-data.mjs` pins the tool and runs on every change with `node tests/sci.mjs --only missing-data`:

- `report()` counts what it says it counts: on a table with a known number of blanks the cell count, the per-column counts, the per-row counts and the complete-row count all agree with the construction, and the missingness patterns partition the rows exactly (the pattern counts sum to the number of rows).
- Closed forms, not printed decimals. With one gap to a row over k columns the share of complete rows is exactly `1 − 0.091k` while that is positive, and with the gaps packed into whole rows it is exactly `1 − 0.091` whatever k is. Both are checked at nine column counts from 2 to 12.
- `makeMissing()` treats the codes it is given and blank cells as missing and nothing else.
- New with this article: a 1,000-row table with exactly 9.1 % blank cells gives 909 complete rows packed and 90 complete rows spread, at ten columns — a span of 81.9 points on an identical amount of missing data; `littleMcar()` returns its "nothing to test" message on the packed table, where whole rows are blank, and a converged χ² of 764.01 on 90 degrees of freedom on the spread one. The review's own arithmetic is pinned too: the four partitions close, eleven of the twelve count-and-percentage pairs recompute from their stated base, 1/23 rounds to 4.3 and no base from 1 to 88 rounds to 4.4, and the Bhatia–Davis ceiling on the extent SD is 15.107.

## Check it yourself

On the [[missing-data]] page:

1. Paste a table into **Your table** with the column names in the first row. The figure script builds the two used here; any table with 9.1 % of its cells blank will do, and the point is that two such tables can differ completely.
2. The **Missingness report** line at the top reads, for the packed table, `910 of 10,000 cells missing (9.1 %). 909 of 1,000 rows are complete.` For the spread table the first sentence is identical, character for character, and the second reads `90 of 1,000 rows are complete.`
3. Open the **Pattern matrix**. The packed table has 2 patterns; the spread one has 11, which is the picture a reviewer should be asking for.
4. Under **Little's test: are the gaps random?** press **Run the test**. On the spread table it reports χ² = 764.01, df = 90, p < 0.0001 (10 number columns, 11 patterns, 1000 rows) and the line "The gaps do not look random". On the packed table it reports that there is nothing to test.
5. **Fill the gaps (imputation)** carries the tool's own warning that single-value filling makes the data look more complete than it is. Leave it alone for a paper; it is there for quick looks.

On the [[stats-auditor]] page, to get Step 3's ceiling, paste the three printed numbers **plus a trial standard deviation**, because the bounds check needs a spread to test and the review prints none:

```
n = 20
mean = 9.1
min = 1.23
max = 38.1
sd = 15.1
```

All three checks pass, and the bounds check shows its working: `Bhatia–Davis: variance ≤ (mean − min)(max − mean) = (9.1 − 1.23)(38.1 − 9.1) = 228.2, so SD ≤ 15.11`, beside the looser `Popoviciu: variance ≤ (max − min)² / 4 = (38.1 − 1.23)² / 4 = 339.8, so SD ≤ 18.44`. Change the last line to `sd = 15.2` and the verdict becomes "the printed variance 231 sits right on the ceiling 228.2; the printed figures still allow it", which is the tool telling you that at this precision 15.2 cannot be ruled out either. Anything much above that is impossible for these three numbers, whatever the twenty studies were.

## What researchers can use it for

- **Auditing a reporting review before citing its headline rate.** Divide every count by its percentage. The denominator that comes back tells you what the rate is a rate *of*, and reviews switch bases between their Results and their Discussion more often than they say.
- **Checking that subgroups add to their parent.** It is the cheapest quality signal in any counts table, and it is what makes a remaining mismatch evidence.
- **Bounding a distribution you were given three numbers for.** A mean, a minimum, a maximum and an n cap the standard deviation and cap how many values can sit above any threshold. Run them through the [[stats-auditor]].
- **Reporting your own missing data so that it means something.** Give the complete-case n alongside the percentage, the missingness per variable, and the pattern. Run your table through the [[missing-data]] tool and paste the report line.
- **Documenting the columns before any of this.** A [[data-dictionary]] with the missing codes written down is what stops `-99` being averaged in, and the [[csv-profiler]] finds those codes.

## The fine print

This is an article about **counting and reporting arithmetic**. It says nothing about type 2 diabetes, cognitive impairment, or any treatment or risk factor, and nothing here is medical advice of any kind. For the review itself, read it at its publisher (doi.org/10.3389/fendo.2026.1649881); for anything clinical, speak to a qualified clinician.

None of this contradicts the review's conclusions, which we think are well supported: its counts close, eleven of its twelve rates recompute, and the picture of poor missing-data reporting is not in doubt. What we add is that its own evidence argues for a stronger recommendation than it makes, and that two of its sentences will be misread by anyone who does not go to the tables for the denominator. The tables in Steps 4 and 5 are ours and are deliberately extreme, so the 9 to 91 per cent span is the full width of what is arithmetically possible rather than what a real diabetes cohort would show; a real one lies somewhere inside it, and only its own complete-case n says where. We did not see the review's supplementary material, and the per-study missingness values behind the 9.1 % mean are not printed, so Step 3's bounds are what the three printed summary numbers allow, not measurements.
