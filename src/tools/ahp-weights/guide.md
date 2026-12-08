---
name: AHP weights
num: 4400
shelf: science
code: T2040
section: applied-mathematics
title: "AHP weights: priority weights, consistency ratio and sensitivity from pairwise comparisons"
seoTitle: "AHP weights and consistency ratio calculator"
summary: "Enter pairwise comparisons on Saaty's 1 to 9 scale and get the principal eigenvector weights, lambda max, consistency index and ratio, two other weight recipes side by side, and a one-judgement sensitivity sweep."
status: live
ads: false
order: 4400
icon: sliders
works: offline
updated: 2026-12-08
related: [decision-matrix, optimisation-solver, matrix-console]
sources:
  - "Saaty, T. L. (1980), The Analytic Hierarchy Process, McGraw-Hill: pairwise comparison matrix, principal eigenvector, consistency index and the random index table. Table values cross-checked on 2026-12-08 against two independent published reproductions (Esri ArcGIS Pro consistency-ratio documentation, attributing Saaty 2000, n = 2 to 9; and the RI table in PMC article PMC10382676, n = 1 to 15); both agree with the values below. Check the original source if you cite them."
  - "Crawford, G. and Williams, C. (1985), A note on the analysis of subjective judgment matrices, J. Math. Psychol. 29: the row geometric mean (logarithmic least squares) weights."
  - "Later authors (Golden and Wang; Alonso and Lamata) published their own random index tables from their own simulations, which differ slightly from Saaty's; the exact citations are not reproduced here. Drawings and arithmetic are fibub's own."
flow:
  - { icon: sliders, label: "Judge" }
  - { icon: calculator, label: "Weigh" }
  - { icon: check, label: "Check CR" }
  - { icon: curve, label: "What if" }
---

## What it does

The Analytic Hierarchy Process (AHP) turns a set of pairwise judgements ("how much more important is A than B?", on a 1 to 9 scale) into one weight per item, with the weights adding to 1. This page takes the judgements as a grid you fill in or as a matrix you paste, and shows the result the way a paper should but usually does not: the largest eigenvalue, the consistency index and ratio against a named random-index table, the weights from three different recipes in one table, and how the answer moves if one judgement is changed.

Everything is worked out in your browser, nothing is sent anywhere, and it works offline once the page has loaded. It is a calculator and a teaching aid, not a decision for you: the weights are only as good as the judgements that went in. To score options against criteria you have already weighted, use [[decision-matrix]]; for the matrix algebra behind it, try [[matrix-console]] and [[optimisation-solver|the optimisation solver]].

## How to use it

1. Pick **Grid**, choose how many items (2 to 15) and type their names, separated by commas.
2. For each pair above the diagonal choose how much more important the **row** item is than the **column** item: 1 equal, 3 moderately, 5 strongly, 7 very strongly, 9 extremely (2, 4, 6, 8 sit between). Choose 1/3, 1/5 and so on when the column item wins. The boxes below the diagonal fill themselves in as reciprocals.
3. Or pick **Paste a matrix** and paste an n by n matrix from a spreadsheet or a paper. Separate entries with commas, tabs or spaces; fractions such as 1/3 are fine; a first line and a first column of names are optional.
4. Read the **Consistency** card first: if CR is over 0.10 the judgements contradict each other, and the weights should not be trusted until you revisit them.
5. Read the weights table, then pick two items under **What if one judgement changed?** to see how fragile the top place is.
6. For a whole decision (criteria and options), pick **Criteria and options** and give the criteria matrix and then one options matrix per criterion, separated by blank lines.

## What each setting does

- **Grid / Paste / Criteria and options**: three ways in. Switching between grid and paste carries your matrix across (the grid keeps the upper triangle and fills the rest with reciprocals).
- **Eigenvector** weights: Saaty's method. The weights are the principal eigenvector of the matrix, found by the power method (multiply, rescale, repeat until the vector moves by less than 1e-12). A positive matrix always has one, so it always converges.
- **Geometric mean** weights: the geometric mean of each row, rescaled to add to 1. It is the "logarithmic least squares" answer and agrees with the eigenvector exactly when the judgements are consistent.
- **Column average** weights: scale each column to add to 1, then average each row. It is the quick hand method taught in many courses and is only an approximation.
- **Largest difference between recipes**: the biggest gap, over all items, between any two recipes. If it is tiny the choice of recipe does not matter.
- **Ranks (E, G, C)**: the order each recipe gives. What matters in a decision is whether the **ranking** changes, so the page says so in words when it does.
- **What if one judgement changed?**: sweeps one cell from 1/9 to 9 (its reciprocal cell kept consistent), plots every weight and the CR, marks with red dashed lines the values where the top item changes, and states the smallest change to that judgement that flips first place (the "rank reversal threshold"), or says that nothing on the scale does.

## Messages you may see

- **Diagonal not 1**: every item compared with itself must be 1. The numbers use the matrix exactly as typed and a button sets the diagonal to 1.
- **Not reciprocal**: a(j,i) should be 1 / a(i,j). The page does not tidy this behind your back: it computes with what you typed, says which pair is furthest off, and a button rebuilds the lower triangle from the upper one if that is what you want.
- **Power method did not settle**: reported with the last change; it should not happen for a positive matrix.

## The random index table

CR = CI / RI, with CI = (lambda max - n) / (n - 1). The random index RI is the average CI of random reciprocal matrices of the same size. This page uses Saaty's classic table (n = 1 to 15). The values below were cross-checked on 2026-12-08 against two independent published reproductions (Esri's ArcGIS Pro consistency-ratio documentation, which attributes them to Saaty 2000 and covers n = 2 to 9, and the full n = 1 to 15 table in PMC article PMC10382676); both agree with every value here:

| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|----|----|----|----|----|----|
| RI | 0 | 0 | 0.58 | 0.90 | 1.12 | 1.24 | 1.32 | 1.41 | 1.45 | 1.49 | 1.51 | 1.48 | 1.56 | 1.57 | 1.59 |

Published tables differ slightly, because each comes from its own simulation (Saaty's original, and later tables by Golden and Wang, by Alonso and Lamata, and others), so a CR near the limit can land on either side depending on the table. Saaty's own row for n = 12 dips below n = 11, a quirk of his simulation that later tables smooth out. If you quote a CR, say which table you used. Check the original source before citing these values.

The 0.10 limit (CR no more than 0.10 counts as acceptable) is a convention from Saaty, not a theorem, and it is often relaxed for large n, where small judgement errors add up. Treat it as a prompt to look at your judgements again, not as a pass mark. A 2 x 2 matrix is always consistent, and RI is 0 for n = 1 and 2, so CR is shown as 0.

## Worked example

Four things to compare for a purchase: Cost, Comfort, Noise and Range. The judgements (row over column), typed in full as a matrix:

```
        Cost  Comfort  Noise  Range
Cost     1      2        4      3
Comfort  1/2    1        3      2
Noise    1/4    1/3      1      1/2
Range    1/3    1/2      2      1
```

The page gives lambda max = 4.0310 (after 12 power-method steps), CI = (4.0310 - 4) / 3 = 0.0103, RI = 0.90 for n = 4, so **CR = 0.0115**, well under 0.10. The weights to 4 decimals:

| Item | Eigenvector | Geometric mean | Column average |
|---|---|---|---|
| Cost | 0.4673 | 0.4668 | 0.4658 |
| Comfort | 0.2772 | 0.2776 | 0.2771 |
| Noise | 0.0954 | 0.0953 | 0.0960 |
| Range | 0.1601 | 0.1603 | 0.1611 |

The largest difference between recipes is 0.0015 (eigenvector against column average) and all three give the same order: Cost, Comfort, Range, Noise. Choose Cost against Comfort in the sensitivity box: the top item changes only when "Cost over Comfort" falls below 0.7088 (from 2, a change by a factor of 2.8), that is, when Comfort is judged about 1.4 times as important as Cost. The two numbers were checked against numpy and scipy.

A perfectly consistent matrix, built as w(i) / w(j) from w = 0.5, 0.3, 0.15, 0.05, gives lambda max = 4 exactly, CI = 0, CR = 0 and the same weights from all three recipes; that is the one exact test AHP has, and it is in this tool's checks.

For a whole decision, the example "Criteria and options: choosing a laptop" weighs three criteria (price 0.6483, battery 0.2297, speed 0.1220) and then three laptops under each criterion; the overall weight of a laptop is the sum over criteria of criterion weight times local weight, giving 0.2322, 0.5128 and 0.2550.

## FAQs

**What is a good consistency ratio?** By the usual convention, 0.10 or less. It is a convention, not a theorem, and it is often relaxed for large n. A CR of 0.30 means the judgements contradict each other a lot; the page's "Recipes disagree" example shows what that does to the ranking.

**Which recipe should I use?** Saaty's principal eigenvector is the textbook method. The geometric mean is simpler, has a clean least-squares meaning and is common in the literature. The column average is a hand-calculation shortcut. When the matrix is nearly consistent they agree to two or three decimals; when it is not, the page shows whether the ranking differs, which is the number that matters for a decision.

**Why is the answer different from my paper or spreadsheet?** Most often the recipe (column average against eigenvector), the random index table, or a reciprocal that was typed to fewer decimals than 1/3. This page uses your matrix exactly as typed and tells you when it is not reciprocal.

**Why are only 15 items allowed?** Saaty's table stops at 15, and the number of judgements grows with n squared (105 for 15 items). Large problems are better split into a hierarchy.

**Does this decide for me?** No. It shows what your judgements imply, how consistent they are and how much one of them matters. Rank reversal when options are added, and the meaning of the 1 to 9 scale, are real debates in the AHP literature.

**Is my data stored?** No. Nothing is stored or sent; the page works offline once loaded.
