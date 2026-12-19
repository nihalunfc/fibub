---
name: Breast cancer risk (Gail model)
num: 4530
shelf: science
code: T2230
section: oncology
title: "Breast cancer risk calculator (Gail model, NCI BCRAT): 5-year and lifetime risk"
summary: "Estimate a woman's chance of invasive breast cancer in the next 5 years and up to age 90 with the Gail model, the same equations the US National Cancer Institute uses, and compare it with the average for her age. Answers stay on your device."
status: live
ads: false
order: 4530
icon: percent
works: offline
updated: 2026-12-19
related: [breast-screening-schedule, risk-icon-array, carrier-risk]
sources:
  - "Gail et al. (1989), Projecting individualized probabilities of developing breast cancer for white females who are being examined annually, J Natl Cancer Inst 81:1879; Gail et al. (2007), J Natl Cancer Inst 99:1782 (Black women, CARE model); Matsuno et al. (2011), J Natl Cancer Inst 103:951 (Asian and Pacific Islander women); Banegas et al. (2017), J Natl Cancer Inst 109 (Hispanic women)."
  - "Rates, relative risks and attributable risks are the National Cancer Institute's, as published with its Breast Cancer Risk Assessment Tool (bcrisktool.cancer.gov) and its BCRA R package. fibub's code matched the package to 7 decimal places on ten test women. Checked 19 December 2026."
flow:
  - { icon: check, label: "Eligible?" }
  - { icon: pencil, label: "Answers" }
  - { icon: percent, label: "Risk" }
---

## What it does

The **Gail model** estimates a woman's chance of being diagnosed with invasive breast cancer over the next five years and over her lifetime (to age 90). It is the model behind the US National Cancer Institute's Breast Cancer Risk Assessment Tool (BCRAT), and doctors use it to decide who might be offered extra screening or medicines that lower risk. It asks seven questions: age, race or ethnicity, age at first period, age at first child, close relatives with breast cancer, breast biopsies and whether any biopsy showed atypical hyperplasia.

This tool uses the National Cancer Institute's own published numbers and gives the same answers as its software. It also shows the risk of an average woman of the same age and group, so the number has something to be compared with, and draws the lifetime risk as 100 dots.

To see when screening is offered where you live use the [[breast-screening-schedule]]; to explain a risk to someone else, make a picture with the [[risk-icon-array|risk icon array maker]]; and for inherited conditions, [[carrier-risk]].

## Who it is not for

The model is not right for women who have had breast cancer, DCIS or LCIS, who had radiotherapy to the chest before age 30, or who carry a BRCA1, BRCA2 or other high-risk gene change. It also uses only mother, sisters and daughters, not aunts, grandmothers or the age they were diagnosed. Women with a strong family history should ask about genetic counselling and models such as CanRisk (BOADICEA) or Tyrer-Cuzick.

## How to use it

1. Tick any box in the first card that applies. If one does, the tool stops and says why.
2. Answer the questions. Choose Unknown if you do not know; the model then uses the lowest-risk answer, as the NCI tool does.
3. Read the 5-year and lifetime risk and the average for comparison.

## What each answer does

- **Age**: risk rises with age. The model is checked for ages 35 to 85.
- **First period before 12** and **first child after 30 or no children** add a little risk (more oestrogen exposure).
- **Relatives**: one first-degree relative roughly doubles the risk; two or more raise it more.
- **Biopsies**: each biopsy adds risk; atypical hyperplasia raises it by about 1.8 times, and a biopsy without it slightly lowers the multiplier.

## Worked example

A 40-year-old white woman whose first period was at 12, who had her first child at 22, with one sister who had breast cancer and one biopsy that showed no atypia: her 5-year risk is **1.7 %** (1.68 %), against 0.6 % for an average woman of 40. That is above the 1.67 % line long used in the US to offer risk-reducing medicines.

## FAQs

**Is 1.7 % high?** It means about 17 in 1,000 such women would be diagnosed in 5 years and 983 would not. "High risk" lines are for deciding about extra care, not a forecast.

**Does it work in India?** The model was built on US data. Indian women have lower average rates at most ages, so the numbers are a rough guide only; the "Other Asian" group is the closest.

**Is anything saved or sent?** No. The answers stay in your browser and disappear when you close the page.

For study and to talk with a doctor, not medical advice.
