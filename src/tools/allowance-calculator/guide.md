---
name: Allowance calculator
num: 4030
shelf: money
code: T1730
section: budgeting
title: "Allowance calculator: how much pocket money by age, with chores and savings"
summary: "Work out kids' pocket money by age, add a chores bonus, split it into spend, save and give, and see the date a savings goal is reached."
status: live
ads: false
order: 4030
icon: sliders
works: offline
updated: 2026-12-08
related: [savings-goal, budget-calculator, compound-interest]
sources:
  - "Standard arithmetic, no outside rates. The age rule (an amount per year of age each week, popularly one unit of money per year) is a family rule of thumb, not an official or legal rate, and the amount is editable. Not confirmed against a published survey (checked 2026-12-08)."
  - "The spend, save and give split (default 50, 40, 10) is a common teaching idea, not a rule. A month is counted as 52 divided by 12 weeks."
flow:
  - { icon: calendar, label: "Age" }
  - { icon: coin, label: "Chores" }
  - { icon: piggy, label: "Split" }
  - { icon: target, label: "Goal date" }
---

## What it does

This calculator suggests pocket money from your child's age, adds a bonus for paid chores, splits each payment into spend, save and give, and works out the date a savings goal will be reached. It uses one simple, popular rule: a set amount for each year of age, per week. There is no official rate, so you can change the amount to suit your family and your currency.

Nothing is stored and nothing leaves your device. To plan the wider household money, use the [[budget-calculator]]; to see how a goal grows with regular saving, try the [[savings-goal]] tool; and for money left in a bank for years, the [[compound-interest]] calculator.

## How to use it

1. Type the child's age and the amount per year of age each week (1 by default).
2. Choose how often you pay: every week, every two weeks or every month.
3. Add paid chores: how many a week and what each pays.
4. Set the spend, save and give percentages (they must add up to 100).
5. Type a goal (name, cost, how much is already saved) and a start date. The result shows how many weeks it takes and the date.

## What each setting does

- **Amount per year of age**: weekly base pay is age times this.
- **Paid chores**: extras above everyday jobs. Chores times pay is added to the week.
- **Paid how often**: the weekly total is multiplied up for two weeks or a month (52 ÷ 12 weeks).
- **Spend, save, give**: how each payment is divided. Only the save part goes towards the goal.
- **Starting from**: the date counting begins, today by default.

## Worked example

A 9-year-old with a base of 1 per year of age gets 9 a week. Three paid chores at 0.5 add 1.5, so 10.5 a week, or 45.5 a month. Split 50, 40 and 10, each weekly payment is 5.25 to spend, 4.20 to save and 1.05 to give. Saving for a 120 bike with 10 already saved leaves 110 to go. At 4.20 a week that is 26.2 weeks, rounded up to 27. Counting from 8 December 2026, the bike is reached around 15 June 2027.

## FAQs

**How much pocket money is right?** There is no correct amount. It depends on what the child is expected to buy, what you can afford and your local prices. The age rule is just a starting point.

**Should chores be paid?** Some families pay only for extra jobs and treat everyday help as part of family life. The bonus box is optional: set chores to 0 to leave it out.

**What if the percentages do not add up to 100?** The page tells you by how much and waits until they do.
