---
title: "How the 75% attendance rule works: the maths of missing and making up classes"
seoTitle: "The 75% attendance rule explained, with the maths"
summary: "Why one missed class takes several attended ones to make up, the two formulas behind can-miss and must-attend, and why a subject total can hide a problem."
tools: [attendance-calculator, final-grade-calculator, weighted-grade-calculator, planner]
updated: 2026-12-06
sources:
  - "Standard arithmetic, no outside rates: attendance % = attended ÷ held × 100. The 75% target is a common example; rules (and what counts as approved leave) differ by school, board and university, so check your own institution's rule."
---

Many colleges and schools, especially in India, set a minimum attendance, often 75%, that a student must keep to sit the final exams. The rule sounds simple, yet it surprises people in two ways: a few missed classes early in a term barely move the percentage, while a few missed classes late can be very hard to win back. This article explains the arithmetic behind both, so the answers from the Attendance calculator make sense. Rules differ, so always check your own school's or university's rule. When attendance is safe and marks are the worry, try the [[final-grade-calculator]] or the [[weighted-grade-calculator]]; and use the [[planner]] to block out the classes you cannot skip.

## What it is

Your attendance is

**attendance % = attended ÷ held × 100**

where *held* counts every class so far, including the ones you missed. Call the target p (as a fraction, so 75% is 0.75), the classes attended a and the classes held t.

**How many more can you miss?** Each miss adds one to t but nothing to a. You stay at or above the target while a ÷ (t + m) ≥ p, which gives

**most you can miss = round down of (a ÷ p − t)**

**How many must you attend in a row to get back up?** Each class attended adds one to both a and t. You reach the target when (a + n) ÷ (t + n) ≥ p, which gives

**classes needed = round up of (p × t − a) ÷ (1 − p)**

The (1 − p) at the bottom is the key. At a 75% target it is 0.25, so every class you are short is multiplied by **4**: each one takes four classes in a row to make up. At 85% the multiplier is about 6.7, and at 90% it is 10. Being under a high target is very expensive.

The same formulas show why **early absences matter less**. Missing 2 of the first 10 classes drops you to 80%; missing 2 out of 100 leaves you at 98%. The percentage moves fast when t is small.

## How to use it

1. Check the **Target attendance** box. It starts at 75%; type your own institution's figure.
2. In the first row, type a **Subject** name (optional), the classes **Attended** and the **Total held** so far.
3. Read the line for that subject: the percentage, then how many you can still miss, or how many you need to attend in a row.
4. Press **Add subject** for each other subject. The top line shows the total for all of them.
5. Press **Copy result** to paste it into a message, or **Download CSV** for a spreadsheet.

## A worked example

A student has three subjects with a 75% rule:

- **Physics:** 46 of 54 = **85.2%**. Most you can miss = 46 ÷ 0.75 − 54 = 61.3 − 54 = 7.3, rounded down to **7**. Check: 46 of 61 is 75.4%, but 46 of 62 is 74.2%.
- **Chemistry:** 38 of 52 = **73.1%**, below target. Classes needed = (0.75 × 52 − 38) ÷ 0.25 = 1 ÷ 0.25 = **4** in a row. Check: 42 of 56 is exactly 75%.
- **Maths:** 50 of 60 = **83.3%**. You can miss **6** (50 of 66 is 75.8%; 50 of 67 is 74.6%).
- **All together:** 134 of 166 = **80.7%**, and the total says you could miss 12 more. But that total hides the Chemistry problem: most rules are applied per subject, so read each row.

If the rule were 80% instead, the same total of 80.7% would leave room for just **1** more miss overall.

## Checked with the tools

The Attendance calculator keeps its maths inside its own page file, so `scripts/blog-figures/attendance-calculator-guide.mjs` copies its `calc()` function line for line and reran every number above, including the checks after missing or attending. The chart uses the same function for 60 classes held and 30 to 60 attended, at 75% and 85% targets.

<!-- fig:miss-need -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With 60 classes held: at 45 attended you are right at 75 % and can miss none; at 40 attended you need 20 in a row for 75 % and 74 for 85 %; with all 60 attended you can miss 20 at 75 % or 10 at 85 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Spare classes or classes to make up, out of 60 held</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Spare classes or classes to make up, out of 60 held</text><line x1="58" x2="546" y1="203" y2="203" style="stroke:var(--line)"/><text x="52" y="207" text-anchor="end" style="fill:var(--muted)">-100</text><line x1="58" x2="546" y1="141.8" y2="141.8" style="stroke:var(--line)"/><text x="52" y="145.8" text-anchor="end" style="fill:var(--muted)">-50</text><line x1="58" x2="546" y1="80.6" y2="80.6" style="stroke:var(--line)"/><text x="52" y="84.6" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Classes attended out of 60</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Can miss (+) / must attend (−)</text><line x1="58" x2="546" y1="80.6" y2="80.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="75.6" text-anchor="end" style="fill:var(--muted)">right at the target</text><path d="M58 154.1L74.3 149.2L90.5 144.3L106.8 139.4L123.1 134.5L139.3 129.6L155.6 124.7L171.9 119.8L188.1 114.9L204.4 110L220.7 105.1L236.9 100.2L253.2 95.3L269.5 90.4L285.7 85.5L302 80.6L318.3 79.4L334.5 78.2L350.8 75.7L367.1 74.5L383.3 73.3L399.6 70.8L415.9 69.6L432.1 68.4L448.4 65.9L464.7 64.7L480.9 63.5L497.2 61L513.5 59.8L529.7 58.6L546 56.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L74.3 244.7L90.5 236.1L106.8 227.5L123.1 220.2L139.3 211.6L155.6 203L171.9 195.7L188.1 187.1L204.4 178.5L220.7 171.2L236.9 162.6L253.2 154.1L269.5 146.7L285.7 138.1L302 129.6L318.3 122.2L334.5 113.7L350.8 105.1L367.1 97.7L383.3 89.2L399.6 80.6L415.9 79.4L432.1 78.2L448.4 76.9L464.7 75.7L480.9 74.5L497.2 72L513.5 70.8L529.7 69.6L546 68.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">75 % target</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">85 % target</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>For 60 classes held, the classes you can still miss (above the line) or must attend in a row (below it), from the calc() function copied out of the Attendance calculator page. Below the target the climb back is steep: every class short of the target takes 4 classes in a row to make up at 75 %, and about 6.7 at 85 %.</figcaption></figure>
<!-- /fig:miss-need -->

## Where it is used

- **College and university students** under a minimum attendance rule for exam eligibility.
- **School students and parents** watching attendance alongside marks.
- **Teachers and class representatives** answering "can I still miss a lab?" quickly for a whole class.
- **Training courses and apprenticeships** that require a share of sessions for a certificate. The same maths works for any "at least p% of sessions" rule.

## Common mistakes

- **Counting only classes you attended as "held".** Held includes every class that took place, attended or not.
- **Planning absences from the overall total.** Most rules apply per subject; one weak subject can block an exam even when the total looks fine.
- **Forgetting that the term goes on.** The can-miss number assumes you attend nothing in between. Attend more and it grows.
- **Rounding 74.6% up to 75%.** Many institutions do not round. Aim to be safely above the line.
- **Assuming medical or approved leave counts.** Some places add it back, others do not. Check your institution's rule.

## Questions people ask

**Do I need the exact number of classes held?** Yes, as close as you can. Being off by two or three classes in the total can turn "can miss 1" into "need 4". Many colleges post the official count; use theirs.

**Why does being 1 class short need 4 classes?** At 75%, each class attended raises the count by one but also raises the total by one, so it only closes a quarter of a class of the gap.

**Is it easier to recover early or late in the term?** The number of classes needed depends only on how far below the target you are in classes, not on the date. But late in the term there may not be enough classes left, so check the classes remaining before relying on a catch-up.
