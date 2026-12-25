---
name: Medication supply
num: 4231
shelf: everyday
code: T1931
section: body-health
title: "Medication supply: how many days a prescription lasts and when to refill"
summary: "Type the pack size and dose to see how many days a prescription lasts and the date to refill. Tablets, liquids, inhalers, insulin pens. Not medical advice."
seoTitle: "Medication days supply calculator: when will it run out?"
seoDescription: "Work out how many days your tablets, liquid, inhaler or insulin pen will last from pack size and dose, plus the date to refill. Arithmetic only. Free."
status: live
ads: false
order: 4231
icon: calendar
works: offline
updated: 2026-12-08
related: [medicine-schedule, medical-expense-tax, date-calculator]
sources:
  - "Plain arithmetic: amount left divided by (dose plus priming), divided by doses a day. No outside rates or drug data. Insulin pen priming (often 2 units) and the number of days an opened pen or vial may be used (often 28) vary by product: read the leaflet, check the official source and ask your pharmacist. Not re-opened on an official page 2026-12-08."
flow:
  - { icon: calculator, label: "Pack size" }
  - { icon: pencil, label: "Dose" }
  - { icon: calendar, label: "Dates" }
  - { icon: check, label: "Refill by" }
---

## What it does

A pharmacy label tells you what to take, but not always how long the pack will last. This tool divides what you have by what you use each day and gives the number of days, the last day you have a dose, the first day without, and a date to ask for a refill a few days early so you do not run out. It works for tablets and capsules, liquids in millilitres, inhalers counted in puffs, and insulin pens or vials counted in units, where a little is lost each time to priming and an opened pen may have to be thrown away after a set number of days.

It does only arithmetic and knows nothing about any medicine: use the dose from your label or prescriber. To plan reminders across the day, try the [[medicine-schedule]], and to count days between two dates use the [[date-calculator]].

## How to use it

1. Pick the kind of supply, then type the amount in the pack, the amount per dose and the doses a day (0.5 means every other day).
2. Choose the first day you take it from this pack.
3. Open **More** for priming, a throw-away limit, an amount already used, or how early to order a refill (7 days by default).
4. Press **Copy result** to paste the dates into a note or calendar.

## Worked example

60 tablets, one per dose, twice a day: 60 / 1 = 60 doses, 60 / 2 = 30 days. Starting 8 December 2026, the last day with a dose is 6 January 2027 and the pack runs out on 7 January; asking for a refill 7 days early means by 30 December 2026. An insulin pen holding 300 units, with a 20-unit dose plus 2 units of priming twice a day: 300 / 22 = 13 whole doses, 6.5 days, shown as 6 days.

## FAQs

**Why does it round days down?** So you never plan on a dose you do not have.

**What is the throw-away limit?** Some pens and vials must be discarded a set number of days after first use even if some is left. If the limit comes first, the tool says so.

**Can it tell me my dose?** No, and it should not. Never change a dose to stretch a supply.

**Is my medicine stored?** No. Nothing is saved or sent.
