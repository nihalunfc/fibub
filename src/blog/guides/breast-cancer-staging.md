---
title: "Breast cancer stages explained: what T, N, M and stage IIA mean"
seoTitle: "Breast cancer stages explained: T, N, M and stage groups"
summary: "What the T, N and M letters in a breast cancer stage measure, how they combine into stages 0 to IV, why micrometastases count differently, and how anatomic and prognostic stage differ."
tools: [breast-cancer-staging, breast-pathology-report, nottingham-prognostic-index, cts5-calculator]
updated: 2026-12-19
sources:
  - "American Joint Committee on Cancer, AJCC Cancer Staging Manual, 8th edition (2017), Breast chapter: T, N and M definitions and the anatomic stage groups (rules restated in our own words)."
  - "Giuliano AE et al. (2017), Breast Cancer: major changes in the American Joint Committee on Cancer eighth edition cancer staging manual, CA Cancer J Clin 67: 290-303."
  - "The tumours in the worked example are made up; every result comes from the tool's own code."
---

> **For learning, not medical advice.** Your stage is set by your care team from the full pathology and scan reports. Use this to understand the letters, then ask them what your stage means for you.

The breast cancer staging tool takes the size of the tumour, the lymph nodes involved and whether the cancer has spread, and gives the TNM categories and the stage group from the AJCC 8th edition. This guide explains what each letter measures and why two people with "stage II" can have quite different cancers. The size, grade and node count usually come from the pathology report, which the [[breast-pathology-report|report decoder]] explains line by line; the [[nottingham-prognostic-index]] and [[cts5-calculator|CTS5 score]] use the same facts to estimate outlook.

## What it is

Staging describes **how big and how far** a cancer is, using three letters:

- **T (tumour)**: the size of the largest invasive tumour, or whether it has grown into the chest wall or skin. T1 is up to 20 mm (split into T1mi, T1a, T1b and T1c), T2 is over 20 mm up to 50 mm, T3 is over 50 mm, and T4 means chest wall or skin involvement or inflammatory cancer at any size. Tis is cancer still inside the ducts (DCIS).
- **N (nodes)**: how many lymph nodes in the armpit hold cancer, and whether nodes behind the breastbone (internal mammary) or around the collarbone are involved. N1 is 1 to 3 armpit nodes, N2 is 4 to 9, and N3 is 10 or more or the collarbone nodes.
- **M (metastasis)**: M0 means no spread to distant organs; M1 means spread to bone, liver, lung, brain or distant nodes.

Size is rounded to the nearest millimetre before T is chosen, with one exception: anything from 1.0 to 1.5 mm counts as 2 mm, so it is never called a "micro-invasion".

The size of the cancer **inside a node** matters too. Deposits of 0.2 mm or less are **isolated tumour cells**: the node does not count as positive, and the result is written pN0(i+). Deposits over 0.2 mm and up to 2 mm are **micrometastases**. If no deposit in any node is bigger than 2 mm, the result is pN1mi, however many nodes are involved.

The letters then combine into a **stage group** from 0 to IV. Stage I is small and node negative (or with micrometastases only), stage II is larger or with a few nodes, stage III is locally advanced and stage IV has spread to distant organs.

## How to use it

1. Type the **largest invasive size** in millimetres (1 cm = 10 mm), or 0 with **Only in situ** for DCIS.
2. Tick any of chest wall, skin or inflammatory cancer if the report mentions them.
3. Choose **After surgery (pN)** to type the number of armpit nodes with cancer and the **largest deposit**, or **Before surgery (cN)** to pick the description from the scans.
4. Tick distant spread if there is any.
5. Read the stage, the TNM line (for example pT2 pN1a M0) and the grid, which shows every T and N combination with yours outlined.

## A worked example

A made-up 32 mm tumour, with cancer in 5 armpit nodes, the largest deposit 4 mm, and no distant spread:

- 32 mm is over 20 and up to 50 mm: **pT2**.
- 5 nodes with a deposit over 2 mm: **pN2a**.
- With M0, T2 N2 is **stage IIIA**.

Now suppose the report had said the five deposits were all micrometastases, the largest 1.2 mm. The nodes are then **pN1mi**, and T2 with N1mi is **stage IIB**. The same five nodes, but a lower stage, because tiny deposits carry less risk than larger ones.

## Checked with the tools

The chart runs the tool's own `tCategory()` (`src/lib/sci/breast.ts`) on sizes from 0.5 to 60 mm. The steps fall exactly at 1, 5, 10, 20 and 50 mm after rounding, and the 1.0 to 1.5 mm band jumps straight to T1a. The site's maths checks also test every cell of the AJCC stage table and each node rule, including micrometastases in many nodes.

<!-- fig:t -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="A step chart: T1mi up to 1 mm, T1a to 5 mm, T1b to 10 mm, T1c to 20 mm, T2 to 50 mm, T3 above, after rounding to whole millimetres." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>T category against invasive tumour size</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">T category against invasive tumour size</text><line x1="58" x2="546" y1="208" y2="208" style="stroke:var(--line)"/><text x="52" y="212" text-anchor="end" style="fill:var(--muted)">T1mi</text><line x1="58" x2="546" y1="176" y2="176" style="stroke:var(--line)"/><text x="52" y="180" text-anchor="end" style="fill:var(--muted)">T1a</text><line x1="58" x2="546" y1="144" y2="144" style="stroke:var(--line)"/><text x="52" y="148" text-anchor="end" style="fill:var(--muted)">T1b</text><line x1="58" x2="546" y1="112" y2="112" style="stroke:var(--line)"/><text x="52" y="116" text-anchor="end" style="fill:var(--muted)">T1c</text><line x1="58" x2="546" y1="80" y2="80" style="stroke:var(--line)"/><text x="52" y="84" text-anchor="end" style="fill:var(--muted)">T2</text><line x1="58" x2="546" y1="48" y2="48" style="stroke:var(--line)"/><text x="52" y="52" text-anchor="end" style="fill:var(--muted)">T3</text><line x1="58" x2="58" y1="224" y2="228" style="stroke:var(--muted)"/><text x="58" y="241" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="139.3" y="241" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="220.7" y="241" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="224" y2="228" style="stroke:var(--muted)"/><text x="302" y="241" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="383.3" y="241" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="464.7" y="241" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="224" y2="228" style="stroke:var(--muted)"/><text x="546" y="241" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Largest invasive size (mm)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">T category</text><line x1="220.7" x2="220.7" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="224.7" y="44" text-anchor="start" style="fill:var(--muted)">20 mm</text><line x1="464.7" x2="464.7" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="468.7" y="44" text-anchor="start" style="fill:var(--muted)">50 mm</text><path d="M62.1 208L66.9 208L66.9 176L102.7 176L102.7 144L143.4 144L143.4 112L224.7 112L224.7 80L468.7 80L468.7 48L546 48L546 48" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The T category the tool gives for every size from 0.5 to 60 mm in 0.1 mm steps. Steps fall where AJCC rounding puts them (5.4 mm is T1a, 5.5 mm is T1b). Chest wall or skin involvement would make any size T4.</figcaption></figure>
<!-- /fig:t -->

## Where it is used

- **Patients and families** use the stage to follow what the care team says and to look up survival figures for the right group.
- **Cancer registries** record the anatomic stage so countries can compare results.
- **Students** of medicine and nursing practise the rules on made-up cases before they meet real reports.

## Common mistakes

1. **Typing the size in centimetres.** 2.5 cm is 25 mm; typing 2.5 gives T1a instead of T2.
2. **Counting nodes with isolated tumour cells as positive.** They are pN0(i+), not N1.
3. **Using the whole tumour including DCIS.** T uses only the invasive part.
4. **Mixing clinical and pathological stage.** Before surgery the stage is clinical (cT, cN); after surgery it is pathological (pT, pN), and the two can differ.
5. **Assuming stage is the whole story.** Grade, hormone receptors and HER2 change outlook a lot.

## Questions people ask

**What is prognostic stage?** In the US, the AJCC 8th edition also gives a prognostic stage that adds grade, ER, PR and HER2 (and sometimes a gene test). A small triple-negative cancer can be staged higher, and a small ER-positive, low-grade one lower, than its anatomic stage.

**Is stage IV curable?** Stage IV breast cancer is usually treated as a long-term condition rather than cured, but many people live for years with good treatment.

**Does stage change after chemotherapy before surgery?** The original clinical stage stays on record; the result after treatment is written with a "yp" prefix, such as ypT1 ypN0.
