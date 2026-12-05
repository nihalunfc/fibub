---
name: CGPA converter
num: 3261
shelf: everyday
code: T1242
section: grades
title: "CGPA to percentage: CBSE, VTU, Mumbai University, Anna, AKTU, KTU"
summary: "Turn a CGPA into a percentage with the formula of CBSE or your university, go back from percentage to CGPA, or work out your percentage from subject marks."
seoTitle: "CGPA to percentage calculator India (CBSE, VTU, MU)"
status: live
ads: false
order: 3261
icon: percent
works: offline
updated: 2026-12-05
related: [gpa-converter, board-percentage, percentage-calculator, weighted-grade-calculator, final-grade-calculator]
sources:
  - "CBSE: percentage = CGPA x 9.5 (CBSE circulars; official site cbse.gov.in). Checked 2026-12-05 against widely reported summaries; the circular itself was not opened in this check. Check the official source."
  - "VTU: (CGPA - 0.75) x 10 (vtu.ac.in). Reported by third-party guides only in this check; confirm on the VTU notice or your marks card."
  - "Mumbai University: 7.1 x CGPA + 11 (10-point) and 7.25 x CGPA + 11 (7-point) from University of Mumbai conversion circulars (mu.ac.in). Third-party guides disagree with each other on which scale gets which constant, so confirm on the circular for your year and programme."
  - "Anna University, AKTU and KTU: CGPA x 10 is the commonly quoted rule. We could not confirm it on an official university page in this check; ask your university for its conversion certificate."
  - "Universities change these rules. Employers and foreign universities accept the rule printed by your own university. Checked 2026-12-05; check the official source."
flow:
  - { icon: sliders, label: "Pick rule" }
  - { icon: pencil, label: "Type CGPA" }
  - { icon: percent, label: "See %" }
  - { icon: copy, label: "Copy" }
---

## What it does

Pick your board or university, type your CGPA and see the percentage with the formula written out. It works the other way too: type a percentage and see the CGPA that gives it. A third box adds up subject marks (marks got out of marks possible) into one overall percentage.

There is no single national formula. CBSE multiplies by 9.5. Other universities use their own rules, and a few of the ones listed below are only "commonly quoted", which the page marks plainly. For a plain mix of scales (US 4.0, UK class) use the [[gpa-converter]]. For a Class 10 or 12 result with subject marks, try the [[board-percentage]] tool, and for percent sums the [[percentage-calculator]].

## How to use it

1. Choose your board or university. The formula and its source show under the box.
2. Type your CGPA. The percentage appears as you type.
3. Use "Percentage to CGPA" to go the other way.
4. For marks, add each subject with the marks you got and the maximum, and read the total.
5. Press Copy result to paste it into a form.

## What each setting does

- **CBSE**: CGPA × 9.5.
- **VTU**: (CGPA − 0.75) × 10.
- **Mumbai University**: 7.1 × CGPA + 11 on the 10-point scale, 7.25 × CGPA + 11 on the 7-point scale.
- **Anna, AKTU, KTU, simple**: CGPA × 10.
- **Your own formula**: type the multiplier and the number to add if your university prints a different rule.

## Worked example

CGPA 8.4 gives 79.8% with CBSE (8.4 × 9.5), 76.5% with VTU ((8.4 − 0.75) × 10), 70.64% with Mumbai University's 10-point rule (7.1 × 8.4 + 11) and 84% with ×10. For marks: 78 out of 100, 65 out of 80 and 90 out of 100 add to 233 out of 280, which is 83.21%.

## FAQs

**Which formula should I use for a job or an admission form?** The one your own university or board prints on its notice or marks card. If it prints none, ask the registrar for a conversion certificate.

**Why do two sites give different answers?** Because universities use different rules, and some websites copy each other's mistakes. This page names each rule and says where we could not confirm it.

**Is my data kept?** No. Nothing leaves your browser.
