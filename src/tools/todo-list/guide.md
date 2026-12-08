---
name: To-do list
num: 3277
shelf: everyday
code: T1258
section: lists-habits
title: "To-do list: tasks with priority, due dates and tags, a done list and print"
summary: "Keep a simple to-do list with priority, due date and tags. Sort and filter, see overdue tasks, tick things off into a done list, and print it. Stays in your tab unless you keep it."
status: live
ads: false
order: 3277
icon: check
works: offline
updated: 2026-12-05
related: [planner, task-board, habit-tracker, grocery-list-maker, eisenhower-matrix]
sources:
  - "Sort rules are fibub's own and shown on the page."
flow:
  - { icon: pencil, label: "Add tasks" }
  - { icon: sliders, label: "Sort, filter" }
  - { icon: check, label: "Tick off" }
  - { icon: file, label: "Print" }
---

## What it does

This is a plain to-do list for one person. Each task has a name, a priority (high, medium or low), an optional due date and optional tags such as home or work. Sort the list by due date, priority, newest or A to Z, filter by priority or tag, and see overdue tasks marked in red. Tick a task and it moves to the Done list, which you can fold away. Print the list for the fridge or the desk, or copy it as text to paste into a message.

It is deliberately simple: no accounts and no syncing, so nothing about you is stored anywhere. By default the list lives in this tab only; a box lets you keep it in this browser, and you can export it as a file. For a team that must share out a day's jobs fairly, use the [[task-board|daily task board]], which is built for shifts and people, not for one person's list. To plan a whole week the [[planner]] fits, and the [[habit-tracker]] suits things you repeat every day.

## How to use it

1. Type the task, choose a priority, add a due date and tags if you like, and press **Add task**.
2. Pick **Sort by** and the priority or tag filters to see what matters.
3. Tick the box to mark a task done; untick it in the Done list to bring it back.
4. **Print list** prints what you see; **Copy list** copies it as text.
5. Tick **Keep on this device** to have it next time, or use **Export JSON** and **Import JSON**.

## What each setting does

- **Priority sort**: high first, then by due date within each level.
- **Due date sort**: soonest first; tasks without a date go last.
- **Tags**: type words separated by commas; a leading # is fine. Use the tag filter to see one group.
- **Overdue**: a task not done with a due date before today.
- **Clear everything**: removes every task and the saved copy.

## Worked example

You add "Pay rent" (high, due yesterday, tags home and bills), "Buy milk" (low) and "Call mum" (medium, due in a month). The header reads "3 open, 1 overdue, 0 done". Sort by priority gives Pay rent, Call mum, Buy milk. Filter by the home tag and you see Pay rent and any other home tasks. Tick Pay rent and it moves to Done: "2 open, 1 done".

## FAQs

**Will I lose my list if I close the tab?** Yes, unless you tick Keep on this device or export it first. This is on purpose, so nothing is stored without your say.

**Is anything sent anywhere?** No. It works offline once loaded.

**Can I edit a task?** Remove it and add it again with the changes.

**How many tasks can it hold?** Up to 500.
