---
name: RACI matrix maker
num: 3257
shelf: documents
code: T1238
section: templates
title: "RACI matrix maker: free RACI chart template with checks"
summary: "Build a RACI chart for your project: list tasks and people, tap a cell to cycle R, A, C or I, and see at once if a task has no owner. Download as CSV, image or PDF."
seoTitle: "RACI matrix maker: free online RACI chart"
status: live
ads: false
order: 3257
icon: table
works: offline
updated: 2026-12-05
related: [gantt-chart, project-scheduler, task-board, planner, kpi-dashboard]
sources:
  - "RACI means Responsible, Accountable, Consulted, Informed. The 'exactly one A per task, at least one R' rule is the usual project-management convention (for example the PMBOK Guide's responsibility assignment matrix). It is a team convention, not a law; use what your organisation agrees. Checked 2026-12-05."
  - "The power/interest grid (keep satisfied, manage closely, monitor, keep informed) is Mendelow's stakeholder matrix, a common management teaching tool. The score of 3 or more out of 5 counts as high here; that cut is fibub's choice. Check the official source your course or employer uses."
flow:
  - { icon: pencil, label: "List" }
  - { icon: pointer, label: "Tap R A C I" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "Save" }
---

## What it does

A RACI matrix says who does what on a project. Each task is a row, each person a column, and each cell holds one letter: **R** (Responsible, does the work), **A** (Accountable, the one person who signs it off), **C** (Consulted, asked before) or **I** (Informed, told after). Tap a cell to go through the letters, and the page checks your chart as you go.

The checks catch the two usual mistakes: a task with no Accountable person (nobody owns it) and a task with two or more (everybody thinks the other one does). It also flags tasks where nobody is Responsible. An optional stakeholder grid places people by power and interest so you know whom to manage closely. Nothing leaves your browser. Once the chart is ready, plan dates in the [[gantt-chart]] and track the work on the [[task-board]].

## How to use it

1. Type your task names down the left and people across the top. Use Add task and Add person for more; the cross removes one.
2. Tap a cell. It goes blank, R, A, A/R, C, I and back to blank. A/R means the same person does the work and signs it off.
3. Read the checks under the grid. Fix every red line.
4. Open "Stakeholder power and interest" if you want the second grid; score each person 1 to 5.
5. Download CSV for a spreadsheet, or Image, PDF or Word to share.

## What each setting does

- **A/R**: one person is both Accountable and Responsible. It counts for both rules.
- **Checks**: exactly one A per task, at least one R per task. Blank rows are flagged too.
- **Letters per person**: a small table counts each person's R, A, C and I, so you can see who is overloaded.
- **Stakeholder grid**: power 1 to 5 (can they affect the project) and interest 1 to 5 (do they care). 3 and above counts as high.

## Worked example

Three tasks and three people: Write spec (Asha A/R, Ben C, Chen I), Build (Asha A, Ben R, Chen I), Launch (Asha C, Ben R, Chen A). Every task has one A and at least one R, so the chart is clean. In total Asha holds R 1, A 2 and C 1, and Ben holds R 2 and C 1. If you change Build so Ben is also A, the page says "Build has 2 Accountable people".

## FAQs

**Can a task have two A letters?** The convention says no: if two people are accountable, nobody is. Split the task instead.

**Can one person be R and A?** Yes, with the A/R cell. For small teams that is normal.

**Is my chart saved?** No. It stays in this tab until you close it. Download the CSV to keep it.

**What does the stakeholder grid add?** RACI covers who works on tasks. The grid covers people who do not, such as a client or a regulator.
