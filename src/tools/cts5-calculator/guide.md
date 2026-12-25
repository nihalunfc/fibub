---
name: CTS5 late recurrence calculator
num: 4531
shelf: science
code: T2231
section: oncology
title: "CTS5 calculator: late distant recurrence risk after 5 years of hormone therapy"
summary: "Clinical Treatment Score post-5 years (CTS5) for ER-positive early breast cancer: from age, tumour size, grade and nodes, the risk of distant recurrence in years 5 to 10 and the low, intermediate or high group used to discuss extending hormone therapy."
status: live
ads: false
order: 4531
icon: calculator
works: offline
updated: 2026-12-19
related: [nottingham-prognostic-index, breast-pathology-report, risk-icon-array]
sources:
  - "Dowsett et al. (2018), Integration of clinical variables for the prediction of late distant recurrence in patients with estrogen receptor-positive breast cancer treated with 5 years of endocrine therapy: CTS5, J Clin Oncol 36:1941 (formula, node groups and the 3.13 and 3.86 cut-offs)."
  - "The paper gives the risk as 1 − B^exp(CTS5) without printing B. fibub uses B = 0.99777, which reproduces the paper's anchors (3.13 at 5 %, 3.86 at 10 % and its worked example of 2.61 at 3 %) to within 0.2 percentage points. Validation outside the trials: Clinical validity of CTS5 in unselected, non-trial patients (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7940308/) and Validation of CTS5 risk stratification in premenopausal patients (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7546620/)."
flow:
  - { icon: pencil, label: "Diagnosis" }
  - { icon: calculator, label: "Score" }
  - { icon: percent, label: "Risk 5-10 y" }
---

## What it does

Most women with oestrogen receptor (ER) positive early breast cancer take hormone (endocrine) therapy, such as tamoxifen or an aromatase inhibitor, for five years. After that a decision comes up: stop, or carry on for longer? Carrying on lowers the risk of the cancer coming back but has side effects, so it helps most when the risk is high. **CTS5**, the Clinical Treatment Score post-5 years, estimates the risk of the cancer coming back in a distant part of the body (late distant recurrence) between years 5 and 10, from four facts known at diagnosis: age, tumour size, grade and the number of lymph nodes with cancer.

The tool gives the score, the risk as a percentage and as 100 dots, and the group: **low** (under 5 %), **intermediate** (5 to 10 %) or **high** (over 10 %).

The numbers come from the [[breast-pathology-report]]; for a score at diagnosis see the [[nottingham-prognostic-index]]; and to show the risk to someone else, the [[risk-icon-array|risk icon array maker]].

## How to use it

1. Type the age at diagnosis, the tumour size in millimetres and the grade.
2. Type the number of lymph nodes that had cancer.
3. Read the risk and its group.

## The formula

CTS5 = 0.438 × nodes + 0.988 × (0.093 × size − 0.001 × size² + 0.375 × grade + 0.017 × age)

where size is in mm (anything above 30 mm counts as 30) and nodes is a group: 0 for none, 1 for one node, 2 for two or three, 3 for four to nine and 4 for ten or more. The risk is 1 − 0.99777^exp(CTS5).

## Worked example

This is the example from the original paper: a 54-year-old with a 12 mm, grade 2, node-negative tumour. CTS5 = 0.988 × (1.116 − 0.144 + 0.75 + 0.918) = 2.61, and the risk of distant recurrence between years 5 and 10 is about **3 %**, low risk. A 60-year-old with a 25 mm grade 3 tumour and 5 positive nodes scores 5.11, a risk of about 31 %, high.

## Who it is for

CTS5 was built from two large trials (ATAC and BIG 1-98) of postmenopausal women with ER-positive cancer who had no recurrence after five years of hormone therapy. It has since been tested in other groups, including younger women, where it ranks risk reasonably but less precisely. It does not use HER2, Ki-67 or gene tests, and it is not for ER-negative cancer.

## FAQs

**What happens above 30 mm?** CTS5 counts any tumour larger than 30 mm as 30 mm. In the trial data the risk stopped rising beyond that size, so the authors capped it there. Without the cap the curved size term would start to fall above about 46 mm and give a very large tumour a lower score than a small one.

**Is the percentage exact?** It is read from the paper's risk curve, as close as the published figures allow. The risk group is exact.

**Is anything stored?** No. Nothing you type leaves your device.

For study and teaching, not medical advice.
