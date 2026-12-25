---
name: Gradebook
num: 3750
shelf: everyday
code: T1550
section: grades
title: "Gradebook: free online gradebook with weighted categories and letter grades"
summary: "A simple class gradebook: students and assignments, weighted categories, drop-lowest, an editable letter-grade scale, class averages and CSV import and export. Nothing is saved unless you tick the box."
status: live
ads: false
order: 3750
icon: table
works: offline
updated: 2026-12-08
related: [weighted-grade-calculator, grade-scale, final-grade-calculator, rubric-grade-calculator, gpa-converter]
sources:
  - "Weighted average and drop-lowest are standard teaching practice; the letter cut-offs (90, 80, 70, 60) are a common default you can change. Check your school or district policy for its own scale and rounding."
flow:
  - { icon: table, label: "Set" }
  - { icon: table, label: "Scores" }
  - { icon: download, label: "CSV" }
---

## What it does

A gradebook for one class that runs in your browser. Set up categories with weights (for example Homework 20%, Quizzes 30%, Exams 50%), list your assignments with their points, add students and type scores into the grid. Each student's category percentages, overall percentage and letter grade update as you type, and the class average, highest, lowest and number of each letter appear underneath.

A category can drop its lowest scores, the letter scale is yours to edit, and the whole book exports to CSV for a spreadsheet and imports back. Blank means "not graded yet" and is skipped, so a missing quiz does not count as zero. For one student's what-if, use the [[weighted-grade-calculator]] or the [[final-grade-calculator]]; to turn the letters into points see the [[gpa-converter]].

## How to use it

1. Set the categories and weights, and how many lowest scores each drops.
2. Add assignments, choose each one's category and the points it is out of.
3. Add students (paste a list of names) and type scores. A red box means the score is above the maximum.
4. Edit the letter scale if yours differs, then download the CSV or print.

## What each setting does

- **Weight %**: the category's share of the final grade. If weights do not add up to 100 they are scaled, and the page tells you.
- **Drop lowest**: ignores the lowest scores in that category, ranked by percentage. It always keeps at least one score.
- **Letter grades**: each line is the lowest percentage and the letter, like "90 A". Add lines for A- or B+ if you use them; there must be a line starting at 0.
- **Keep this gradebook on this device**: unticked by default. When ticked the book is stored in this browser only, never sent anywhere; **Clear saved gradebook** deletes it.

## Worked example

Ava has homework 10, 9 and 2 out of 10 each, one quiz 18 out of 20 and a midterm 88 out of 100. Homework drops the lowest (2), leaving 19 of 20 = 95%. Quiz = 90%, exam = 88%. With weights 20, 30 and 50: 0.2 x 95 + 0.3 x 90 + 0.5 x 88 = 19 + 27 + 44 = 90%, which is an A on the default scale. Without dropping the lowest homework, homework is 21 of 30 = 70% and the overall falls to 85%.

## FAQs

**What CSV format does it read?** The one it writes: the first column is the student, then one column per assignment, with optional "Category" and "Max points" rows under the headings. Plain exports with just names and scores also work (max 100, first category).

**Is student data stored?** Only if you tick the keep box, and only on this device. Use a private computer. Nothing is uploaded.

**Does it follow my school's rounding?** It shows one decimal and compares the exact value to the cut-offs. Check your school's policy.
