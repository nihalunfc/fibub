---
name: Shift differential calculator
num: 4334
shelf: money
code: T2034
section: pay
title: "Shift differential calculator: night, weekend and holiday pay"
summary: "Add night, weekend and holiday differentials (flat or percent) to your hourly rate, put overtime on top, and see your weekly pay and effective hourly rate."
seoTitle: "Shift differential calculator: night, weekend pay"
status: live
ads: false
order: 4334
icon: clock
works: offline
updated: 2026-12-08
related: [overtime-calculator, hourly-salary, ontario-overtime-calculator, timesheet]
sources:
  - "Plain arithmetic on the numbers you type; no outside rates. How shift extras and overtime combine depends on your country, contract and union agreement. Not re-opened on 2026-12-08: US Department of Labor guidance on the overtime \"regular rate\" and your province's or country's employment standards. Check the official source."
flow:
  - { icon: coin, label: "Base rate" }
  - { icon: clock, label: "Hours" }
  - { icon: percent, label: "Extras" }
  - { icon: check, label: "Weekly pay" }
---

## What it does

Many jobs pay more for hours that are unpopular: nights, weekends and public holidays. That extra is called a shift differential. It can be a flat amount per hour (for example $2.50 more at night) or a percent of your base rate (for example 10% more on weekends, 100% on a holiday for double pay). This tool takes your base rate and the hours you work of each kind in a week, adds the extras, then puts overtime on top, and shows your weekly pay and the effective hourly rate you really earn.

If you only need the overtime rules for a place, use the [[overtime-calculator]]. To turn the weekly figure into a monthly or yearly one, see [[hourly-salary]], and to log the hours day by day, the [[timesheet]].

## How to use it

1. Pick your currency and type your base hourly rate.
2. Type the hours of the week at each kind of shift: day, night, weekend and holiday.
3. For each extra, type the amount and choose flat per hour or percent of the base rate.
4. Set when overtime starts (hours a week) and the multiplier, such as 1.5.
5. Read the weekly pay, the effective rate and the table by shift; copy the result or download the CSV.

## What each setting does

- **Day hours:** paid at the base rate, with no extra.
- **Night, weekend, holiday hours:** each paid at the base rate plus its extra.
- **Flat or percent:** flat adds the same amount to every hour; percent works on the base rate, so 100% means double.
- **Overtime starts after:** hours above this in the week get an overtime premium. Type 0 for none.
- **Overtime multiplier:** 1.5 means time and a half, so the premium is the extra half.
- **Blended rate box:** when ticked, the overtime premium is worked from your average rate with the shift extras in it. Unticked, it uses the base rate only. Rules differ by country and contract, so check yours.

## Worked example

Base rate $20. In a week you work 24 day hours, 12 night hours (+$2.50 an hour), 8 weekend hours (+10%) and no holiday hours: 24 x $20 + 12 x $22.50 + 8 x $22 = $926 for 44 hours. Overtime starts after 40, so 4 hours are overtime. The blended rate is $926 / 44 = $21.05, and the premium is 4 x 0.5 x $21.05 = $42.09. The week pays $968.09, an effective $22.00 an hour, of which $46 is shift extras. With the box unticked the premium uses $20 and is $40.00, so the week is $966.00.

## FAQs

**Is the shift differential taxed?** Yes, it is part of your pay, and tax is taken on the whole of it. This tool shows pay before tax.

**What if an hour is both night and weekend?** Count it once, under the extra your employer pays (or the larger one), or split the hours between the boxes.

**Do all employers pay shift differentials?** No. Many jobs do, especially in healthcare, factories and call centres, but there is usually no law that makes them. Check your contract or the official source.

**Which hours are overtime?** This tool counts all hours above the limit, and works the premium on the average rate. Some employers choose which shifts count first.
