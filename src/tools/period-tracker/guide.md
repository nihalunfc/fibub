---
name: Period tracker
num: 3136
shelf: everyday
code: T1117
section: sleep-cycles
title: "Period tracker: log your periods and predict the next 3 with a calendar"
summary: "Log the first day of each period to see your average cycle and period length, the next three predicted periods, your fertile window and a calendar. Your dates stay in the tab unless you choose to keep them on this device."
seoTitle: "Period tracker: predict your next period"
status: live
ads: false
order: 3136
icon: calendar
works: offline
updated: 2026-12-07
related: [ovulation-calendar, due-date-calculator, health-log, pregnancy-week-by-week]
sources:
  - "Cycle length is counted from the first day of one period to the first day of the next, as defined by the NHS and ACOG (nhs.uk, acog.org, checked 2026-12-05). Ovulation is taken as about 14 days before the next period, and the fertile window as the 5 days before ovulation plus ovulation day and the day after (seven days in all, ending the day after ovulation), the same rule used by common fertility guidance. Prediction is fibub's own arithmetic: the average of your last 6 cycles. Estimates only; not contraception advice and not medical advice."
flow:
  - { icon: calendar, label: "Log start" }
  - { icon: calculator, label: "Average" }
  - { icon: chart, label: "Predict" }
  - { icon: check, label: "Calendar" }
---

## What it does

Add the first day of each period and the tracker works out your average cycle length and period length, then predicts your next three periods and the fertile window around each one. A month calendar marks logged periods, predicted ones and the fertile days.

Your dates are not sent anywhere. They stay in this browser tab and disappear when you close it, unless you tick "Keep my dates on this device"; that box starts unticked, saves to this browser only, and there is a Clear button. You can also download your data as a file and load it later. This is not contraception advice and cannot be used to avoid pregnancy. To go deeper on fertile days, use [[ovulation-calendar]]; if you become pregnant, [[pregnancy-week-by-week]] and [[due-date-calculator]] take over, and [[health-log]] can hold your notes.

## How to use it

1. Pick the first day of a period, say how many days it lasted, and press Add. Add as many past periods as you remember, at least two.
2. Read the average cycle, the next three periods and fertile windows, and flip through the calendar months.
3. Optional: tick "Keep my dates on this device", or download the JSON file and load it again later. Clear removes everything.

## What each setting does

- **Days it lasted**: the length of the bleeding, 1 to 14 days; used for the average period length.
- **Average cycle**: the mean of your last 6 cycle lengths (start to next start). If your cycles vary by more than 7 days, the tool says the predictions are rough.
- **Fertile window**: the 5 days before the predicted ovulation day, that day and the day after (7 days); ovulation is 14 days before the next period.
- **Keep on this device**: off by default.

## Worked example

Periods started on 1 January, 29 January and 28 February 2026. The cycles are 28 and 30 days, so the average is 29.0 days. The next period is predicted for 29 March, then 27 April and 26 May. Ovulation for the first is 15 March, so the fertile window is 10 to 16 March.

## FAQs

**How accurate is it?** It is an average of your own history. Stress, illness, travel and age can all move a cycle, so treat it as a guide.

**Can I use it to avoid pregnancy?** No. It is not contraception advice.

**Where is my data?** Only in this tab, or in this browser if you tick the box. Nothing is uploaded.
