---
name: Coffee ratio calculator
num: 3250
shelf: everyday
code: T1231
section: baking
title: "Coffee ratio calculator: coffee to water ratio for every brew method"
summary: "Pick pour-over, French press, AeroPress, espresso, cold brew or moka pot, set a ratio like 1:16, and get grams of coffee and millilitres of water, cups, strength and brew time."
status: live
ads: false
order: 3250
icon: scale
works: offline
updated: 2026-12-05
related: [recipe-scaler, kitchen-timers, baking-converter]
sources:
  - "Specialty Coffee Association (SCA) Golden Cup standard: 55 g of coffee per litre of water (about 1:18), with a 10% range. Source: sca.coffee (brewing standards and Coffee Brewing Handbook). Not re-checked on the SCA site on 2026-12-05 because the site could not be reached from the build environment: check the official source. Method ratios, times and temperatures are common brewing-guide starting points, not rules."
flow:
  - { icon: sliders, label: "Method" }
  - { icon: scale, label: "Ratio" }
  - { icon: calculator, label: "Amounts" }
  - { icon: clock, label: "Time" }
---

## What it does

A coffee ratio is how much water you use for each gram of coffee, written 1:16 for 16 ml of water per 1 g. Getting the ratio right is the biggest single step to a good cup, and weighing beats scoops because beans differ in density. This calculator sets a starting ratio for six brew methods, then converts between grams of coffee, millilitres of water and cups in whichever direction you need, and says how strong the result is against the Specialty Coffee Association (SCA) Golden Cup of 55 g per litre.

It also gives a brew time and a water temperature hint, and about how many level tablespoons the coffee is, for days without a scale. Time your brew with the [[kitchen-timers]], scale a batch for guests with the [[recipe-scaler]], and convert cups and ounces with the [[baking-converter]].

## How to use it

1. Choose your brew method. The ratio fills in; change it if you like.
2. Choose what you know: grams of coffee, millilitres of water, or the number of cups.
3. Type that amount (and your cup size if you chose cups).
4. Read the coffee and water amounts, the strength line and the brew time. Press Copy result to keep it.

## What each setting does

- **Ratio**: the 16 in 1:16. A smaller number is stronger (1:14), a bigger number is lighter (1:18).
- **Cup size**: a cup here is the size of your own mug in ml; 240 ml is the default.
- **Espresso**: the ratio is coffee to liquid out (the yield), so 1:2 means 18 g in, 36 g out. It is not the water you put in the machine.
- **Cold brew**: 1:8 makes a concentrate. Dilute it before drinking.

## Worked example

Pour-over at 1:16 with 20 g of coffee needs 20 x 16 = 320 ml of water. That is 63 g of coffee per litre, a little stronger than the SCA Golden Cup of 55 g per litre (1:18.2). Two 240 ml cups at 1:16 need 480 ml of water and 30 g of coffee, about 6 level tablespoons.

## FAQs

**What is the SCA Golden Cup ratio?** 55 g of coffee per litre of water, about 1:18.2. Many people brew stronger, at 1:15 or 1:16, so treat it as a reference line rather than a rule.

**Do I weigh the water or measure it?** One millilitre of water weighs one gram, so a scale works for both.

**Why does my espresso not follow 1:16?** Espresso is a concentrated shot; the 1:2 ratio compares coffee to the liquid in the cup.

**Does it work offline?** Yes, once the page has loaded. Nothing you type leaves your device.
