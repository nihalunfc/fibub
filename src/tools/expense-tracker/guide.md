---
name: Expense tracker
num: 3597
shelf: money
code: T1497
section: budgeting
title: "Expense tracker: log daily spending by category with monthly totals and budgets"
seoTitle: "Expense tracker: free daily spending log with CSV"
summary: "Log what you spend each day, group it by category, see a bar chart and total for each month, set budgets with over-budget warnings, and import or export a CSV. Nothing is saved unless you ask."
status: live
ads: false
order: 3597
icon: wallet
works: offline
updated: 2026-12-07
related: [budget-calculator, subscription-tracker, net-worth, petty-cash-log, daily-delivery-bill]
sources:
  - "Totals are added in whole cents so sums such as 0.10 + 0.20 come out exactly. The CSV follows RFC 4180 quoting (IETF, checked 2026-12-07). Cells starting with = + - or @ get a leading apostrophe on export so spreadsheets do not run them as formulas."
flow:
  - { icon: pencil, label: "Add" }
  - { icon: chart, label: "Month" }
  - { icon: target, label: "Budgets" }
  - { icon: download, label: "CSV" }
---

## What it does

This is a simple spending diary. Each expense has a date, an amount, a category, a note and how you paid. The month view adds them up per category with a bar chart, and you can give any category a monthly budget to be warned when you go over it.

Your numbers stay in this page. They are not saved anywhere unless you tick "Keep on this device", and even then they live only in this browser. For planning ahead use the [[budget-calculator]], to find recurring costs use the [[subscription-tracker]], and for the bigger picture try [[net-worth]].

## How to use it

1. Pick the date, type the amount, choose a category and how you paid, add a note if you like, and press Add expense (or Enter in the amount box).
2. Choose the month to see its total and the bar for each category. A black tick on a bar marks that category's budget.
3. Under Categories and monthly budgets, rename the categories (separate them with commas) and type a budget for any you want to watch.
4. Use Search and the filters to find an expense. Delete removes one.
5. Press Download CSV to keep a copy, or Import CSV to bring one in.

## What each setting does

- **Keep on this device**: off by default. Ticked, your data is saved in this browser only, so it is there next visit. Unticked, the saved copy is deleted.
- **Clear all**: deletes everything on the page and any saved copy.
- **Show all months**: the list shows every month instead of the chosen one.
- **Budget per category**: at 80% of the budget you get a heads-up; over it you get a red warning and the bar turns red.
- **Warning on closing**: if you have expenses that are not kept or downloaded, the browser asks before you close the tab.

## Worked example

In December you add 12.50 for lunch, 0.10 and 0.20 for sweets (all Food) and 40.00 for a bus pass (Transport). The month total is 52.80, Food is 12.80 and Transport 40.00. With a Food budget of 10 you see "Food is over budget by 2.80". With a Transport budget of 50 you see that it is at 80%, with 10.00 left.

## FAQs

**Is my spending uploaded?** No. Everything happens in your browser and nothing is sent anywhere.

**Why did my data disappear?** It is only kept if you tick "Keep on this device". Otherwise it lasts until the tab closes, so download a CSV to be safe.

**What CSV columns does it use?** Date (2026-12-31), Amount, Category, Note, Payment method. A header row is optional, and rows it cannot read are skipped and listed.

**Which currency is it?** Any. It adds the numbers you type and does not convert between currencies.
