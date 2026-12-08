---
name: Habit tracker
num: 3276
shelf: everyday
code: T1257
section: lists-habits
title: "Habit tracker: tick off habits each day, see streaks and print a month sheet"
summary: "Add the habits you want to build, tick each day, and see your current and best streaks on a month grid. Print a month sheet. Your data stays in the tab unless you choose to keep it."
status: live
ads: false
order: 3276
icon: check
works: offline
updated: 2026-12-05
related: [planner, task-board, grocery-list-maker, bill-calendar, reward-chart, life-in-weeks]
sources:
  - "Streak rules are fibub's own: a streak counts days in a row ending today, or yesterday if today is still open."
flow:
  - { icon: pencil, label: "Add habits" }
  - { icon: check, label: "Tick days" }
  - { icon: chart, label: "Streaks" }
  - { icon: file, label: "Print" }
---

## What it does

A habit tracker is a grid: habits down the side, days of the month across the top, and a tick for each day you did it. Add up to 30 habits, tick today's box (past days too, never future ones), and the tracker works out your current streak, your best streak and how many days you ticked this month. A line under the grid shows the share of possible ticks you have done so far.

Streaks reward doing a little every day, and a missed day shows plainly on the grid so you can start again without fuss. You can print the month as a paper sheet, either with your ticks or blank to fill in by hand on the fridge. For one-off jobs use the [[todo-list]], to lay out your week the [[planner]], and for bills on a calendar the [[bill-calendar]].

## How to use it

1. Type a habit and press **Add habit**. Two examples are there to start; remove them if you wish.
2. Tick a box for each day you did the habit. Tick again to undo.
3. Use the arrows to move to another month.
4. Press **Print month sheet** or **Print blank sheet**.
5. To keep your habits next visit, tick **Keep on this device**. Use **Export JSON** to back them up and **Import JSON** to restore.

## What each setting does

- **Streak**: days in a row ending today. If today is not ticked yet, yesterday still counts, so the day is not lost until it is over.
- **Best**: your longest run ever.
- **Keep on this device**: off at first. Off means everything is gone when you close the tab. On saves a copy in this browser only; it is never sent anywhere.
- **Clear everything**: deletes the habits, the ticks and the saved copy.

## Worked example

You add "Read 10 pages" and tick the 3rd, 4th and 5th of the month. On the 5th the streak is 3 days, best 3. You miss the 6th and tick the 7th: the streak shows 1 day now, best 3. By the 30th, if you ticked 20 days out of 30, the month line reads about 67 percent.

## FAQs

**Where is my data?** In this tab only unless you tick Keep on this device. Then it sits in this browser on this device.

**Can I move to a new phone?** Yes. Export JSON, send the file to yourself, and Import JSON on the other device.

**Why can I not tick tomorrow?** Future days are locked so a streak means something.

**Can I rename a habit?** Remove it and add it again with the new name; its ticks will be lost, so export first if you want a copy.
