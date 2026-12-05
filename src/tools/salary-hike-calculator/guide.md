---
name: Salary hike calculator
num: 3181
shelf: money
code: T1162
section: pay
title: "Salary hike calculator: raise %, new salary and real raise after inflation"
summary: "Type a raise in percent or a new salary to see old and new pay a month and a year, the real raise after inflation, and the raise you need to reach a target salary."
status: live
ads: false
order: 3181
icon: sliders
works: offline
updated: 2026-12-05
related: [hourly-salary, job-offer-compare, inflation-calculator, india-income-tax]
sources:
  - "The formulas are plain arithmetic: new = old x (1 + raise), real raise = (1 + raise) / (1 + inflation) - 1. Tax is not included; check the official source of your country for tax rules."
flow:
  - { icon: percent, label: "Raise" }
  - { icon: calculator, label: "Old vs new" }
  - { icon: check, label: "Real raise" }
---

## What it does

A salary hike calculator turns "I was offered 8 percent" into money you can picture. Type your current pay and either the raise in percent or the new salary: the other box fills itself, and you see old and new pay by the month and by the year, and how much more lands each month before tax.

It also asks the question people forget: did the raise beat inflation? A raise of 8 percent in a year when prices rose 5 percent is a real raise of only about 2.9 percent. And if you have a number in mind, type it as your target and the page tells you the raise you need to get there. For the take-home side, use the [[india-income-tax]] or [[us-paycheck]] tools, and to compare two offers use [[job-offer-compare]].

## How to use it

1. Pick your currency and whether you type a monthly or a yearly salary.
2. Type your current salary.
3. Type the raise in percent, or the new salary.
4. Add the inflation you expect for the year (use the [[inflation-calculator]] for a real figure).
5. Optionally type the salary you are aiming for.
6. Press Copy result to paste the numbers into a message or a note.

## What each setting does

- **Raise (%)**: how much your pay goes up. A negative number works for a pay cut.
- **New salary**: the other way to say the same thing. Typing here changes the percent.
- **Inflation a year**: used only to work out the real raise and the raise that keeps your buying power.
- **Salary I am aiming for**: shows the percent you would need from today's pay, and what is still missing after this raise.

## Worked example

Current salary 60,000 a year, raise 8 percent: the new salary is 64,800 (5,400 a month instead of 5,000, so 400 more a month). With 5 percent inflation the real raise is 1.08 / 1.05 - 1 = 2.86 percent. To reach 75,000 you need 25 percent from today's pay; after this raise you are still 15.7 percent short.

## FAQs

**Is this the amount I will receive?** No. It is before tax and deductions. Tax, pension and benefits differ by country and by how much you earn, so use a tax tool for your country and check the official source.

**Why is my real raise smaller than my raise?** Because prices also went up. The real raise compares what your pay buys now with what it bought before, using (1 + raise) divided by (1 + inflation).

**Does a monthly or yearly figure change the percent?** No. Twelve times the monthly pay is the yearly pay, and the percent is the same either way.

**What is a good raise?** It depends on your job, place and the year. A raise at least equal to inflation keeps your buying power; anything above it is a real gain.
