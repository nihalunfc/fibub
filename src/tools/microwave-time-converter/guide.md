---
name: Microwave time
num: 4235
shelf: everyday
code: T1935
section: recipes
title: "Microwave time converter: change cooking time for a different wattage"
seoTitle: "Microwave Time Converter: Change Time for Wattage"
seoDescription: "Package says 1100 W and your microwave is 800 W? Convert the cooking time between microwave wattages, with a table for common wattages and standing time."
summary: "Type the time and wattage on a package or recipe and your own microwave's wattage. Get the adjusted time in minutes and seconds, with a table for 600 to 1200 watts."
status: live
ads: false
order: 4235
icon: clock
works: offline
updated: 2026-12-08
related: [kitchen-timers, baking-converter, recipe-scaler, oven-temperature]
sources:
  - "New time = package time x package watts / your watts: a plain proportion, because energy delivered is power times time. Fibub's own working; real microwaves vary with the food, its size and the oven, so this is an estimate. Check the official source: the package and your microwave's manual."
flow:
  - { icon: pencil, label: "Package" }
  - { icon: phone, label: "Your watts" }
  - { icon: clock, label: "New time" }
---

## What it does

Packages and recipes are written for one microwave power, often 1,000 or 1,100 watts. A weaker microwave needs more time for the same result and a stronger one needs less. This tool scales the time by the ratio of the two wattages and shows it in minutes and seconds.

It also lists the same package at 600 to 1,200 watts, so you can see how much the time moves, and reminds you that standing time stays the same. For countdowns while you wait, use [[kitchen-timers]]; for oven bakes, [[oven-temperature]] converts the heat, and the [[recipe-scaler]] changes the amounts.

## How to use it

1. Type the package time in minutes and seconds.
2. Type the watts the package or recipe is written for.
3. Type your microwave's watts, or press a common wattage.
4. Read the new time. Optionally type the standing time from the package.

## What each setting does

- **Package or recipe watts**: the power the time was written for. Many frozen meals say which wattage they assume.
- **Your microwave watts**: on the label inside the door, on the back or in the manual. If you can only find a size, small ones are often about 700 W, mid-size 900 to 1,000 W and large 1,100 to 1,200 W.
- **Standing time**: shown as a separate line, since it does not change with wattage.

If the two wattages are very different, or yours is under about 500 W, a note says the answer is rougher. Blank, zero or impossible values get a plain message.

## Worked example

A frozen meal says 3 minutes 30 seconds at 1,100 W and your microwave is 800 W. That is 210 seconds times 1,100 divided by 800, which is 289 seconds or 4:49, about 38% longer. At 1,000 W it is 3:51, and at 700 W it is 5:30.

## FAQs

**Why not just add a minute?** The change depends on the size of the gap. Going from 1,100 W to 700 W adds well over a minute to a 3 minute job, but only seconds to a 30 second one.

**Is it exact?** No. Heating depends on the food and your microwave, so start with a little less and add 20 to 30 seconds at a time. Stir and check that it is hot all the way through.

**Is the wattage on the label the heating power?** Some labels show the power drawn, which is higher than the heating power. If results are slow, try a wattage 100 W lower.
