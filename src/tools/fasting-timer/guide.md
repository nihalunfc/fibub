---
name: Fasting timer
num: 3743
shelf: everyday
code: T1543
section: nutrition
title: "Fasting timer: intermittent fasting timer for 16:8, 18:6, 20:4 and OMAD"
summary: "Start a fast and see time elapsed, time left and when you can eat, for 16:8, 18:6, 20:4, one meal a day or your own hours. Keeps a history if you choose to."
status: live
ads: false
order: 3743
icon: clock
works: offline
updated: 2026-12-08
related: [calorie-calculator, water-intake, sleep-calculator, macro-calculator]
sources:
  - "Healthdirect Australia, Intermittent fasting (healthdirect.gov.au/intermittent-fasting, checked 2026-12-08): who intermittent fasting is not recommended for and who should talk to a doctor first. Check the official source."
  - "The plan names (16:8 means 16 hours fasting and 8 hours eating in a day) are common usage. Elapsed and remaining time are fibub's own arithmetic. This page is general information, not medical advice."
flow:
  - { icon: sliders, label: "Plan" }
  - { icon: clock, label: "Start" }
  - { icon: calendar, label: "Track" }
  - { icon: check, label: "Done" }
---
## What it does

This timer counts how long you have been fasting and how long is left until your eating window opens. Pick 16:8, 18:6, 20:4, OMAD (one meal a day, treated here as a 23 hour fast) or type your own number of hours, press Start fast, and the page shows hours, minutes and seconds elapsed, a progress bar, and the clock time you reach your goal.

**This is general information, not medical advice.** Fasting is not right for everyone; the list of who should not fast is on the page, from a public health source. Nothing you type leaves your browser. To work out what to eat in your window, try [[calorie-calculator]] and [[macro-calculator]]; to keep up your drinking, see [[water-intake]].

## How to use it

1. Choose a plan. The line under the buttons says how many hours you fast and how many you eat in.
2. If you started already, change "I started fasting at" to the real time. Otherwise leave it as now.
3. Press **Start fast**. Keep the page open, or come back later: it works out the time from the start time, so it is correct when you return in the same tab.
4. Press **End fast** when you eat. The fast goes into History as "done" if you reached your goal or "short" if you stopped earlier.

## What each setting does

- **16:8, 18:6, 20:4**: fast for 16, 18 or 20 hours and eat in the rest of the 24.
- **OMAD**: one meal a day; the fast is 23 hours.
- **Custom**: any length above 0 and up to 72 hours. Fasts longer than a day need a doctor's advice.
- **Keep on this device**: off by default. When ticked, your history and the fast in progress are saved in this browser only, never sent anywhere. Without it, everything disappears when you close the tab.
- **Clear**: deletes the saved data and the history.

## Worked example

You pick 16:8 and start at 8:00 pm. The goal is reached 16 hours later, at 12:00 noon the next day. At 4:00 am the timer shows 8:00:00 elapsed and 8:00:00 left, and the bar is half full. If you stop at 11:00 am, the history records 15 hours and marks it "short" because it is under 16.

## FAQs

**Who should not fast?** The health source on this page lists people who are underweight, have or have had an eating disorder, are pregnant or breastfeeding, are children or teenagers, older adults, or take daily medicine that must be taken with food. Talk to your doctor first if you take diabetes medicines or have cancer treatment.

**Will it keep running if I close the tab?** Only if you ticked "Keep my history and current fast on this device". Then the start time is saved and the timer picks up where you left off.

**Can I drink water?** Rules differ by plan; ask your doctor or dietitian what is right for you.

**Is a longer fast better?** This page does not claim any health benefit. Longer is not automatically safer.
