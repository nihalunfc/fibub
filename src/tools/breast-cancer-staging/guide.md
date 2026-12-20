---
name: Breast cancer staging (TNM)
num: 4528
shelf: science
code: T2228
section: oncology
title: "Breast cancer staging calculator: TNM and stage group (AJCC 8th edition)"
summary: "Work out the T, N and M categories and the anatomic stage group (0 to IV) of breast cancer from tumour size, lymph nodes and spread, as the AJCC 8th edition defines them, with a plain-words meaning and the full stage table."
status: live
ads: false
order: 4528
icon: table
works: offline
updated: 2026-12-19
related: [breast-pathology-report, nottingham-prognostic-index, cts5-calculator]
sources:
  - "Amin et al. (eds.), AJCC Cancer Staging Manual, 8th edition (Springer, 2017), Breast chapter: T, N (clinical and pathological) and M definitions and the anatomic stage group table. Giuliano et al. (2017), Breast cancer: major changes in the AJCC 8th edition, CA Cancer J Clin 67:290."
  - "Checked 19 December 2026. The AJCC prognostic stage (which adds grade, ER, PR, HER2 and gene tests) is not worked out here."
flow:
  - { icon: ruler, label: "Tumour" }
  - { icon: target, label: "Nodes" }
  - { icon: table, label: "Stage" }
---

## What it does

The stage says how large a breast cancer is and how far it has spread. Doctors use the **TNM** system of the American Joint Committee on Cancer (AJCC): **T** for the size and reach of the tumour, **N** for lymph nodes and **M** for spread to distant organs. The three are combined into a stage group from 0 (in situ) to IV (metastatic). This tool works out T, N and M from plain questions, gives the anatomic stage group of the AJCC 8th edition, explains it in one sentence and shows the whole stage table with your combination outlined.

Use it to understand a report, to study for exams, or to check a staging exercise. It does not replace the stage your care team gives you, which also uses scans and the full report.

Before this, decode the receptors and grade with the [[breast-pathology-report]] explainer; afterwards, the [[nottingham-prognostic-index]] and the [[cts5-calculator]] add grade and age to size and nodes.

## How to use it

1. Type the largest size of invasive cancer in millimetres (1 cm = 10 mm). Tick boxes if the cancer is only in situ, reaches the chest wall or skin, or is inflammatory.
2. For nodes after surgery (pN), type how many armpit nodes had cancer and the largest deposit, and say if internal mammary or collarbone nodes are involved. Before surgery (cN), choose the description that fits the scans and examination.
3. Tick the last box if the cancer has spread to distant organs.
4. Read the stage, the TNM code and the table.

## What each setting does

- **Size**: T1 is up to 20 mm (T1mi up to 1 mm, T1a up to 5, T1b up to 10, T1c up to 20), T2 up to 50 mm, T3 over 50 mm. Sizes are rounded to whole millimetres.
- **Chest wall, skin, inflammatory**: any of these makes the tumour T4 whatever its size.
- **Largest deposit**: up to 0.2 mm is isolated tumour cells, staged as pN0(i+), and those nodes do not count as positive; over 0.2 and up to 2 mm is a micrometastasis. If no deposit in any node is larger than 2 mm, the result is pN1mi however many nodes are involved; the 4-to-9 and 10-or-more groups need at least one deposit over 2 mm. Leave it at 0 if the report does not give a size.
- **Nodes**: 1 to 3 armpit nodes is N1, 4 to 9 is N2, 10 or more is N3.

## Worked example

A 25 mm tumour with cancer in 2 armpit nodes, the largest deposit 5 mm, and no distant spread: the tumour is over 20 mm and up to 50 mm, so pT2; 1 to 3 nodes with deposits over 2 mm is pN1a; with M0 the stage is **IIB**. If the tumour were 15 mm and the deposit only 1.5 mm, it would be pT1c pN1mi, stage IB.

## FAQs

**Why is my stage different from this?** In many countries, including the US, the official stage is the AJCC **prognostic stage**, which adds grade, hormone receptors, HER2 and sometimes the Oncotype DX score to TNM. A small ER-positive, HER2-negative grade 1 cancer can be staged lower than its anatomic stage, and a triple negative one higher.

**What do the small letters mean?** "c" is clinical (before surgery, from examination and scans), "p" is pathological (after surgery), and "yp" means after treatment given before surgery.

**Does the number of nodes examined matter?** It does not change the stage, but it shows how thoroughly the nodes were checked.

For study and teaching, not medical advice.
