---
name: Nottingham Prognostic Index
num: 4529
shelf: science
code: T2229
section: oncology
title: "Nottingham Prognostic Index (NPI) calculator for breast cancer"
summary: "Work out the Nottingham Prognostic Index from invasive tumour size, grade and the number of lymph nodes with cancer, see which of the five prognostic groups it falls in, and how each part adds up."
status: live
ads: false
order: 4529
icon: calculator
works: offline
updated: 2026-12-19
related: [breast-pathology-report, cts5-calculator, breast-cancer-staging]
sources:
  - "Haybittle et al. (1982), A prognostic index in primary breast cancer, Br J Cancer 45:361; Galea, Blamey, Elston and Ellis (1992), The Nottingham Prognostic Index in primary breast cancer, Breast Cancer Res Treat 22:207 (NPI = 0.2 × size in cm + grade + node score)."
  - "Groups as in Blamey et al. (2007), Survival of invasive breast cancer according to the Nottingham Prognostic Index in cases diagnosed in 1990-1999, Eur J Cancer 43:1548, and Rakha et al. (2010), Breast Cancer Res 12:207 (2.4 or less excellent; up to 3.4 good; up to 4.4 moderate I; up to 5.4 moderate II; above 5.4 poor)."
flow:
  - { icon: ruler, label: "Size" }
  - { icon: star, label: "Grade" }
  - { icon: target, label: "Nodes" }
  - { icon: calculator, label: "NPI" }
---

## What it does

The **Nottingham Prognostic Index (NPI)** is a simple score for early breast cancer, used for decades in the UK and still taught in pathology and surgery training. It adds up three things from the pathology report: the size of the invasive tumour, its grade and how many lymph nodes contain cancer. A lower score means a better outlook. The score is sorted into five groups, from excellent to poor, that have been checked in later patients.

The tool shows the score, its group, how each part contributes and where it sits on the scale. Doctors now combine the NPI with hormone receptor and HER2 status, and tools such as NPI+ or PREDICT, but the NPI remains a clear way to see how size, grade and nodes add up.

Get the numbers from a report with the [[breast-pathology-report]] explainer, find the TNM stage with [[breast-cancer-staging]], and for ER-positive cancers after five years of hormone therapy, the [[cts5-calculator]].

## How to use it

1. Type the invasive size in millimetres.
2. Choose the grade (1, 2 or 3).
3. Type how many lymph nodes contained cancer.

## What each part does

- **Size**: 0.2 times the size in centimetres, so a 2 cm tumour adds 0.4.
- **Grade**: adds 1, 2 or 3.
- **Node score**: 1 if no nodes have cancer, 2 for 1 to 3 nodes, 3 for 4 or more.

## The groups

- **Excellent (EPG)**: 2.4 or less
- **Good (GPG)**: 2.41 to 3.4
- **Moderate I (MPG I)**: 3.41 to 4.4
- **Moderate II (MPG II)**: 4.41 to 5.4
- **Poor (PPG)**: above 5.4

Blamey and colleagues (2007) also split off a very poor group above 6.4.

## Worked example

A 22 mm, grade 2 tumour with cancer in 1 lymph node: 0.2 × 2.2 = 0.44; grade adds 2; one node gives a node score of 2. NPI = 0.44 + 2 + 2 = **4.44**, just inside the Moderate II group. A 12 mm grade 1 tumour with no nodes scores 0.24 + 1 + 1 = 2.24, excellent.

## FAQs

**Why no survival percentages?** Published survival for each group comes from patients treated years ago. Treatment has improved, and survival with it, so old figures would mislead. Use the group to understand ranking, and ask your team for today's numbers.

**Does the NPI use ER or HER2?** No. It predates routine testing for them. NPI+ and PREDICT add them.

**Is anything stored?** No. Nothing you type leaves your device.

For study and teaching, not medical advice.
