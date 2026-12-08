---
title: "A published classification report recovers the 5,000-row air-quality dataset split it never describes"
summary: "A 2025 paper reports five machine-learning models on an air-quality dataset without saying how it split the data. The four support counts recover the whole class breakdown exactly, and fibub's train-test split tool reproduces them with every seed."
tools: [train-test-splitter, confusion-matrix, csv-profiler, small-model-trainer]
updated: 2026-12-07
sources:
  - "Oumoulylte M., El Allaoui A., Farhaoui Y. and Ait Boughrous A. (2025), Efficient Air Quality Prediction Models Based on Supervised Machine Learning Techniques, E3S Web of Conferences 632: 02012, doi:10.1051/e3sconf/202563202012. Licence CC BY 4.0, from the line printed on the proceedings PDF itself, 'This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0', checked 2026-12-07; no retraction or correction notice. Values used here: an open air-quality dataset of 5,000 records in four classes (Good, Moderate, Poor, Hazardous) with nine listed features, split 4,000 training and 1,000 test rows; Table 1 accuracies (logistic regression 85 %, k-nearest neighbours 78 %, support vector machine 76 %, random forest 96 %, gradient boosting 95 %); Tables 2 to 6, the per-class precision, recall, F1 and support for each of those five models, with supports 409, 111, 294 and 186; and the Discussion's statement that logistic regression predicted 401 of the 409 class-0 cases correctly."
  - "Split row counts follow scikit-learn's rules (train_test_split and StratifiedShuffleSplit, including the approximate-mode allocation used to share out fractional class quotas); checked against scikit-learn 1.9 in fibub's tests. Per-class precision, recall, F1, macro and weighted averages and Wilson score intervals follow scikit-learn's classification_report."
paper:
  title: "Efficient Air Quality Prediction Models Based on Supervised Machine Learning Techniques"
  authors: "Oumoulylte M, El Allaoui A, Farhaoui Y, Ait Boughrous A"
  journal: "E3S Web of Conferences"
  year: 2025
  doi: "10.1051/e3sconf/202563202012"
  url: "https://doi.org/10.1051/e3sconf/202563202012"
  licence: "CC BY 4.0"
  reviewed: true
---

A machine-learning paper that does not say how it split its data has not told you whether to believe its accuracy. Was the split stratified, so every class kept its share? Was it random, so the rare class could land almost entirely in the training set? Readers usually have to guess. But a classification report carries more information than its authors mean it to: the **support** column is a count of real rows, and counts are integers. A 2025 paper in *E3S Web of Conferences* trains five classifiers on a 5,000-record air-quality dataset, prints a per-class report for each, and never names its split rule. This article shows that the four support numbers recover the dataset's entire class breakdown, and that the [[train-test-splitter]] reproduces the paper's test set exactly, for every seed. Then it audits all five reports for arithmetic consistency with the [[confusion-matrix]], and checks the sort of table you would need to repeat the work with the [[csv-profiler]].

## The paper in brief

The authors take an openly available air-quality dataset of **5,000 records** labelled into four classes — Good, Moderate, Poor and Hazardous — with nine features: temperature, humidity, PM2.5, PM10, nitrogen dioxide, sulphur dioxide, carbon monoxide, distance to industrial areas and population density. They split it **80/20**, so 4,000 training rows and 1,000 test rows, and train five standard classifiers: logistic regression, k-nearest neighbours, a support vector machine, a random forest and gradient boosting.

Their headline table gives test accuracies of 85, 78, 76, 96 and 95 per cent in that order, so the two tree ensembles win. Five further tables give the usual per-class report for each model: precision, recall, F1 score and support, with the supports **409, 111, 294 and 186**, which add to 1,000.

What the paper does not say is how the 5,000 rows became 4,000 and 1,000, or what the class balance of the whole dataset was. Those are the two facts a reader needs most, because the smallest class holds about a tenth of the data and a careless split can make or break a reported number. As it turns out, the paper has told us both without meaning to.

## Checked with the tools

**Step 1: divide the supports by the test fraction.** The paper states a 1,000-row test set drawn from 5,000 records, so the scale factor is exactly five. Multiply each support by five:

| Class | Test support | × 5 | Share of the 5,000 |
|---|---|---|---|
| Good | 409 | 2,045 | 40.90 % |
| Moderate | 111 | 555 | 11.10 % |
| Poor | 294 | 1,470 | 29.40 % |
| Hazardous | 186 | 930 | 18.60 % |
| **Total** | **1,000** | **5,000** | **100 %** |

Every one of the four products is a **whole number**, and they sum to exactly 5,000. That is not a coincidence waiting to be explained away: a test set drawn at random would have no reason to contain precisely one fifth of each class, and the four counts would have to come out as integers by luck four times over. The split was stratified, and the paper's dataset contained 2,045 Good, 555 Moderate, 1,470 Poor and 930 Hazardous records.

**Step 2: hand the recovered dataset back to the splitter.** This is the part a tool can do rather than a reader. We built 5,000 labels with exactly those counts and gave them to the [[train-test-splitter]]'s own `stratifiedSplit`, which follows scikit-learn's `StratifiedShuffleSplit`, with *Method* **Stratified**, *Test (%)* **20** and five different seeds. The test part came back as **409, 111, 294, 186 every time**, with no seed dependence at all.

The reason it is seed-independent is worth stating, because it is the real finding. scikit-learn allocates a stratified split by giving each class its exact fractional quota and then handing out the leftover rows; here every class count is a multiple of five, so each quota, 1,636, 444, 1,176 and 744 training rows, is already a whole number. There are no leftovers to hand out, no tie to break and nothing for the random generator to do. **A stratified 80/20 split of this dataset has exactly one possible class breakdown, and it is the one the paper printed.**

**Step 3: how close does a random split get?** We then split the same 5,000 rows at random, 5,000 times with 5,000 different seeds, and recorded how far the worst class landed from the paper's support. **None of the 5,000 hit all four.** In the median seed the worst class was out by **15 rows**; at the 95th percentile, 30 rows; the best any seed managed was one row out in one class. The exact probability, from the multivariate hypergeometric distribution, is **5.6 × 10⁻⁵**, about one in 17,800 — which agrees with none in 5,000.

<!-- fig:splits -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 293" role="img" aria-label="Splitting the recovered 5,000 rows at random misses at least one of the paper's four support counts every time: the worst class is out by 15 rows in the median seed. A stratified split hits all four exactly, for every seed." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Worst class miss, over 5,000 random 80/20 splits</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Worst class miss, over 5,000 random 80/20 splits</text><line x1="58" x2="546" y1="247" y2="247" style="stroke:var(--line)"/><text x="52" y="251" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="181.6" y2="181.6" style="stroke:var(--line)"/><text x="52" y="185.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="116.2" y2="116.2" style="stroke:var(--line)"/><text x="52" y="120.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="50.9" y2="50.9" style="stroke:var(--line)"/><text x="52" y="54.9" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="247" y2="251" style="stroke:var(--muted)"/><text x="58" y="264" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="153.7" x2="153.7" y1="247" y2="251" style="stroke:var(--muted)"/><text x="153.7" y="264" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="249.4" x2="249.4" y1="247" y2="251" style="stroke:var(--muted)"/><text x="249.4" y="264" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="345.1" x2="345.1" y1="247" y2="251" style="stroke:var(--muted)"/><text x="345.1" y="264" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="440.7" x2="440.7" y1="247" y2="251" style="stroke:var(--muted)"/><text x="440.7" y="264" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="536.4" x2="536.4" y1="247" y2="251" style="stroke:var(--muted)"/><text x="536.4" y="264" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="247" y2="247" style="stroke:var(--muted)"/><text x="302" y="285" text-anchor="middle" style="fill:var(--ink)">Largest class miss in the test part (rows)</text><text transform="translate(14 148.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Random splits out of 5,000</text><path d="M58 247L67.6 243.1L77.1 235.9L86.7 223.5L96.3 205.8L105.8 184.9L115.4 156.8L125 128.7L134.5 105.1L144.1 105.1L153.7 81.6L163.3 66.6L172.8 75.7L182.4 67.2L192 64.6L201.5 83.6L211.1 72.4L220.7 86.2L230.2 103.2L239.8 79.6L249.4 128.7L258.9 130L268.5 152.2L278.1 161.4L287.6 174.4L297.2 175.1L306.8 182.9L316.4 190.8L325.9 207.8L335.5 205.2L345.1 206.5L354.6 217.6L364.2 223.5L373.8 227.4L383.3 230.7L392.9 239.2L402.5 237.8L412 241.1L421.6 241.8L431.2 241.8L440.7 241.1L450.3 241.8L459.9 245L469.5 245L479 246.3L488.6 247L498.2 245L507.7 246.3L517.3 245.7L526.9 246.3L536.4 247L546 246.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 247L58 64.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Random split</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="186.4" y="40" style="fill:var(--muted)">Stratified split (always 0)</text><text class="fibub-mark" x="546" y="285" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Splitting the recovered 5,000 rows at random, 5,000 times with 5,000 different seeds, and recording how far the worst class lands from the paper’s printed support. None of the 5,000 hits all four; the stratified splitter hits all four with every seed, because each recovered class count is a whole multiple of five.</figcaption></figure>
<!-- /fig:splits -->

**Step 4: recover the confusion matrix the paper did not print.** Recall is the number of correct predictions for a class divided by that class's support, so **recall × support is the diagonal of the confusion matrix**, and it must be an integer. For logistic regression, 0.98 × 409 = 400.8, so 401; 0.61 × 111 = 67.7, so 68; 0.90 × 294 = 264.6, so 265; 0.62 × 186 = 115.3, so 115. The paper's own Discussion says logistic regression "predicted 401 of the 409" class-0 cases correctly, which is exactly the first of those four numbers — a free confirmation that the method works. The four add to 849, giving 84.9 per cent accuracy against the printed 85.

Doing the same for all five models:

| Model | Recovered diagonal | Accuracy from the report | Printed |
|---|---|---|---|
| Logistic regression | 401, 68, 265, 115 | 84.9 % | 85 % |
| k-nearest neighbours | 397, 51, 229, 108 | 78.5 % | 78 % |
| Support vector machine | 397, 33, 215, 112 | 75.7 % | 76 % |
| Random forest | 409, 98, 285, 167 | 95.9 % | 96 % |
| Gradient boosting | 409, 95, 282, 167 | 95.3 % | 95 % |

**Step 5: is each report arithmetically possible?** Rounding to two places leaves each cell an interval, so the question is not whether one point estimate matches but whether **any** whole-number confusion matrix fits all the printed cells at once. Two constraints make that a real test. Each class's correct count must give a recall that rounds to the printed value, and each class's **predicted** count — found from correct count ÷ precision — must give a precision that rounds to its printed value. Then the four predicted counts must sum to exactly 1,000, because the column totals of a confusion matrix on 1,000 test rows cannot sum to anything else.

We searched every combination. All five reports have solutions: 301, 138, 238, 157 and 251 of them. The accuracy those solutions allow is 84.6 to 85.2 per cent for logistic regression, 78.1 to 78.6 for k-NN, 75.3 to 75.9 for the support vector machine, 95.6 to 96.1 for the random forest and 95.1 to 95.6 for gradient boosting, and **every printed accuracy falls inside its own range**. The k-NN case is the instructive one: the single-point estimate gave 78.5 per cent, which would normally round to 79, and a careless auditor would report that as an error. The interval shows that 78 is reachable, so there is nothing wrong with it. All twenty F1 cells are consistent too: the harmonic mean of precision and recall rises with both, so its interval runs from both lower bounds to both upper bounds, and the printed value lands in it every time.

<!-- fig:feasible -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 293" role="img" aria-label="For each model, the range of test accuracies consistent with every printed precision and recall cell and with predicted class counts summing to 1,000, against the accuracy the paper prints. All five printed values sit inside their range." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Accuracy the class report allows, against the one printed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Accuracy the class report allows, against the one printed</text><line x1="58" x2="546" y1="231.8" y2="231.8" style="stroke:var(--line)"/><text x="52" y="235.8" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="106.8" x2="106.8" y1="247" y2="251" style="stroke:var(--muted)"/><text x="106.8" y="264" text-anchor="middle" style="fill:var(--muted)">LogReg</text><line x1="204.4" x2="204.4" y1="247" y2="251" style="stroke:var(--muted)"/><text x="204.4" y="264" text-anchor="middle" style="fill:var(--muted)">k-NN</text><line x1="302" x2="302" y1="247" y2="251" style="stroke:var(--muted)"/><text x="302" y="264" text-anchor="middle" style="fill:var(--muted)">SVM</text><line x1="399.6" x2="399.6" y1="247" y2="251" style="stroke:var(--muted)"/><text x="399.6" y="264" text-anchor="middle" style="fill:var(--muted)">RF</text><line x1="497.2" x2="497.2" y1="247" y2="251" style="stroke:var(--muted)"/><text x="497.2" y="264" text-anchor="middle" style="fill:var(--muted)">GB</text><line x1="58" x2="546" y1="247" y2="247" style="stroke:var(--muted)"/><text x="302" y="285" text-anchor="middle" style="fill:var(--ink)">Model</text><text transform="translate(14 148.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Test accuracy (%)</text><circle cx="106.8" cy="95.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="115.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="124" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="62.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="64.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><line x1="106.8" x2="106.8" y1="96.7" y2="94.9" style="stroke:var(--c-blog)"/><line x1="204.4" x2="204.4" y1="116.4" y2="114.9" style="stroke:var(--c-blog)"/><line x1="302" x2="302" y1="124.9" y2="123" style="stroke:var(--c-blog)"/><line x1="399.6" x2="399.6" y1="63.3" y2="61.8" style="stroke:var(--c-blog)"/><line x1="497.2" x2="497.2" y1="64.9" y2="63.3" style="stroke:var(--c-blog)"/><circle cx="106.8" cy="95.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="116.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="122.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="62.1" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="65.2" r="5" style="fill:var(--c-tools);opacity:1"/><path d="M58 229.1L546 229.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Allowed by the report</text><circle cx="240.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="251.2" y="40" style="fill:var(--muted)">Printed in Table 1</text><line x1="390.8" x2="402.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="406.8" y="40" style="fill:var(--muted)">Always-Good baseline</text><text class="fibub-mark" x="546" y="285" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The accuracy each classification report allows, worked out by searching every whole-number confusion matrix whose precision and recall cells round to the printed values and whose predicted class counts sum to 1,000, against the accuracy printed in the paper’s Table 1. The dashed line is what a model that always answers "Good" would score.</figcaption></figure>
<!-- /fig:feasible -->

That is a passing audit of 45 printed numbers, and saying so is the point. **The five classification reports hold together, so the things they imply can be trusted** — and what they imply is more interesting than the accuracies.

**Step 6: accuracy is the wrong headline on this dataset.** A model that answers "Good" to everything scores **40.9 per cent** on this test set, because that is what the biggest class is worth. The paper's weakest model, at 76 per cent, is therefore not twice as good as doing nothing but about 1.9 times. More usefully, the macro F1, which gives each class equal weight, tells a different story from accuracy:

| Model | Accuracy | Macro F1 | Weighted F1 | Worst class F1 |
|---|---|---|---|---|
| Logistic regression | 85 % | 0.788 | 0.848 | 0.65 (Hazardous) |
| k-nearest neighbours | 78 % | 0.708 | 0.776 | 0.56 (Moderate) |
| Support vector machine | 76 % | 0.665 | 0.746 | 0.45 (Moderate) |
| Random forest | 96 % | 0.940 | 0.960 | 0.89 (Hazardous) |
| Gradient boosting | 95 % | 0.935 | 0.956 | 0.89 (Hazardous) |

Logistic regression's "85 per cent" is a macro F1 of 0.788, because it finds only 61 per cent of the Moderate class and 62 per cent of the Hazardous one. The support vector machine is the sharpest example: precision 0.94 on the Moderate class but recall 0.30, so when it says Moderate it is almost always right, and it says Moderate for only a third of the Moderate rows. On a four-class air-quality label where the dangerous categories are the small ones, the gap between 0.85 accuracy and 0.665 macro F1 is the whole engineering question.

<!-- fig:perclass -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 293" role="img" aria-label="The per-class F1 scores of the five models. Every model is near perfect on the 409-row Good class and worst on the 111-row Moderate class, where the support vector machine reaches only 0.45." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>F1 score by class: the 111-row class is the weak one</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">F1 score by class: the 111-row class is the weak one</text><line x1="58" x2="546" y1="220.7" y2="220.7" style="stroke:var(--line)"/><text x="52" y="224.7" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="168.2" y2="168.2" style="stroke:var(--line)"/><text x="52" y="172.2" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="115.7" y2="115.7" style="stroke:var(--line)"/><text x="52" y="119.7" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="63.1" y2="63.1" style="stroke:var(--line)"/><text x="52" y="67.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="247" y2="251" style="stroke:var(--muted)"/><text x="58" y="264" text-anchor="middle" style="fill:var(--muted)">Good (409)</text><line x1="220.7" x2="220.7" y1="247" y2="251" style="stroke:var(--muted)"/><text x="220.7" y="264" text-anchor="middle" style="fill:var(--muted)">Moderate (111)</text><line x1="383.3" x2="383.3" y1="247" y2="251" style="stroke:var(--muted)"/><text x="383.3" y="264" text-anchor="middle" style="fill:var(--muted)">Poor (294)</text><line x1="546" x2="546" y1="247" y2="251" style="stroke:var(--muted)"/><text x="546" y="264" text-anchor="middle" style="fill:var(--muted)">Hazardous (186)</text><line x1="58" x2="546" y1="247" y2="247" style="stroke:var(--muted)"/><text x="302" y="285" text-anchor="middle" style="fill:var(--ink)">Class (support in the test part)</text><text transform="translate(14 148.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">F1 score</text><path d="M58 68.4L220.7 152.4L383.3 99.9L546 155.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 78.9L220.7 178.7L383.3 126.2L546 176.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 81.5L220.7 207.6L383.3 136.7L546 178.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 63.1L220.7 89.4L383.3 71L546 92" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 63.1L220.7 92L383.3 73.6L546 92" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">LogReg</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">k-NN</text><line x1="182" x2="194" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="198" y="40" style="fill:var(--muted)">SVM</text><line x1="229.6" x2="241.6" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="245.6" y="40" style="fill:var(--muted)">RF</text><line x1="270" x2="282" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="286" y="40" style="fill:var(--muted)">GB</text><text class="fibub-mark" x="546" y="285" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. Per-class F1 as the paper reports it. Accuracy is dominated by the two big classes; the 111-row Moderate class is where the five models really differ.</figcaption></figure>
<!-- /fig:perclass -->

**Step 7: what the recovered matrix can and cannot tell you.** We fed the random forest's recovered diagonal into the [[confusion-matrix]]'s own `metrics` function to get the uncertainty that the report leaves out. The accuracy is 0.959 with a 95 per cent Wilson interval of **0.945 to 0.970**. For the Moderate class, recall is 98 of 111 = 0.883, with an interval of **0.810 to 0.930**: on 111 test rows, a recall quoted as 0.88 is really "somewhere between 0.81 and 0.93", and the gap between the random forest's 0.88 and gradient boosting's 0.86 sits well inside that. The two ensembles are not distinguishable on this test set, whatever the second decimal place says.

One honest limit: only the **recall** column and the row totals are fixed by the report. The precision column depends on where each class's false positives came from, which the report does not say, so the off-diagonal pattern — and anything that depends on it, such as Cohen's kappa — is not recoverable. If the paper had printed one 4 × 4 table of counts instead of five reports of ratios, every one of these numbers would be exact.

## How we made the graphs

All three charts and every number above come from `scripts/blog-figures/air-quality-classification-report-recovers-stratified-split.mjs` in fibub's public code. It imports `stratifiedSplit`, `randomSplit`, `balance`, `testCount` and `approximateMode` from `src/lib/sci/split.ts`, the maths behind the [[train-test-splitter]], and `metrics` from `src/lib/sci/confusion.ts`, the maths behind the [[confusion-matrix]].

The script multiplies the four supports by the stated scale factor, checks the products are whole and sum to 5,000, builds that many labels, and runs the real stratified splitter on them at five seeds. It then runs the real random splitter 5,000 times and records the largest class miss each time, and works out the exact hypergeometric probability with a log-gamma binomial coefficient so nothing overflows. The report audit is a complete search over whole-number confusion matrices, not a sample. For the Wilson intervals it has to supply a full 4 × 4 matrix, so it parks each class's missing rows in the next class along: that filling is **our assumption** and it is why we quote only accuracy, support, recall and the recall interval from it, all of which depend on the diagonal and the row totals alone.

The supports, accuracies, precisions, recalls, F1 scores, the 5,000 records, the four class names and the 80/20 split all come from the paper. The scale factor of five is its stated split. The labels we build are ours, and they carry no feature values at all, because nothing here needs them.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/train-test-splitter.mjs` on every change to fibub. It already pins the splitter against scikit-learn:

- The test count must be the ceiling of the fraction times the row count, as scikit-learn computes it: 9 of 41 rows at 20 per cent, 7 of 100 at 7 per cent.
- The fractional-quota allocation must match scikit-learn exactly: 40 rows in classes of 24, 7 and 9, allocated to 32 training rows, must come out 19, 6, 7.
- A stratified three-way split must keep each class's share to within one row, and a grouped 10-fold split of 347 subjects must keep every subject whole, with 34 to 35 subjects and 8,470 to 8,719 rows per fold.

New with this article, two checks pin the behaviour this audit rests on:

- A 5,000-row dataset with class counts 2,045, 555, 1,470 and 930, split 20 per cent stratified, must give test counts of exactly 409, 111, 294 and 186 **for four different seeds**, and the training counts must be exactly four fifths of each class.
- The reason must hold too: `approximateMode` must hand out the training quotas with **no remainder**, each one exactly 0.8 of its class count, which is what makes the answer seed-free.

`tests/sci-tools/confusion-matrix.mjs` separately pins the per-class report and the Wilson intervals against scikit-learn and `statsmodels`, including the awkward case of 0 successes out of 10, whose interval must be 0 to 0.2775.

## Check it yourself

You can see the difference between the two split rules on the [[train-test-splitter]] page in about a minute. In the *Your data* card, paste this 40-row table into *Paste a table (first row = column names), or open a file*. It has the paper's four classes in the shares 40, 10, 30 and 20 per cent:

```
class
Good
Good
Good
Good
Good
Good
Good
Good
Good
Good
Good
Good
Good
Good
Good
Good
Moderate
Moderate
Moderate
Moderate
Poor
Poor
Poor
Poor
Poor
Poor
Poor
Poor
Poor
Poor
Poor
Poor
Hazardous
Hazardous
Hazardous
Hazardous
Hazardous
Hazardous
Hazardous
Hazardous
```

1. In *How to split*, leave *Method* on **Stratified (keep class shares)**, set *Class column* to **class**, set *Test (%)* to **25** and leave *Seed* at **42**.
2. The result line reads **Train 30 · Test 10**, and *Class balance (class)* shows the test column as **Good 4, Hazardous 2, Moderate 1, Poor 3** — 40, 20, 10 and 30 per cent, the same shares as the whole table.
3. Change *Seed* to **1**, then **7**, then **2026**. The test counts do not move. Every class count here is a multiple of four, so a 25 per cent stratified split has only one answer, exactly as the paper's does at 20 per cent.
4. Now set *Method* to **Random**. With *Seed* **42** the test column becomes **Good 5, Hazardous 1, Moderate 0, Poor 4**: the Moderate class has vanished from the test set entirely.
5. Try *Seed* **1** (Good 2, Hazardous 0, Moderate 3, Poor 5) and *Seed* **7** (Good 3, Hazardous 3, Moderate 0, Poor 4). Three seeds, three different balances, two of them with an empty class.
6. Switch back to **Stratified** and set *Validation (%)* to **25**. The line becomes **Train 20 · Test 10 · Validation 10**, and the class shares hold in all three parts.

Step 4 is the whole argument in one screen: if the paper had split at random, its four supports would have been some ragged set like 5, 0, 4, 1 scaled up, and the neat multiples of five we recovered would not exist.

## What researchers can use it for

- **Recover the split from a published report.** Divide each support by the stated test fraction. Whole numbers that sum to the dataset size mean a stratified split; anything else means random, and tells you how much the reported numbers could have moved. Do it with the [[train-test-splitter]] to confirm the counts are reachable.
- **Audit a classification report before citing it.** Recall × support is the confusion-matrix diagonal; the diagonal gives accuracy; precision gives the column totals, which must sum to the test size. Give each cell its own rounding interval and ask whether *any* integer matrix fits, rather than whether one point estimate matches.
- **Quote macro F1 beside accuracy** whenever the classes are uneven, and quote the majority-class baseline too. The [[confusion-matrix]] prints all three from a table of counts.
- **Put an interval on a per-class recall.** On a hundred-row class the second decimal place is noise; the Wilson interval says so in one line, and it stops a 0.02 difference being read as a result.
- **Publish the matrix, not the ratios.** One 4 × 4 table of counts contains everything five reports of ratios do, plus the off-diagonal pattern they lose. Check the table itself first with the [[csv-profiler]], then train and compare in the browser with the [[small-model-trainer]].

## The fine print

- The recovered dataset is a **class breakdown**, not the data. We know how many rows of each class there were; we know nothing about their feature values, and nothing here is a reanalysis of the paper's models.
- The scale factor of five is the paper's own stated 80/20 split of 5,000 records. If the split had in fact been, say, 75/25, the supports would imply a different dataset, and they would not all have come out as whole multiples.
- The split rule could in principle have been a stratified k-fold rather than a stratified hold-out; both give the same class shares, and both are ruled in equally by this evidence.
- The accuracy intervals in step 5 assume the printed cells are rounded to two decimal places, which is how `classification_report` prints them.
- The dataset is named in the paper only as an open air-quality collection, and one of its tables lists two gases that its feature list does not. We have not tried to identify the file, and nothing above depends on which one it is.
- Air quality classes in a public dataset are not a health instrument. Nothing in this article is advice about air quality or health; for that, use your national agency's own published index and thresholds.
