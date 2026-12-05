---
name: Gift budget planner
num: 3284
shelf: money
code: T1265
section: budgeting
title: "Gift budget planner: track who you are buying for and what you have spent"
summary: "List the people you are buying gifts for, give each a budget, note ideas and status, and see total spent against your overall gift budget. Download as CSV. Kept on your device only if you tick the box."
status: live
ads: false
order: 3284
icon: wallet
works: offline
updated: 2026-12-05
related: [budget-calculator, sinking-funds-planner, trip-splitter, cost-per-use-calculator]
sources:
  - "No outside data: this is simple arithmetic on the numbers you type (budget, spent, overall budget). Nothing is looked up. Saving to this browser (localStorage) is off until you tick the box."
flow:
  - { icon: pencil, label: "Add people" }
  - { icon: wallet, label: "Budgets" }
  - { icon: check, label: "Track" }
  - { icon: download, label: "CSV" }
---

## What it does

This planner is a simple list for gift shopping. Add each person, give them a budget, jot down a gift idea, and mark how far along it is (idea, to buy, bought, wrapped, given). As you type what you have spent, it adds everything up and compares it with your overall gift budget, so you can see early if you are heading over. People who go over their own budget are flagged.

Because this is money data, nothing is saved unless you tick "Keep on this device". Then your list stays in this browser only and never leaves your device. You can clear it at any time. To plan a wider monthly budget try [[budget-calculator]]; to save up for a season in advance, use [[sinking-funds-planner]].

## How to use it

1. Type your overall gift budget at the top.
2. Press "Add person" for each recipient and fill in the name, budget, what you have spent so far, an idea and the status.
3. Watch the totals update. Download a CSV to open in a spreadsheet or to print.
4. Tick "Keep on this device" only if you want it there next time. "Clear all" removes the list and the saved copy.

## What each setting does

- **Overall budget**: the total you want to spend on gifts in all.
- **Budget and spent** (per person): the plan and the actual amount so far.
- **Status**: where each gift is; the totals count the amount in "spent", whatever the status.
- **Keep on this device**: off by default. When on, the list is saved in this browser only.

## Worked example

Overall budget 150. Mum: budget 50, spent 42. Dad: budget 40, spent 0. A friend: budget 25, spent 25. The planned total is 115, so 35 of the overall budget is not yet given to anyone. Spent so far is 67, leaving 83 of the overall budget. If Dad's gift costs 55 it goes 15 over his budget and the planner flags it.

## FAQs

**Is my list uploaded?** No. It stays in your browser, and is only saved if you tick the box.

**Which currency?** Any; type plain numbers.

**Can I import a CSV?** Not yet; export is for your own records.
