---
name: Blood pressure
num: 3214
shelf: everyday
code: T1195
section: body-health
title: "Blood pressure checker: is my reading normal, elevated or high?"
summary: "Type one or several blood pressure readings to get the average and the category under the 2025 AHA/ACC guideline, with notes on UK (NICE) levels and when to get urgent help. Information only, not medical advice."
seoTitle: "Blood pressure checker: what do my numbers mean?"
status: live
ads: false
order: 3214
icon: check
works: offline
updated: 2026-12-05
related: [health-log, health-summary-card, body-measures]
sources:
  - "Categories (normal under 120 and under 80; elevated 120 to 129 and under 80; stage 1 130 to 139 or 80 to 89; stage 2 140 or more or 90 or more): American Heart Association, Top things to know: 2025 High Blood Pressure Guideline, https://professional.heart.org/en/science-news/2025-high-blood-pressure-guideline/top-things-to-know (checked 2026-12-05)."
  - "UK levels: NHS, High blood pressure diagnosis, https://www.nhs.uk/conditions/high-blood-pressure-hypertension/diagnosis/ (checked 2026-12-05): 140/90 or higher at a clinic, 135/85 or higher at home. NICE guideline NG136 sets these levels for diagnosis; categories differ by country and guideline. Check the official source."
  - "The 180/120 urgent warning and the under 90/60 low level are commonly used thresholds. fibub could not confirm them from an official page on 2026-12-05, so treat them as prompts to ask your doctor, not as diagnoses."
flow:
  - { icon: pencil, label: "Readings" }
  - { icon: calculator, label: "Average" }
  - { icon: check, label: "Category" }
  - { icon: flag, label: "Next step" }
---

## What it does

Enter your blood pressure readings, one per line, and the page averages them and names the category from the 2025 American Heart Association and American College of Cardiology (AHA/ACC) guideline: normal, elevated, stage 1 or stage 2 high blood pressure. It also warns about very high or low numbers and compares your average with the UK levels used by the NHS and NICE.

It is for information only and is not medical advice. One reading cannot diagnose anything: doctors use several, taken correctly on different days. Nothing you type leaves your browser. To keep readings over time use [[health-log]], to bring them to an appointment make a [[health-summary-card]], and for weight and waist see [[body-measures]].

## How to use it

1. Sit quietly for five minutes first, take the reading, and type it as 120/80.
2. Add more readings on new lines to get an average.
3. Read the category, the table of each reading and the notes. "Copy result" copies a one-line summary.

## What the categories mean

- **Normal**: under 120 and under 80.
- **Elevated**: top number 120 to 129 and bottom under 80.
- **Stage 1**: top number 130 to 139 or bottom number 80 to 89.
- **Stage 2**: 140 or more on top or 90 or more on the bottom.
- **Very high**: 180 on top or 120 on the bottom. Get medical advice, and call emergency services if you have symptoms such as chest pain or trouble speaking.
- If the two numbers fall in different categories, the higher category applies.

## Worked example

Three home readings, 128/82, 124/79 and 131/84, average 128/82 (top 127.7, bottom 81.7, rounded). The top number alone is elevated, but a bottom number of 80 to 89 is stage 1, and the higher category wins: stage 1. In the UK the home level for suspecting high blood pressure is 135/85, so this average is under it, which shows how guidelines differ.

## FAQs

**Is one high reading a problem?** Not necessarily. Stress, caffeine, cold or a poorly fitting cuff can raise it. Repeat it, and talk to your doctor if it stays high.

**Why do the US and UK differ?** Each country's guideline sets its own cut-offs, and doctors may also look at your age and other risks.

**What about children and pregnancy?** This tool is for adults. Ask a clinician for children, and for pregnancy, ask your midwife.
