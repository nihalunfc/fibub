---
title: "Makassar flood prediction: the reported F1 scores are class averages"
summary: "A 2025 paper compares seven machine-learning models for urban flood prediction. From four printed percentages we recover the test-set size, show the F1 column is averaged over classes, and rebuild confusion matrices that fit every row."
tools: [confusion-matrix, diagnostic-test-calculator, sample-size, roc-curve, csv-profiler]
updated: 2026-11-30
sources:
  - "Rizal, H. M., Hariadi, M., Arif, Y. M. and Warni, E. (2025), Enhancing Flood Prediction in Urban Areas: A Machine Learning Approach for Makassar City, Engineering, Technology & Applied Science Research 15(2): 21678-21684, doi:10.48084/etasr.9402. Licence CC BY 4.0, taken from Crossref (licence start 2025-04-03) and matching the line printed on the article PDF, \"Licensed under a CC-BY 4.0 license\"; checked 2026-11-30. No Crossref update-to record, so the paper is neither retracted nor corrected."
  - "Values used here, all from the paper's own text and its Table II: 1,826 records and 6 columns; an 80/20 train-test split; SMOTE used for class imbalance; and the seven rows of accuracy, precision, recall and F1 (per cent) for LR, LDA, KNN, NB, SVM, AdaBoost and RF."
  - "Wilson, E. B. (1927), Journal of the American Statistical Association 22: 209-212 (the score interval for a proportion, which the Confusion matrix tool uses)."
  - "Macro and weighted averaging of precision, recall and F1 as defined in scikit-learn's classification report; the tool's values are pinned against scikit-learn 1.9 in fibub's tests."
paper:
  title: "Enhancing Flood Prediction in Urban Areas: A Machine Learning Approach for Makassar City"
  authors: "Rizal HM, Hariadi M, Arif YM, Warni E"
  journal: "Engineering, Technology & Applied Science Research"
  year: 2025
  doi: "10.48084/etasr.9402"
  url: "https://doi.org/10.48084/etasr.9402"
  licence: "CC BY 4.0"
  reviewed: true
---

Most machine-learning papers report their results as a small table: one row per model, four columns of percentages. That table looks like plain description, but it is not. Accuracy, precision, recall and F1 are all worked out from the same confusion matrix, so the four numbers in a row constrain each other, and a row of them carries more information than it seems to. A 2025 paper in *Engineering, Technology & Applied Science Research* compares seven models for predicting floods in Makassar, Indonesia, and prints exactly such a table. This article takes those 28 numbers and puts them back together with fibub's [[confusion-matrix]] tool: we recover how many test cases there were, show which kind of averaging the F1 column must use, and rebuild confusion matrices that fit every row. If you are reading a paper like this one, the same sort of check can be done with the [[diagnostic-test-calculator]] for two-class results and the [[sample-size]] calculator for whether the differences between models mean anything at all.

## The paper in brief

The authors assembled a daily record for Makassar city with **1,826 rows and 6 columns** (the paper names water level, water discharge, temperature and humidity among them), cleaned and transformed it, and used **SMOTE** (synthetic minority over-sampling) to deal with class imbalance. The data were then "divided into two parts, 80% for training and 20% for tesing" — the typo is in the paper. Seven algorithms were trained: logistic regression (LR), linear discriminant analysis (LDA), k-nearest neighbours (KNN), naive Bayes (NB), a support vector machine (SVM), AdaBoost and a random forest (RF).

The headline result is that the random forest wins, with 99.18 % accuracy, ahead of the SVM on 98.91 %, and that AdaBoost is far behind on 89.62 %. The paper's Table II gives accuracy, precision, recall and F1 for all seven. In the text, the task is described as "the classification of flood potential" and as sorting "different categories of flood risk", but the target variable is never named and its classes are never listed. The paper also does not say whether the precision, recall and F1 columns are for one class, a macro average over classes, or a support-weighted average — and that omission turns out to matter more than anything else in the table.

Two small slips are worth noting before we start, because they affect how carefully the rest should be read. The abstract says "seven machine learning algorithms", while the results section says "This study evaluated the performance of six algorithms"; seven are listed. And the results text points the reader to "Table I" for the performance figures, which are in Table II.

## Checked with the tools

Everything below is a **recomputation from the four printed columns**. We did not have the paper's data, its predictions or its confusion matrices (those are drawn as heat maps in its figures, with no numbers). What we do have is arithmetic that cannot be argued with.

### Step 1: how big was the test set?

Accuracy is a count divided by a count. If the test set holds *n* cases and the model gets *k* of them right, accuracy is exactly *k*/*n*, so only certain percentages are printable. Searching every *n* from 20 to 4,000, the smallest test-set size that reproduces **all seven** printed accuracies to their two decimal places is **366**, and the only other sizes that work are its multiples (732, 1,098, 1,464, 1,830, …) plus a couple of near misses at 1,465 and 1,831.

366 is exactly what the paper's own description gives: 20 % of 1,826 is 365.2, and the usual libraries round the test share up, so 366 rows are held back. That agreement is worth more than it looks. Had SMOTE been applied to the whole data set **before** the split — a common and serious mistake, because synthetic copies of training rows then leak into the test set — the test set would have been 20 % of a larger, rebalanced table, and its size would almost certainly not have been 366. So the printed accuracies are quiet evidence that the split was done on the raw 1,826 records.

With *n* = 366 fixed, every accuracy becomes a count of hits:

| Model | Accuracy printed | Hits out of 366 | Misses | 95 % Wilson limits |
|---|---|---|---|---|
| LR | 97.27 % | 356 | 10 | 95.04 to 98.51 % |
| LDA | 91.26 % | 334 | 32 | 87.92 to 93.74 % |
| KNN | 96.72 % | 354 | 12 | 94.36 to 98.11 % |
| NB | 94.81 % | 347 | 19 | 92.03 to 96.65 % |
| SVM | 98.91 % | 362 | 4 | 97.22 to 99.57 % |
| AdaBoost | 89.62 % | 328 | 38 | 86.07 to 92.34 % |
| RF | 99.18 % | 363 | 3 | 97.62 to 99.72 % |

The Wilson limits come straight from the tool. They change the story. **The random forest beats the support vector machine by one test case out of 366**, and its interval runs from 97.6 % to 99.7 %; logistic regression, k-nearest neighbours, the SVM and the random forest all sit inside one another's intervals. Only AdaBoost and LDA are clearly separated from the leaders. A table of four-figure percentages invites a ranking that the data cannot support.

<!-- fig:acc -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Accuracy for the seven models with 95 per cent Wilson limits. The bands for logistic regression, k-nearest neighbours, the support vector machine and the random forest all overlap." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Accuracy on 366 test cases, with 95 % Wilson limits</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Accuracy on 366 test cases, with 95 % Wilson limits</text><line x1="58" x2="546" y1="230.7" y2="230.7" style="stroke:var(--line)"/><text x="52" y="234.7" text-anchor="end" style="fill:var(--muted)">85</text><line x1="58" x2="546" y1="174.2" y2="174.2" style="stroke:var(--line)"/><text x="52" y="178.2" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="546" y1="117.8" y2="117.8" style="stroke:var(--line)"/><text x="52" y="121.8" text-anchor="end" style="fill:var(--muted)">95</text><line x1="58" x2="546" y1="61.3" y2="61.3" style="stroke:var(--line)"/><text x="52" y="65.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="86.7" x2="86.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="86.7" y="259" text-anchor="middle" style="fill:var(--muted)">LR</text><line x1="158.5" x2="158.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="158.5" y="259" text-anchor="middle" style="fill:var(--muted)">LDA</text><line x1="230.2" x2="230.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="230.2" y="259" text-anchor="middle" style="fill:var(--muted)">KNN</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">NB</text><line x1="373.8" x2="373.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="373.8" y="259" text-anchor="middle" style="fill:var(--muted)">SVM</text><line x1="445.5" x2="445.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="445.5" y="259" text-anchor="middle" style="fill:var(--muted)">Ada</text><line x1="517.3" x2="517.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="517.3" y="259" text-anchor="middle" style="fill:var(--muted)">RF</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Model (in the paper’s order)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Accuracy (%)</text><path d="M86.7 78.1L158.5 132L230.2 82.6L302 99.1L373.8 66.2L445.5 147.8L517.3 64.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><circle cx="86.7" cy="92.1" r="4" style="fill:var(--ink);opacity:1"/><circle cx="158.5" cy="160" r="4" style="fill:var(--ink);opacity:1"/><circle cx="230.2" cy="98.3" r="4" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="119.9" r="4" style="fill:var(--ink);opacity:1"/><circle cx="373.8" cy="73.6" r="4" style="fill:var(--ink);opacity:1"/><circle cx="445.5" cy="178.5" r="4" style="fill:var(--ink);opacity:1"/><circle cx="517.3" cy="70.6" r="4" style="fill:var(--ink);opacity:1"/><path d="M86.7 117.3L158.5 197.7L230.2 125L302 151.3L373.8 92.7L445.5 218.6L517.3 88.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:4 4"/><text x="74" y="40" style="fill:var(--muted)">Upper 95 % limit</text><circle cx="204.2" cy="36" r="4" style="fill:var(--ink)"/><text x="215.2" y="40" style="fill:var(--muted)">Accuracy</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:4 4"/><text x="298.8" y="40" style="fill:var(--muted)">Lower 95 % limit</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The same accuracies read as a count of hits out of 366 test cases, with the 95 % Wilson limits the Confusion matrix tool prints. Four of the seven models cannot be separated.</figcaption></figure>
<!-- /fig:acc -->

### Step 2: the F1 column is an average over classes

F1 is the harmonic mean of precision and recall: F1 = 2PR/(P+R). If a paper's precision, recall and F1 all come from the same pooled set of counts, then plugging the printed P and R into that formula must give back the printed F1. Here it never does:

| Model | Precision | Recall | F1 from P and R | F1 printed | Gap |
|---|---|---|---|---|---|
| LR | 85.40 | 91.60 | 88.39 | 86.80 | 1.59 |
| LDA | 78.40 | 85.40 | 81.75 | 78.50 | 3.25 |
| KNN | 81.10 | 82.80 | 81.94 | 81.60 | 0.34 |
| NB | 81.00 | 91.90 | 86.11 | 85.80 | 0.31 |
| SVM | 95.30 | 95.50 | 95.40 | 95.30 | 0.10 |
| AdaBoost | 55.20 | 75.00 | 63.59 | 58.60 | 4.99 |
| RF | 92.70 | 96.20 | 94.42 | 94.20 | 0.22 |

The printed F1 is **below** the harmonic mean in all seven rows, and never above it. That one-sidedness is the giveaway, and it is a theorem rather than a coincidence. The harmonic mean of two positive numbers is a **concave** function of them, so by Jensen's inequality the average of several classes' F1 scores can never exceed the F1 of the averaged precision and recall. In other words:

- if the F1 column were computed from the printed P and R, the gap would be zero;
- if the F1 column is a macro or weighted average of **per-class** F1 scores, the gap is zero or positive, and it grows the more unequal the classes' precision and recall are.

Every row shows the second pattern. So precision, recall and F1 in this table are averages over classes, taken one class at a time, and the paper's own formulas section — which gives the textbook two-class definitions and no averaging rule — does not describe what was reported. The size of the gap is itself a reading of each model: AdaBoost (4.99 points) and LDA (3.25) have the most lopsided per-class performance, which is what you expect when a model does well on the common class and badly on a rare one. The SVM's gap of 0.10 says its classes are treated almost equally well.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="For all seven models the printed F1 is below the F1 you get from the printed precision and recall, by 0.1 to 5.0 percentage points." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Printed F1 against F1 from the printed precision and recall</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Printed F1 against F1 from the printed precision and recall</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="203.6" y2="203.6" style="stroke:var(--line)"/><text x="52" y="207.6" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="165.2" y2="165.2" style="stroke:var(--line)"/><text x="52" y="169.2" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="126.8" y2="126.8" style="stroke:var(--line)"/><text x="52" y="130.8" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="86.7" x2="86.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="86.7" y="259" text-anchor="middle" style="fill:var(--muted)">LR</text><line x1="158.5" x2="158.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="158.5" y="259" text-anchor="middle" style="fill:var(--muted)">LDA</text><line x1="230.2" x2="230.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="230.2" y="259" text-anchor="middle" style="fill:var(--muted)">KNN</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">NB</text><line x1="373.8" x2="373.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="373.8" y="259" text-anchor="middle" style="fill:var(--muted)">SVM</text><line x1="445.5" x2="445.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="445.5" y="259" text-anchor="middle" style="fill:var(--muted)">Ada</text><line x1="517.3" x2="517.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="517.3" y="259" text-anchor="middle" style="fill:var(--muted)">RF</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Model (in the paper’s order)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">F1 (%)</text><circle cx="86.7" cy="94.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="158.5" cy="120.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="230.2" cy="119.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="103.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="373.8" cy="67.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="445.5" cy="189.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="517.3" cy="71.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="86.7" cy="100.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="158.5" cy="132.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="230.2" cy="120.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="104.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="373.8" cy="68" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="445.5" cy="209" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="517.3" cy="72.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">F1 from the printed P and R</text><circle cx="283.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="294.4" y="40" style="fill:var(--muted)">F1 as printed</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. For every one of the seven models the F1 printed in the paper sits below the F1 that its own printed precision and recall give. The harmonic mean is concave, so that is the signature of an F1 averaged over classes, not one worked out from the two averages.</figcaption></figure>
<!-- /fig:gap -->

### Step 3: it cannot be a two-class problem

The next question is how many classes there are, because the paper never says. For a two-class problem on 366 cases, the whole confusion matrix has only three free numbers once *n* is fixed, and accuracy, precision and recall are three equations. So each row either pins down a matrix or it does not exist.

We scanned **every** two-class matrix on 366 cases — all 357 × 11 of them for logistic regression, all 329 × 39 for AdaBoost, and so on — asking whether any of them gives the printed accuracy together with the printed precision and recall. Under a one-class (positive-class) reading, a macro average or a support-weighted average, and allowing a generous tolerance of 0.1 of a percentage point, **not one of the seven rows has a solution**. Widening the tolerance to 0.25 rescues three rows under one reading and two under another, never all seven.

There is a neater way to see the same thing. For a two-class problem, the share of the test set belonging to the positive class is fixed by the three printed numbers alone:

> prevalence = (1 − accuracy) ÷ [(1 − recall) + recall × (1 − precision) ÷ precision]

and that expression does not depend on *n* at all. All seven models were scored on **the same test set**, so all seven must give the same prevalence. They give 11.3 %, 22.9 %, 9.0 %, 17.5 %, 11.8 %, 12.1 % and 7.2 %. A spread from 7 % to 23 % cannot be rounding.

So the task has **three or more classes** — which fits the paper's phrase "different categories of flood risk" rather than a flood / no-flood switch — and the ranking that follows should be read as a multi-class ranking.

### Step 4: rebuilding a matrix for every row

If three classes are enough, we should be able to find, for each model, a 3 × 3 table of whole numbers adding to 366 whose accuracy, macro precision, macro recall and macro F1 all match the printed row. We did that by hill-climbing on the tool's own `metrics()` function: start from a random 3 × 3 table with the right number of hits, then move single test cases between cells while the four-number error falls. Every row has a solution, and the worst disagreement over all 28 numbers is **0.13 of a percentage point**:

| Model | Printed (acc / P / R / F1) | Tool gives for the rebuilt 3-class matrix | Cohen's κ | Balanced accuracy |
|---|---|---|---|---|
| LR | 97.27 / 85.40 / 91.60 / 86.80 | 97.27 / 85.41 / 91.71 / 86.93 | 0.884 | 91.71 % |
| LDA | 91.26 / 78.40 / 85.40 / 78.50 | 91.26 / 78.43 / 85.44 / 78.52 | 0.777 | 85.44 % |
| KNN | 96.72 / 81.10 / 82.80 / 81.60 | 96.72 / 81.06 / 82.86 / 81.57 | 0.905 | 82.86 % |
| NB | 94.81 / 81.00 / 91.90 / 85.80 | 94.81 / 81.01 / 91.90 / 85.74 | 0.810 | 91.90 % |
| SVM | 98.91 / 95.30 / 95.50 / 95.30 | 98.91 / 95.28 / 95.49 / 95.31 | 0.960 | 95.49 % |
| AdaBoost | 89.62 / 55.20 / 75.00 / 58.60 | 89.62 / 55.18 / 74.99 / 58.61 | 0.528 | 74.99 % |
| RF | 99.18 / 92.70 / 96.20 / 94.20 | 99.18 / 92.59 / 96.10 / 94.24 | 0.939 | 96.10 % |

These matrices are **not the paper's**; a four-number summary cannot determine eight unknowns, so many matrices fit each row. The point is what they agree on. Every fitting matrix we found has one dominant class holding most of the 366 cases and at least one class with only a handful, and the two right-hand columns are the useful part: Cohen's κ, which discounts the agreement you would get by guessing the common class, and balanced accuracy, the mean recall over classes. AdaBoost's κ of 0.53 beside an accuracy of 89.62 % is the clearest warning the table contains, and neither number appears in the paper.

## How we made the graphs

Both charts and every number in this article come from `scripts/blog-figures/makassar-flood-classifier-f1-class-average.mjs` in fibub's public code. It imports `metrics()` and `wilson()` from `src/lib/sci/confusion.ts`, the maths behind the [[confusion-matrix]] tool: `metrics()` turns a table of counts into per-class precision, recall and F1, macro, micro and weighted averages, accuracy with a Wilson interval, balanced accuracy, Cohen's κ with a standard error and the Matthews correlation; `wilson()` is the score interval on its own.

Where every input came from:

- **The 28 percentages** are the paper's Table II, transcribed as printed. Nothing else from the paper is used as a number.
- **1,826 records and the 80/20 split** are from the paper's text. The test-set size of 366 is **derived**, not taken from the paper, which never states it.
- **The search over test-set sizes** (20 to 4,000) and over all two-class matrices is exhaustive, done in the script.
- **The three-class matrices** were found by hill-climbing on `metrics()`, with a fixed seed so the result is reproducible; the seven matrices are written into the script so the figures and the tables agree.
- **Three classes** is **our inference** from the arithmetic plus the paper's phrase "different categories of flood risk". The paper does not state the number of classes, and four or more classes would fit the table too.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/confusion-matrix.mjs` on every change to fibub, and it pins the tool against scikit-learn 1.9 and statsmodels 0.14 rather than against our own arithmetic:

- the tool's three-class example matrix must give per-class precision 0.8235, 0.7872, 0.7813 and macro F1 0.80034, as `precision_recall_fscore_support` does, with accuracy 0.80 and Cohen's κ 0.69384 with standard error 0.053880;
- a four-class set of 300 predictions in which one class is never predicted must give precision 1 for that class under `zero_division=0`, macro precision 0.76921 and κ 0.65346;
- the Wilson interval for 0 hits out of 10 must be 0 to 0.277533, as statsmodels' `proportion_confint(method='wilson')` gives.

New with this article, in the same file:

- the hit counts this article recovers must be what the printed accuracies imply: 356, 334, 354, 347, 362, 328 and 363 out of 366, each reproducing its printed percentage to 0.005;
- the Wilson limits for 363 out of 366 must be 97.618 to 99.721 %, and for 328 out of 366 86.070 to 92.342 %;
- the three-class matrix listed above for AdaBoost must give accuracy 89.617 %, macro precision 55.184 %, macro recall 74.987 %, macro F1 58.614 % and κ 0.528442;
- macro F1 must never exceed the F1 of the macro precision and macro recall, checked on all seven rebuilt matrices (the Jensen inequality this article rests on).

## Check it yourself

On the [[confusion-matrix]] tool page:

1. Under *Start from*, choose **A matrix of counts (any number of classes)**.
2. In the matrix box, paste our rebuilt AdaBoost table, four lines, one row per actual class: `,low,medium,high` / `low,310,14,9` / `medium,1,12,13` / `high,0,1,6`.
3. The *Overall* card shows **accuracy 89.62 %** with a 95 % interval of about **86.1 to 92.3 %**, **balanced accuracy 74.99 %**, **Cohen's κ 0.528** and **MCC 0.552**.
4. The *Averages* block shows **macro precision 55.18 %, macro recall 74.99 %, macro F1 58.61 %** — the paper's printed row to two decimals — and, beside them, the weighted averages, which are quite different. That is the whole lesson of this article in one view.
5. Now switch *Start from* to **Four counts (two classes)** and type **TP 310, FN 23, FP 1, TN 32**. The *Two-class measures* card gives a completely different precision and recall for the same 366 cases. A table that does not say which averaging it used cannot be reproduced.
6. For a two-class result of your own, the [[diagnostic-test-calculator]] gives the same measures with likelihood ratios and a prevalence slider.

## What researchers can use it for

- **Recover the test-set size from a results table.** Paste the accuracies into a spreadsheet and find the smallest *n* for which every one is a whole number of hits. It takes a minute and it catches test sets that are smaller than a reader assumed, or that have been inflated by resampling before the split.
- **Check the F1 column before you cite it.** If F1 equals the harmonic mean of the printed precision and recall, the row is a pooled two-class result. If it is lower, the row is averaged over classes and the per-class scores are unequal. If it is *higher*, something is wrong, because that cannot happen.
- **Put an interval on every accuracy** with the [[confusion-matrix]] tool before ranking models. For 366 test cases, a gap of one percentage point is roughly four test cases.
- **Plan the test set instead of inheriting it.** The [[sample-size]] calculator shows how many cases you need before a one-point difference in accuracy means anything; for differences of this size the answer is thousands, not hundreds.
- **Report κ, balanced accuracy and the matrix itself.** On an imbalanced problem these separate models that accuracy cannot, and they cost nothing to publish. The [[roc-curve]] tool adds the threshold view, and the [[csv-profiler]] will show the class balance of your data set in one pass.

## The fine print

- We never saw the paper's data, predictions or confusion matrices. Everything here follows from 28 printed percentages plus the record count and the split.
- The three-class matrices are **examples that fit**, not reconstructions of the paper's own. Many matrices fit each row; we report only what they have in common.
- The number of classes is our inference. Three is the smallest that works; four or more also fit.
- The test-set size of 366 assumes the test share was rounded up, as the common libraries do. A size of 365 reproduces only one of the seven accuracies (and 364 the same one), while 732 or 1,098 would fit if the authors evaluated on a resampled set.
- The Wilson intervals treat the 366 test cases as independent. Daily weather and river records are autocorrelated, so the true intervals are wider still, which strengthens rather than weakens the warning about ranking.
- None of this says the paper's models are bad or its conclusion wrong. It says the printed table is less precise and less complete than it appears, and that a reader can find out exactly how much with arithmetic alone.
