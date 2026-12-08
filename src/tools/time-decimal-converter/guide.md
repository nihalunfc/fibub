---
name: Hours converter
num: 3522
shelf: everyday
code: T1422
section: work-days
title: "Hours Converter: hours and minutes to decimal hours, time sums and ETA"
summary: "Change hours:minutes to decimal hours and back, add up a list of times, find the time between two clock times past midnight, and work out when a job will finish."
status: live
ads: false
order: 3522
icon: clock
works: offline
updated: 2026-12-07
related: [timesheet, overtime-calculator, date-calculator, military-time-converter]
sources:
  - "An hour has 60 minutes, so decimal hours = hours + minutes / 60. The other tools are plain arithmetic on the clock. Payroll rounding rules differ by employer and country: check your employer's rule or the official source."
flow:
  - { icon: clock, label: "Type time" }
  - { icon: calculator, label: "Convert" }
  - { icon: table, label: "Add up" }
  - { icon: copy, label: "Copy" }
---

## What it does

Pay is often worked out in decimal hours, but clocks and timesheets show hours and minutes. 8:45 is not 8.45. It is 8.75 hours, because 45 minutes is three quarters of an hour. This tool converts both ways at once as you type.

It also adds up a list of times, finds the time between two clock times (including a night shift that passes midnight, with a break taken off), and gives an ETA for any job from the amount done and the rate so far. Put the results in a [[timesheet]], work out extra pay with [[overtime-calculator]], or count days with [[date-calculator]].

## How to use it

1. To convert, type hours:minutes or decimal hours. The other box fills in.
2. To add times, type one per line: 8:45, 7:30, 6:50.
3. For a shift, type the start, the end and any unpaid break.
4. For an ETA, say how much is done, the total, when you started and the time now.

## What each setting does

- **Decimals to show**: how many digits after the point. Many payrolls use 2.
- **Next day**: if the end time is earlier than the start, it counts as the next day.
- **Unpaid break**: taken off the time between the two clock times.
- **ETA**: assumes you keep working at the speed you have so far.

## Worked example

8:45 = 8 + 45/60 = 8.75 hours. The list 8:45, 7:30 and 6:50 adds to 23:05 (23.08 hours). A shift from 22:00 to 06:30 is 8 h 30 min, or 8 h with a 30 minute break. If 30 of 120 files are done after 90 minutes (09:00 to 10:30), the rate is 20 per hour, 270 minutes are left, and it finishes about 15:00.

## FAQs

**Why is 7.5 hours not 7:50?** Because the part after the point is a fraction of an hour. 0.5 hour is 30 minutes, so 7.5 is 7:30.

**How do I convert minutes to a decimal?** Divide by 60. 20 minutes is 0.33 hours.

**Does my employer round times?** Some round to the nearest 5, 6 or 15 minutes. Check your employer's rule.

**Can the ETA go past midnight?** Yes. It tells you if the finish is on the next day.
