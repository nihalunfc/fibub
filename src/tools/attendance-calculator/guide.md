---
name: Attendance calculator
num: 3266
shelf: everyday
code: T1247
section: grades
title: "Attendance calculator: attendance percentage and how many classes you can miss"
summary: "Enter the classes you attended and the total held to get your attendance percentage, how many classes you can still miss and stay above your target (75% to start), or how many in a row you need to get back up."
status: live
ads: false
order: 3266
icon: percent
works: offline
updated: 2026-12-05
related: [final-grade-calculator, weighted-grade-calculator, planner, date-calculator]
flow:
  - { icon: pencil, label: "Enter counts" }
  - { icon: percent, label: "See your %" }
  - { icon: check, label: "Can miss?" }
  - { icon: copy, label: "Copy it" }
---

## What it does

Many schools and colleges ask for a minimum attendance, often 75% or 80%, before you can sit an exam. This calculator takes the number of classes you attended and the number held so far, and shows your attendance percentage. If you are above your target it tells you how many more classes you can miss and still stay above it. If you are below, it tells you how many classes in a row you must attend to get back to the target.

You can add one row for each subject, so you see them side by side, plus a total for all subjects together. Change the target to match your own school or college rules. Nothing you type leaves your device. When you plan study around your marks, try the [[final-grade-calculator]] or the [[weighted-grade-calculator]], and use the [[planner]] to place the classes you cannot skip.

## How to use it

1. Type a subject name (optional), the classes you attended and the total classes held so far.
2. Check the target. It starts at 75%; change it to your own rule.
3. Read the answer under each row: your percentage, then "can miss" or "need to attend".
4. Press "Add subject" for more rows, or the cross to remove one.
5. Press "Copy result" to paste the table into a message, or "Download CSV" for a spreadsheet.

## What each setting does

- **Attended**: classes you were present for.
- **Total held**: all classes held so far, including the ones you missed. It cannot be smaller than attended.
- **Target**: the lowest attendance you must keep, as a percentage.
- **Can miss**: the most classes you can skip from now, with no attending in between, and still end at or above the target.
- **Need to attend**: the number of classes you must attend in a row, with no misses, to reach the target.

## Worked example

You attended 33 of 40 classes. That is 33 / 40 = 82.5%. With a 75% target you can miss 4 more classes: after that you would have 33 out of 44, which is exactly 75%. A fifth miss would drop you to 73.3%. Now say you attended 28 of 40 (70%). To reach 75% you need 8 classes in a row: 36 out of 48 is exactly 75%.

## FAQs

**Does it count classes that have not happened yet?** No. It works with classes held so far. If you know the number of classes left in the term, add it to the total and your attended count to see the best you can finish with.

**Why does it say I can miss 0 when I am at 75% exactly?** Because one more miss would put you under 75%. The number is the most you can miss and still stay at or above the target.

**Can I use a target of 100%?** Yes, but then no class can be missed, and if you have already missed one the target can never be reached, so the tool says so.

**Is this the official rule of my school?** No. Rules differ by school, board and university, and some count medical leave. Check your own rules with your school.
