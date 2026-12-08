---
name: Stats auditor
num: 3574
shelf: science
code: T1474
section: statistics
title: "Stats auditor: check a paper's mean, SD, variance, CV, SE and confidence interval against each other"
summary: "Paste the summary row a paper prints — n, mean, min, max, SD, variance, median, CV, standard error, a confidence interval, a set of percentages — and see which numbers agree, which are impossible, and what the impossible one would have to be. Free, private and offline."
seoDescription: "Paste a paper's summary row — n, mean, SD, variance, CV, SE, a confidence interval — and see which numbers are impossible, and what they should be."
status: live
ads: false
order: 3550
icon: check
works: offline
updated: 2026-12-07
related: [descriptive-stats, sig-fig-checker, uncertainty-calculator, non-detects]
sources:
  - "Standard identities: CV = SD / mean, variance = SD², SE = SD / √n, CI = mean ± t·SE. Spread ceilings: Popoviciu's inequality, variance ≤ (max − min)² / 4, and the sharper Bhatia–Davis inequality, variance ≤ (mean − min)(max − mean). Student t quantiles from src/lib/sci/stats.ts. The worked example's numbers are a published composite-lead summary row; no data are uploaded. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste row" }
  - { icon: sigma, label: "Recompute" }
  - { icon: check, label: "See clashes" }
  - { icon: pencil, label: "Repair" }
---

## What it does

A paper prints one line of summary statistics and you have to decide whether to trust it. The numbers in that line are not independent: the CV is fixed by the SD and the mean, the variance is fixed by the SD, the standard error is fixed by the SD and n, the confidence interval is fixed by the mean, the SE and n, and the SD itself cannot be larger than the range allows. Paste the row here and the tool recomputes every one of those relationships, shows the arithmetic, and tells you which cells agree, which are merely a rounding residue apart, and which are impossible for any data set whatsoever.

It audits **arithmetic, not honesty**. A row that fails is nearly always a transcription slip, a column swapped between "variance" and "standard deviation", a value copied from an earlier draft, or an n that belongs to a different subgroup. So the useful output is not an accusation but the **single-cell repair**: the one number that, changed, makes the whole row consistent again. Once you have audited a row, work out your own summary with [[descriptive-stats]], check how many figures you should be printing with [[sig-fig-checker]], and combine measurement errors with [[uncertainty-calculator]].

## How to use it

1. Paste the row, one value per line or separated by commas. Write each value with its name: `n = 30`, `mean 4.40`, `SD 6.26`, `variance 2.5`, `CV 0.569`, `median 4.02`, `min 0.50`, `max 11.92`, `SE 1.72`, `95% CI 48.24 to 55.36`. Names are read loosely, so `average`, `x̄`, `std dev`, `σ`, `RSD` and `SEM` all work.
2. Other shapes work too: `Mean ± SD: 51.80 ± 8.43 (n = 24)`, abbreviations with full stops (`s.d.`, `C.I.`, `x̄`), and a table pasted out of a PDF — a row of column headings over a row of numbers, separated by tabs or by two or more spaces.
3. For a set of shares, paste them as `Clay 41.2%` lines or as `shares: 41.2, 33.5, 25.2`.
4. Read the verdict. Each check is **Passes** (agrees at full precision), **Passes within rounding** (agrees once each printed value is allowed one unit in its last place), **Fails** (cannot be reconciled at all) or **Not applicable** (a value it needs is missing).
5. Where a check fails, read the one-cell repair line and the arithmetic under it.
6. Check what the tool read, in the last card, before you believe anything: if it read your SD as a variance, the verdict is about the wrong thing.
7. Download the audit as an image, PDF or Word file for a review note or a letter to the editor.

## What each check means

- **Sample size.** n is a whole number of at least 1, and a non-zero spread cannot go with n = 1.
- **Mean inside the range** and **median inside the range.** An average of a set of numbers is never below the smallest or above the largest. This one catches a swapped pair of columns instantly.
- **Variance against SD.** variance = SD². If the two cells disagree, one is wrong; the tool prints both repairs (the variance that fits the SD, and the SD that fits the variance).
- **Coefficient of variation.** CV = SD ÷ mean. A table that prints the mean, the SD and the CV over-determines itself, so it is the easiest row to audit. If the printed CV instead matches **variance ÷ mean**, the "variance" and "standard deviation" labels have been swapped, and the tool says so and names the swap as the repair.
- **Popoviciu and Bhatia–Davis bounds.** A mean and a range cap the spread on their own. Popoviciu's inequality says variance ≤ (max − min)² / 4; the Bhatia–Davis inequality says variance ≤ (mean − min)(max − mean), which is sharper whenever the mean is off-centre in the range. The tool prints both ceilings and tests the printed SD against the tighter one. These are bounds on the population variance; a sample SD (the n − 1 divisor) may exceed them by a factor of √(n / (n − 1)), which only matters for tiny samples — so when a printed SD is over the ceiling the tool inverts that factor into a **ceiling on n**, and tells you the largest n for which the SD could possibly stand.
- **Standard error.** SE = SD ÷ √n. Turned round, (SD ÷ SE)² implies an n, which the tool prints next to the n you gave: a mismatch there usually means the SE belongs to a different subgroup.
- **Confidence interval.** First, a symmetric interval must be centred on the mean. Then its half-width ÷ SE gives the multiplier the interval implies; the tool prints that, the t the given n asks for, the normal multiplier for comparison, and the n whose t the interval actually matches.
- **Percentages summing to 100.** With the rounding budget: nine shares printed to one decimal can sum to anything from 99.55 to 100.45 without a single typo, so a gap of 0.2 is a residue and a gap of 3 is an error. This is the check that separates a typo from arithmetic.

## The rounding budget

Every check runs twice. Once on the printed values as they stand, and once over an interval of one unit in the last printed place of each input — a value printed as `2.5` stands for anything in 2.45 to 2.55 — propagated through the arithmetic. The tool then reports the **most generous corner**, not just the central value, so a difference in the fourth decimal of a CV is called "passes within rounding" instead of a failure. Only a clash that survives the most generous corner is reported as a failure, and only then is a repair offered. This matters more than any single identity: without it, almost every honestly printed table "fails".

## Worked example

A published composite-lead table prints: n = 30, minimum 0.50, maximum 11.92, mean 4.40, median 4.02, variance 2.5, SD 6.26, CV 0.569. Paste it and three checks fail.

**Variance against SD.** 6.26² = 39.19, not the printed 2.5. The rounding budget is 39.13 to 39.25 against 2.45 to 2.55: nowhere near. Repair: variance = 39.19 if the SD is right, or SD = 1.581 if the variance is right.

**Coefficient of variation.** 6.26 ÷ 4.40 = 1.423, not the printed 0.569. But 2.5 ÷ 4.40 = 0.5682, which does match the printed CV, and √6.26 = 2.502, which rounds to the 2.5 printed as the variance. So the repair is not a number at all: the "variance" and "standard deviation" labels are swapped. The real SD is 2.5 and the real variance is 6.26.

**Popoviciu and Bhatia–Davis bounds.** (4.40 − 0.50)(11.92 − 4.40) = 3.90 × 7.52 = 29.33, so the SD cannot exceed 5.416 — and Popoviciu's range-only ceiling, (11.92 − 0.50)² / 4 = 32.60, agrees. A variance of 39.19 is therefore impossible outright, not merely surprising. Inverting the sample factor, variance ≤ 29.33 × n / (n − 1) needs n ≤ 4, and the table says n = 30, so the printed SD cannot stand whatever divisor was used. With the labels put back the other way round, a variance of 6.26 sits comfortably under the ceiling and the row becomes consistent.

Three failures, one repair. That is the typical shape of an audit: several checks fall over together because they all touch the same mistyped cell.

## FAQs

**Does a failed check mean the paper is fraudulent?** No, and the tool is careful not to say so. Labels get swapped in typesetting, a column gets re-ordered, a value survives from an earlier draft. The honest reading of a clash is "one cell in this row is wrong" — and the repair tells you which cell is the cheapest to blame.

**Why does it say "passes within rounding" so often?** Because printed tables round. SD 8.43 and mean 51.80 give a CV of 0.16274, which a table prints as 0.163. Treating that as a failure would make the tool useless, so it is reported as agreement with the arithmetic shown.

**My CV is printed as a percentage.** Write the `%` and it is read as a percentage. Without a `%`, anything above 5 is taken as a percentage too, and the "What it read" card says which reading was used.

**What if the paper does not print n?** The checks that need n (standard error, the confidence-interval width, the ceiling on n) come back as not applicable; everything else still runs. The confidence interval will still be tested for being centred on the mean, and its implied multiplier printed, which often reveals n by itself.

**Is a sample SD or a population SD assumed?** The identities (CV, variance, SE) hold for either. Only the spread ceiling cares, and there the tool uses the population bound and reports the √(n / (n − 1)) slack separately, so a small-sample SD is never called impossible when it is not.

**Does anything leave my device?** No. The page does the arithmetic itself and works with the network off once it has loaded. Values below a detection limit need different handling altogether; see [[non-detects]].
