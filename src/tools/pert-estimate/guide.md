---
name: PERT estimate
num: 3525
shelf: money
code: T1425
section: small-business
title: "PERT estimate: three-point task estimates and chance of hitting a deadline"
summary: "Give a best, usual and worst time for each task and get the expected time, spread, project total and the chance of finishing by a deadline, with P50, P80 and P90 dates."
status: live
ads: false
order: 3525
icon: sigma
works: offline
updated: 2026-12-07
related: [project-scheduler, gantt-chart, task-board]
sources:
  - "PERT three-point estimate: expected = (O + 4M + P) / 6, standard deviation = (P - O) / 6, from the 1958 US Navy Polaris programme and common in project-management guides. Triangular: mean = (O + M + P) / 3. Project variance is the sum of task variances for tasks in a chain; the deadline chance uses the normal curve. Checked 2026-12-07."
flow:
  - { icon: pencil, label: "3 times" }
  - { icon: sigma, label: "Expected" }
  - { icon: calendar, label: "Deadline" }
  - { icon: percent, label: "Chance" }
---

## What it does

Asking for one number ("how long will it take?") hides the risk. A three-point estimate asks for a best case, a usual case and a bad case, and PERT turns them into an expected time and a spread. The tool does this for every task, adds up the project, and tells you how likely you are to finish by your deadline.

You also get P50, P80 and P90 times. P50 is the middle (half the time you finish sooner), P80 means you are on time 4 times out of 5, and P90 means 9 times out of 10. Many teams promise P80. Once you have a total, lay the tasks out with [[project-scheduler]] or [[gantt-chart]] and track them on a [[task-board]].

## How to use it

1. Pick PERT or triangular, and type the unit of time (days, hours, weeks).
2. For each task fill in optimistic, most likely and pessimistic. Use Add a task for more rows.
3. Read the expected total and the P50, P80 and P90 times.
4. Type your deadline to see the chance of making it. Use Copy results to share.

## What each setting does

- **PERT**: the most likely time counts four times, so the expected time stays near your usual case.
- **Triangular**: the three times count the same, which pulls the expected time toward a long bad case.
- **Std dev**: how uncertain the task is. A wide gap between best and worst gives a big number.
- **Deadline**: the total time you have for the whole chain of tasks.

## Worked example

Design: 2, 5 and 14 days. PERT gives (2 + 20 + 14) / 6 = 6 days, with standard deviation (14 - 2) / 6 = 2. Build: 4, 6 and 8 days gives 6 days and sd 0.67. Done one after the other the total is 12 days, and the sd is the square root of (4 + 0.44), about 2.11. With 14 days available the chance of finishing in time is about 83%. P80 is about 13.8 days.

## FAQs

**Why not just add the worst cases?** Everything going wrong at once is very unlikely, so that total is far too cautious. Adding variances gives a fairer spread.

**What if tasks run at the same time?** This tool treats tasks as a single chain. For parallel work, estimate only the tasks on the longest path.

**Is the normal curve accurate?** It is a good rule of thumb for projects with several tasks. For one very skewed task it is rough.

**Why does a row turn red?** The three times must go from small to large: optimistic, then most likely, then pessimistic.
