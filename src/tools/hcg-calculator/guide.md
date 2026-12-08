---
name: hCG calculator
num: 4338
shelf: everyday
code: T2038
section: sleep-cycles
title: "hCG doubling time calculator: from two blood results"
summary: "Type two hCG blood results and the hours between them to see the percent rise, the 48-hour rise and the doubling time. Arithmetic only, not medical advice."
status: live
ads: false
order: 4338
icon: curve
works: offline
updated: 2026-12-08
related: [due-date-calculator, pregnancy-week-by-week, pregnancy-weight-gain]
sources:
  - "Doubling time, percent rise and the 48-hour figure are standard exponential arithmetic (fibub's own working, shown on the page). They assume a steady rate between two points."
  - "No reference ranges or pass/fail cut-offs are shown. Ranges and minimum-rise tables found online (for example thepregnancyclinic.com, opened 2026-12-08) do not tie each figure to a primary study there, and the studies they list (Barnhart et al.) were not opened. Not confirmed; ask a clinician what your numbers mean."
  - "Estimate only, not medical advice."
flow:
  - { icon: pencil, label: "Two results" }
  - { icon: clock, label: "Hours apart" }
  - { icon: curve, label: "Doubling" }
  - { icon: copy, label: "Copy" }
---

## What it does

hCG is a hormone measured by blood tests in early pregnancy. When a clinician orders two tests a couple of days apart, people often want to know how fast the number changed. This page takes the two results and the hours between the draws, then shows the percent change, the change worked out to 48 hours, and the doubling time.

It does only arithmetic. It does not say whether your numbers are normal, because that depends on the lab, the starting level and the whole picture, which only your clinician can judge. This is an estimate, not medical advice. To work out dates, use the [[due-date-calculator]] and [[pregnancy-week-by-week]].

## How to use it

1. Type the first result and the second result, in the same unit your lab uses (mIU/mL and IU/L are the same number).
2. Type the hours between the two blood draws. Two days apart is 48.
3. Read the doubling time and the percent rise. "Show the working" lists each step. "Copy result" copies the lines to paste into a message.

## What each setting does

- **First and second result**: the two lab numbers. The first must be above 0.
- **Hours between**: the gap between the draws. Exact hours are better than "about two days".
- **Rise worked out to 48 hours**: if your gap was 36 or 72 hours, this scales the change to a common 48-hour gap so results can be compared.
- **Doubling time**: how long the number would take to double if it kept rising at the same steady rate.

## Worked example

First result 1,200, second 2,500, 48 hours apart. The ratio is 2,500 ÷ 1,200 = 2.0833, so the rise is 108.3%. Doubling time = 48 × ln 2 ÷ ln 2.0833 = 45.3 hours, about 1.9 days. If the gap had been 36 hours with the same two numbers, the rise worked out to 48 hours would be 166%.

## FAQs

**Is my result normal?** This page cannot say. Ranges differ by lab and by how early the test is, and one pair of numbers is not a diagnosis. Ask your clinician.

**Why not show typical ranges by week?** The tables online do not name a source we could confirm, so fibub leaves them out rather than guess.

**Does it save my numbers?** No. Nothing is sent or stored.

**What if the second result is lower?** The page shows the fall in percent and the halving time, and asks you to speak to your clinician or lab.
