---
name: Subscription tracker
num: 3189
shelf: money
code: T1170
section: budgeting
title: "Subscription tracker: list every subscription and what it costs"
summary: "List your subscriptions with cost, billing cycle, renewal date and category. See the monthly and yearly totals, the saving if you cut some, and what renews soon. Import or export CSV. Nothing is kept unless you tick the box."
status: live
ads: false
order: 3189
icon: calendar
works: offline
updated: 2026-12-05
related: [bill-calendar, budget-calculator, statement-analyser, savings-goal, warranty-tracker, phone-plan-compare]
sources:
  - "Fibub's own arithmetic: a weekly charge counts as 52 a year, a monthly charge as 12, a yearly charge as 1; a month is a year ÷ 12. Renewal dates roll forward by the billing cycle from the date you enter (a month-end date uses the last day of shorter months)."
flow:
  - { icon: pencil, label: "Add" }
  - { icon: calculator, label: "Totals" }
  - { icon: scissors, label: "Cut" }
  - { icon: calendar, label: "Renewals" }
---

## What it does

Small subscriptions add up quietly. This tracker keeps a list of everything you pay for on repeat, turns weekly, monthly and yearly charges into one monthly and one yearly total, lets you mark each one Keep or Cut and shows what cutting would save. It also lists the renewals coming up in the next 7, 30 or 90 days, so a yearly charge does not surprise you.

Because it is money data, nothing is saved by default: the list lives only in this tab until you tick "Remember my list on this device", which keeps it in your browser (never sent anywhere) with a Clear button. You can also download the list as a CSV or import one. To see the bills in a calendar, use [[bill-calendar]]; to spot subscriptions in a bank statement, try [[statement-analyser]]; to fit them into a plan, open [[budget-calculator]].

## How to use it

1. The page opens with five example subscriptions. Press "Empty the list" or just add your first one; the examples go away.
2. Type the name, cost, how often it is charged, a renewal date and a category, choose Keep or Cut and press "Add it".
3. Read the monthly total, the yearly total and the saving from the ones marked Cut. Open "Totals by category" to see where the money goes.
4. Check "Renewing soon" and change how far ahead to look. Tap "Mark to cut" or "Mark to keep" on any row.
5. Under "Import or export CSV" download your list or paste or choose a CSV file with columns name, cost, cycle, renewal date, category and plan.

## What each setting does

- **Charged**: every week, month or year. Weekly costs are multiplied by 52 and divided by 12 to get a monthly figure.
- **A renewal date**: any date the charge happened or will happen; the next renewal is worked out from it.
- **Keep or Cut**: Cut marks the ones you want to drop; their total is the saving.
- **Remember my list**: off by default; stores the list in this browser only.

## Worked example

With the examples: video 15.99 a month, music 10.99 a month, cloud storage 99.99 a year, gym 40 a month and a news site 3.50 a week. Monthly: 15.99 + 10.99 + 40 + 99.99 ÷ 12 + 3.50 × 52 ÷ 12 = 90.48. Yearly: 191.88 + 131.88 + 480 + 99.99 + 182 = 1,085.75. If the music app is marked Cut, you save 10.99 a month, 131.88 a year, leaving 79.49 a month.

## FAQs

**Is my list uploaded?** No. It is never sent anywhere; the CSV import reads the file in your browser.

**Why are the examples there?** So the totals are visible straight away. Empty the list or add your own and they go.

**What date format does the CSV use?** YYYY-MM-DD, for example 2026-12-20. Rows it cannot read are skipped and counted.

**Does it send reminders?** No, it only lists upcoming renewals when the page is open.
