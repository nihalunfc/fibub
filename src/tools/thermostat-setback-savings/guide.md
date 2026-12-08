---
name: Thermostat setback
num: 4496
shelf: everyday
code: T2196
section: heating-cooling
title: "Thermostat setback savings: how much does turning it down save?"
summary: "See what turning the thermostat down at night or while out could save a year, from degrees lower, hours a day and your heating bill. An editable estimate."
status: live
ads: false
order: 4496
icon: sliders
works: offline
updated: 2026-12-08
related: [degree-days, heating-btu-calculator, electricity-cost, heat-pump-cost]
sources:
  - "Model: saving % = k x (degrees lower x hours a day) / 8, a degree-hours rule applied to the yearly heating bill. The default k = 1% per degree F for 8 hours a day (1.8% per degree C) is an editable rule of thumb chosen by fibub as a cautious reading of the common advice that a 7 to 10 degree F setback for 8 hours a day saves about 10% a year (US Department of Energy, Energy Saver). Not re-opened on 2026-12-08: check the official source. Not a confirmed figure; real savings vary with climate, insulation and heating system."
  - "Fibub's own arithmetic. 1 degree C = 1.8 degrees F for temperature differences."
flow:
  - { icon: sliders, label: "Setback" }
  - { icon: clock, label: "Hours" }
  - { icon: coin, label: "Bill" }
  - { icon: calculator, label: "Saving" }
---

## What it does

Turning the thermostat down while you sleep or are out means the house loses heat more slowly, so the furnace or heat pump runs less. This tool turns that idea into a number. You enter how many degrees lower you will set it, for how many hours a day, and your yearly heating bill. It adds up the degree-hours and shows the saving in money, as a percent, and as a new yearly bill.

The percent per degree is an editable rule of thumb, not a measurement: real savings depend on your climate, insulation and heating system, so treat the answer as a way to compare plans. Nothing you type leaves your browser. To find your own heating load, use [[degree-days]]; to size or compare heating, try [[heating-btu-calculator]]; and to see what a heater costs to run, the [[electricity-cost]] tool.

## How to use it

1. Pick Fahrenheit or Celsius.
2. Type your yearly heating bill (any currency). If you only know winter months, add them up.
3. Under "Turn it down at night", type how many degrees lower and for how many hours (for example 7 degrees for 8 hours).
4. If the house is empty on workdays, fill in the "while nobody is home" row too. The two rows should not overlap, so together they cannot pass 24 hours.
5. Read the yearly saving, the percent and the new bill. Open "Change the savings rule" to try a more cautious or bolder percent.
6. Press "Copy result" to paste the numbers.

## What each setting does

- **Degrees lower**: how far below your normal temperature you set the thermostat.
- **Hours a day**: how long it stays at that lower setting. The saving counts degrees times hours.
- **Percent per degree**: how much of the bill each degree saves when held 8 hours a day. The default is 1% per degree F (1.8% per degree C), an editable estimate.
- **Yearly heating bill**: the amount the percent is taken from. Use only the heating part of the bill.

## Worked example

A home pays 1,200 a year for heating. The thermostat goes down 7 degrees F for 8 hours at night. That is 7 x 8 = 56 degree-hours a day, and 56 / 8 x 1% = **7%**, so the saving is **84 a year** (7 a month) and the bill falls to about 1,116. Add a 5 degree F setback for 9 hours on workdays: 101 degree-hours a day, 12.6%, about **152 a year**. In Celsius, a 4 degree setback for 8 hours with the 1.8% rule gives the same 7.2%.

## FAQs

**Does it save more to turn it down a lot?** Usually a bigger setback saves more, up to a point. A very cold house can be slow and costly to warm up again, and cold walls can cause damp.

**Is it worth it with a heat pump?** Often less, because heat pumps work best when held steady, and the electric backup heaters that switch on to catch up use a lot of energy. Lower the percent and compare with your own bills.

**Should I turn it down all day?** The longer and larger the setback, the larger the saving. Keep the home above a safe minimum so pipes do not freeze.

**Where does the 1% come from?** It is a cautious rounding of a common rule of thumb. Check the official source, and change it to match your own bills.
