---
name: Gas cylinder tracker
num: 4535
shelf: everyday
code: T2235
section: recipes
title: "Gas cylinder tracker: how long an LPG cylinder lasts and when to book"
summary: "Work out how many days your cooking gas cylinder lasts, the day it will run out, when to book the next refill, and what cooking gas costs a day and a meal."
status: live
ads: true
order: 4535
icon: calendar
works: offline
updated: 2026-12-08
related: [propane-tank-calculator, meal-planner, budget-calculator]
seoTitle: "Gas cylinder tracker: LPG days left and refill booking date"
seoDescription: "How many days a 14.2 kg, 5 kg or other LPG cylinder lasts, the day it runs out, when to book the next refill, and the cost of cooking gas a day and a meal."
sources:
  - "Cylinder sizes (14.2 kg and 19 kg in India, 5 kg, 20 lb = 9.07 kg) are common sizes, not re-opened on 2026-12-08; check your cylinder's label and your supplier."
  - "Energy in LPG of about 46 MJ per kg (12.8 kWh) and a 1.75 kW average burner are rounded estimates by fibub, not from an opened source; both are editable. Check the official source, such as your stove's manual or gas supplier."
  - "Dates, days and costs are standard arithmetic (30.44 days a month = 365.25 / 12)."
flow:
  - { icon: calendar, label: "Connected" }
  - { icon: clock, label: "Days left" }
  - { icon: flag, label: "Book refill" }
  - { icon: coin, label: "Cost a meal" }
---

## What it does

It tells you how long your cooking gas cylinder will last, the day it is likely to run out, and the day to book the next refill so you are never left halfway through dinner. It also turns the refill price into a cost a day, a month, a year and a meal.

There are two ways to work out your use. The best one is to type how many days your last cylinder lasted: that already includes your cooking, your stove and your family. The other way starts from your cooking time and the burner's power, which is a rough estimate. To plan what you cook, use the [[meal-planner]]; for a big propane tank for heating, the [[propane-tank-calculator]] fits better; and the monthly gas cost can go into the [[budget-calculator]].

## How to use it

1. Pick the cylinder size, or choose Other and type the kilograms of gas it holds.
2. Pick the day you connected it and type the refill price.
3. Choose "How long my last cylinder lasted" and type the days, or choose "My cooking time" and type the minutes of burner use a day (all burners added).
4. Set how many days early you want to book, since delivery can take a few days.
5. Read the run-out date, the booking date and the costs. "Add booking day to calendar" saves a reminder file for your phone's calendar.

## What each setting does

- **Gas in a full cylinder**: the gas weight on the label (net weight), not the cylinder's own weight.
- **Last cylinder lasted**: the most accurate way to see your real use.
- **Burner time and power**: for when you have no history; 1.75 kW is a rough middle figure and burners seldom run at full flame.
- **Meals cooked a day**: splits the daily cost into a cost a meal.
- **Book early**: the booking date is this many days before the run-out date.
- **Remember my cylinder**: off by default. Ticked, it keeps the boxes in this browser only, with a Clear button.

## Worked example

A 14.2 kg cylinder connected on 1 December 2026 lasted 35 days last time. Use is 14.2 ÷ 35 = 0.406 kg a day, so it should run out around 5 January 2027. Booking 7 days early means booking by 29 December. At 850 a refill, gas costs 850 ÷ 35 = 24.29 a day, 739.26 a month and about 8.10 a meal at 3 meals a day, about 10.4 refills a year.

## FAQs

**Why does my cylinder run out earlier in winter?** Cold water and food take more heat, and more hot drinks and soups mean more burner time.

**How do I tell how much gas is left?** Weigh the cylinder and take away the empty weight stamped on it. What is left is the gas.

**Is it safe to wait until it is empty?** Booking early is better; never try to empty a cylinder by heating or shaking it.

**Is anything sent anywhere?** No. Nothing leaves your device.
