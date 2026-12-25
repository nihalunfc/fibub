---
name: Sinking funds
num: 3191
shelf: money
code: T1172
section: budgeting
title: "Sinking funds planner: save monthly for car insurance, gifts and holidays"
summary: "Plan sinking funds for costs you know are coming: car insurance, gifts, holidays, repairs. Enter the amount and due date for each goal to get the monthly amount, progress, a catch-up figure if you are behind, and a CSV."
status: live
ads: false
order: 3191
icon: piggy
works: offline
updated: 2026-12-05
related: [savings-goal, budget-calculator, bill-calendar, compound-interest, subscription-tracker]
sources:
  - "Fibub's own arithmetic: monthly amount = (amount needed − saved) ÷ months left, where a part month counts as a whole one. Behind = amount needed × share of the time passed (start date to due date) − saved. Interest on the savings is ignored."
flow:
  - { icon: flag, label: "Goals" }
  - { icon: calendar, label: "Due dates" }
  - { icon: calculator, label: "Monthly" }
  - { icon: chart, label: "Progress" }
---

## What it does

A sinking fund is money you put aside a little at a time for a cost you know is coming: car insurance in the spring, gifts in December, a holiday in summer, the repair that always turns up. This planner takes each goal's amount and due date and tells you how much to set aside every month, then adds them up so you see the total monthly amount for all your goals.

Progress bars show how far each goal has come. If you give a start date and your savings are behind an even build-up, it shows how far behind and how much the monthly amount goes up to catch up. Nothing you type leaves your browser, and the list is kept only if you tick the box. For one big target with interest, use [[savings-goal]]; to line the monthly total up with your income, try [[budget-calculator]]; to see due dates in a calendar, open [[bill-calendar]].

## How to use it

1. The page starts with three examples. Press "Empty the list" or add your first goal and they go.
2. Add a goal: what it is for, the amount needed, what you have saved so far, the due date and, if you like, the date you started saving.
3. Read the total monthly amount at the top and each goal's own line. Change a goal's "Saved so far" when you put money in.
4. Download the goals as a CSV or copy the summary. Tick "Remember my goals" only if you want them kept in this browser.

## What each setting does

- **Amount needed and saved so far**: the gap between them is what is left to find.
- **Due date**: months left are counted from today; a part month counts as one.
- **Started saving**: lets the planner compare your savings with an even build-up. Leave empty to skip that.
- **Remember my goals**: off by default; stored on this device only, with a Clear button.

## Worked example

Car insurance is 1,200, due in 3 months, with 300 saved: (1,200 − 300) ÷ 3 = 300 a month. If you started saving 3 months ago (6 months in total), the original plan was 1,200 ÷ 6 = 200 a month, and at the halfway point you should have about 600, so you are about 300 behind and catching up adds 100 a month. A goal that is already fully funded needs 0, and a goal past its date shows the whole amount still needed.

## FAQs

**What if a goal is due this month?** It counts as 1 month left, so the whole remaining amount is due now.

**Does interest count?** No. The plan ignores interest on the savings, which makes the monthly amount slightly generous.

**Where should the money sit?** Many people keep a separate savings account for it; that is a personal choice, not part of this tool.

**Can I use any currency?** Yes. Amounts are just numbers.
