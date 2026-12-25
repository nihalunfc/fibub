---
title: "ER-low, HER2-low and Luminal B: what breast cancer subtypes mean"
seoTitle: "HER2-low, ER-low and Luminal A or B: subtypes explained"
summary: "How the percentages for ER, PR, HER2 and Ki-67 on a breast pathology report sort a cancer into Luminal A-like, Luminal B-like, HER2-positive or triple negative, and why the cut-offs sit where they do."
tools: [breast-pathology-report, breast-cancer-staging, oncology-questions, nottingham-prognostic-index]
updated: 2026-12-19
sources:
  - "Allison KH et al. (2020), Estrogen and progesterone receptor testing in breast cancer: ASCO/CAP guideline update, J Clin Oncol 38: 1346-1366 (ER and PR positive at 1 % or more; ER low positive 1 to 10 %)."
  - "Wolff AC et al. (2018), HER2 testing in breast cancer: ASCO/CAP clinical practice guideline focused update, J Clin Oncol 36: 2105-2122 (IHC scores and ISH groups 1 to 5); Wolff AC et al. (2023) update on reporting HER2-low."
  - "Goldhirsch A et al. (2013), St Gallen International Expert Consensus, Ann Oncol 24: 2206-2223 (surrogate subtypes, PR 20 % for Luminal A-like). Nielsen TO et al. (2021), International Ki67 in Breast Cancer Working Group, J Natl Cancer Inst 113: 808-819."
  - "Elston CW and Ellis IO (1991), Histopathology 19: 403-410 (Nottingham grade). Allred DC et al. (1998), Mod Pathol 11: 155-168 (Allred score)."
  - "The report in the worked example is made up; the results come from the tool's own code."
---

> **For learning, not medical advice.** Labs word reports differently and your care team reads yours with the full picture. Use this to prepare questions, not to decide treatment.

The breast pathology report tool takes the numbers from a biopsy or surgery report (ER, PR, HER2, Ki-67, grade, size and nodes) and explains each one, then names the likely subtype. This guide explains the idea behind the subtypes and why a few percentage points can move a cancer from one group to another. Size and nodes feed into the [[breast-cancer-staging|stage]], grade and size into the [[nottingham-prognostic-index]], and the [[oncology-questions|question list]] turns your result into things to ask.

## What it is

Doctors sort breast cancers by **what fuels their growth**, because that decides which medicines can work.

- **Hormone receptors (ER and PR).** The lab stains the tumour and counts the share of cancer cells with oestrogen (ER) or progesterone (PR) receptors. 1 % or more is positive. ER between 1 and 10 % is called **ER-low positive**: these cancers often behave more like triple-negative ones and gain less from hormone therapy.
- **HER2.** A protein that drives growth when there are too many copies. The first test (IHC) scores staining 0, 1+, 2+ or 3+. 3+ is positive, 0 and 1+ negative, and 2+ is equivocal, so a second test (ISH) counts gene copies. ISH sorts the result into one of five groups by the HER2/CEP17 ratio and the mean copies per cell; group 1 is positive, group 5 negative, and groups 2 to 4 are read with the IHC score. **HER2-low** (IHC 1+, or 2+ with a negative ISH) and **HER2-ultralow** (faint staining in up to 10 % of cells) are still HER2-negative, but they matter in advanced cancer, where a newer drug can work.
- **Ki-67.** The share of cells that are dividing. Cut-offs differ between labs; 20 % is a common one.
- **Grade.** The pathologist scores three features from 1 to 3 (gland formation, how odd the nuclei look and how many cells are dividing). Totals of 3 to 5 are grade 1, 6 or 7 grade 2, and 8 or 9 grade 3.

Put together, these give **surrogate subtypes**:

| Subtype | ER / PR | HER2 | Growth |
|---|---|---|---|
| Luminal A-like | positive, PR 20 % or more | negative | low Ki-67 |
| Luminal B-like (HER2-negative) | positive, but PR under 20 % or Ki-67 high | negative | higher |
| Luminal B-like (HER2-positive) | positive | positive | any |
| HER2-positive (non-luminal) | negative | positive | any |
| Triple negative | negative | negative | usually high |

## How to use it

1. Type the **ER** and **PR** percentages from the report.
2. Choose the **HER2 IHC** score; if there was an ISH test, choose yes and type the ratio and copies per cell.
3. Type **Ki-67** if given, and pick your lab's cut-off.
4. Choose the **grade**, or type the three part scores.
5. Add size, nodes, type, vessel invasion and margins, then read the table and the questions to ask.

## A worked example

A made-up report says: ER 95 %, PR 8 %, HER2 IHC 2+, ISH ratio 1.6 with 4.4 copies per cell, Ki-67 25 %, and grade scores 3 + 2 + 2.

- ER 95 % is positive, with an Allred proportion score of 5 out of 5. PR 8 % is positive, but under 20 %.
- The ISH ratio is under 2.0 and the copies are between 4 and 6, so this is **ISH group 4**: HER2-negative, and with IHC 2+ it is **HER2-low**.
- The grade scores add to 7: **grade 2**.
- Hormone receptor positive, HER2-negative, PR under 20 % and Ki-67 above 20 %: **Luminal B-like (HER2-negative)**.

A question worth asking: would a gene expression test (such as Oncotype DX) help decide about chemotherapy?

## Checked with the tools

The chart runs the tool's own receptor code (`src/lib/sci/breast.ts`) on every staining level from 0.1 % to 100 %. The Allred proportion score climbs in five steps, while the ER-low band (1 to 10 %) sits inside the second step, which is why a "positive" report can still need a closer look.

<!-- fig:allred -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The Allred proportion score steps up at 1, 10, 33 and 66 per cent; ER is low positive from 1 to 10 per cent and positive above." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Allred proportion score and ER status by % of cells staining</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Allred proportion score and ER status by % of cells staining</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="215.3" y2="215.3" style="stroke:var(--line)"/><text x="52" y="219.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="178.5" y2="178.5" style="stroke:var(--line)"/><text x="52" y="182.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="141.8" y2="141.8" style="stroke:var(--line)"/><text x="52" y="145.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="105.1" y2="105.1" style="stroke:var(--line)"/><text x="52" y="109.1" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="68.4" y2="68.4" style="stroke:var(--line)"/><text x="52" y="72.4" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Cells staining (%, log scale)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Score</text><line x1="220.7" x2="220.7" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="224.7" y="62" text-anchor="start" style="fill:var(--muted)">1 %</text><line x1="383.3" x2="383.3" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="387.3" y="62" text-anchor="start" style="fill:var(--muted)">10 %</text><path d="M58 215.3L220.7 215.3L220.7 178.5L384.1 178.5L384.1 141.8L467.9 141.8L467.9 105.1L516.7 105.1L516.7 68.4L546 68.4L546 68.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L220.7 252L220.7 215.3L384.1 215.3L384.1 178.5L546 178.5L546 178.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Allred proportion score (0-5)</text><line x1="292.8" x2="304.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="308.8" y="40" style="fill:var(--muted)">ER status (0 negative, 1 low, 2 positive)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Allred proportion score (solid) and ER status (dashed) that the tool gives for staining from 0.1 % to 100 %, on a log scale. The intensity part of the Allred score (0 to 3) is added separately.</figcaption></figure>
<!-- /fig:allred -->

The site's maths checks pin each HER2 ISH group, the ER-low band and the surrogate subtypes to the guideline definitions.

## Where it is used

- **Patients** prepare for the results appointment and check that the letter matches what they were told.
- **Nurses and navigators** explain reports in plain words.
- **Students** in pathology and oncology practise the HER2 rules, which trip up many people.

## Common mistakes

1. **Reading "HER2-low" as HER2-positive.** It is HER2-negative; standard HER2 drugs such as trastuzumab are not used for it in early cancer.
2. **Ignoring an ER of 1 to 10 %.** It is positive on paper, but ask how it changes the plan.
3. **Comparing Ki-67 between labs.** Methods differ, so a 22 % in one lab is not the same as in another.
4. **Taking the subtype as final when HER2 is 2+ with no ISH yet.** Wait for the second test.

## Questions people ask

**Why is my report given as an Allred score, not a percentage?** Some labs report the Allred score (0 to 8): proportion (0 to 5) plus intensity (0 to 3). Ask for the percentage too.

**Can the receptors change?** Yes. A recurrence is often biopsied again because ER, PR or HER2 can differ from the first tumour.

**Is Luminal A always low risk?** It usually grows slowly, but size and nodes still matter.
