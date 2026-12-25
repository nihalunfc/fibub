---
name: Notice period calculator
num: 3252
shelf: everyday
code: T1233
section: work-days
title: "Notice period calculator: find your last working day and buy-out pay"
summary: "Enter the day you resign and your notice (days, weeks or months, calendar or working days) to get your last working day. Add holidays and your pay for a buy-out estimate."
status: live
ads: false
order: 3252
icon: calendar
works: offline
updated: 2026-12-05
related: [date-calculator, job-offer-compare, timesheet, business-days-calculator, uk-redundancy-pay]
sources:
  - "Minimum notice: Ontario Employment Standards Act (ontario.ca, Your guide to the ESA: an employee must give 1 week if employed under 3 years, 2 weeks if 3 years or more); UK (gov.uk, Handing in your notice: 1 week after 1 month of work); India has no single national rule (contract, standing orders or the state Shops and Establishments Act). None of these pages could be reached from the build environment on 2026-12-05, so they were not re-checked that day: check the official source. Holiday lists come from the Business days calculator (see its sources)."
flow:
  - { icon: calendar, label: "Resign" }
  - { icon: clock, label: "Notice" }
  - { icon: flag, label: "Last day" }
  - { icon: wallet, label: "Buy-out" }
---

## What it does

When you hand in your notice, the first question is "what is my last day?" The answer depends on whether your contract counts calendar or working days, whether weekends and public holidays are included, and what happens if the end falls on a Sunday. This calculator takes the date you resign and the notice length in days, weeks or months, and shows the day the notice ends and your last working day, which is the day before if the end lands on a weekend or holiday.

If your employer offers to pay you instead of working the notice, enter your pay to estimate that buy-out: the working days you would skip times your daily rate, before tax. A short note lists the minimum notice rules for Ontario, the UK and India, with where each comes from. To count working days on their own use the [[business-days-calculator]]; to compare a new offer use the [[job-offer-compare]]; to add up your final hours use the [[timesheet]].

## How to use it

1. Pick the date you hand in notice and type the length, for example 4 weeks.
2. Choose calendar days or working days, and set your weekend.
3. Add public holidays for your place, and any other days off.
4. Optionally add your pay to see a buy-out estimate, and how many working days you would skip.
5. Press Copy result to paste it into an email or your calendar.

## What each setting does

- **Calendar or working days**: calendar counts every day; working counts only days that are not weekend or holiday. Months are always calendar months.
- **Last working day**: if the notice ends on a weekend or holiday, it moves back to the working day before.
- **Working days to buy out**: leave empty to buy out the whole notice, or type a smaller number.
- **Daily rate**: annual pay divided by (working days a week x 52). Monthly pay is multiplied by 12 first.

## Worked example

You resign on Monday 7 December 2026 with 4 weeks of notice. It ends on Monday 4 January 2027, 28 calendar days later, which is a working day. With a pay of 52,000 a year and a 5-day week, the daily rate is 52,000 / 260 = 200. There are 20 working days in the notice, so buying it all out is 20 x 200 = 4,000 before tax. If you add the Canadian federal holidays (25 December and 1 January), there are 18 working days and the estimate is 3,600.

## FAQs

**Does the notice start the day I hand it in?** This tool starts counting the next day, which is the usual rule. Your contract may say otherwise, so check it.

**Is the buy-out the same as pay in lieu?** Often, but your contract, holiday pay and benefits may change the amount. Treat this as an estimate before tax.

**What is the minimum notice?** See the box on the page for Ontario, the UK and India. They are minimums only, and your contract may require more. This is not legal advice.

**Does it work offline?** Yes. Nothing you type leaves your device.
