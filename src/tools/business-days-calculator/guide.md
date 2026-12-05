---
name: Business days calculator
num: 3253
shelf: everyday
code: T1234
section: work-days
title: "Business days calculator: working days between dates or add working days"
summary: "Count working days between two dates or find the date N working days away. Choose your weekend (including Friday and Saturday), public holidays for Canada, the USA, the UK or India for 2026 and 2027, and your own days off."
status: live
ads: false
order: 3253
icon: calendar
works: offline
updated: 2026-12-05
related: [date-calculator, timesheet, project-scheduler, notice-period-calculator]
sources:
  - "Holiday lists for 2026 and 2027, entered by hand: Canada federal (canada.ca, federal public holidays and the Canada Labour Code), Ontario (ontario.ca, Public holidays), USA federal (opm.gov, federal holidays), UK England and Wales (gov.uk/bank-holidays), India (DoPT list of central government holidays). These official pages could not be reached from the build environment on 2026-12-05, so the lists were not re-checked against them that day: check the official source. India 2027 is not published yet, so only its fixed-date holidays are listed; moon-dependent Indian dates for 2026 can move by a day."
flow:
  - { icon: calendar, label: "Dates" }
  - { icon: flag, label: "Holidays" }
  - { icon: calculator, label: "Count" }
  - { icon: copy, label: "Copy" }
---

## What it does

The business days calculator answers two questions that come up in every contract, delivery promise and payroll run. How many working days are there between two dates? And what is the date 10 working days from now? It leaves out weekends and public holidays, so "within 5 business days" or "30 working days notice" turns into a real calendar date.

The weekend is a setting, because it is not Saturday and Sunday everywhere: choose Friday and Saturday for Saudi Arabia, Qatar, Kuwait, Oman and Bahrain (the UAE moved to Saturday and Sunday in 2022), Sunday only, or no weekend at all. Public holidays are built in for Canada (federal and Ontario), the USA (federal), the UK (England and Wales) and India for 2026 and 2027, and you can add your own days off, such as a company shutdown. For plain calendar maths use the [[date-calculator]]; to turn the hours into pay use the [[timesheet]]; to lay out a plan over working days try the [[project-scheduler]].

## How to use it

1. Pick "Days between two dates" or "Add working days".
2. Choose the dates, or the start date and how many working days to add (a negative number goes backwards).
3. Choose the weekend and the holiday list for your place.
4. Add your own days off, one per line, as YYYY-MM-DD.
5. Read the answer and the working underneath. Press Copy result.

## What each setting does

- **Count the start day too**: on, both the first and last day are counted, the way spreadsheet NETWORKDAYS does. Off, the start day is skipped.
- **Add working days**: the start day is never counted, so 1 working day after a Friday is Monday.
- **Public holidays**: a holiday on a weekend is not counted twice. Only the substitute days named on the official list are included.
- **Your own days off**: any date you type is treated like a public holiday.

## Worked example

December 2026 has 31 days and 23 weekdays. With the Canadian federal list, Christmas Day (Friday 25 December) is a holiday and Boxing Day is on a Saturday, so the answer is 22 working days. With a Friday and Saturday weekend and no holidays it is 23, since there are 8 Fridays and Saturdays in that month. Adding 10 working days to Monday 21 December 2026 in Canada skips 25 December and 1 January and gives Wednesday 6 January 2027.

## FAQs

**Which holidays are included?** Canada federal and Ontario, USA federal, UK England and Wales and India national, for 2026 and 2027 only. Check the official source, since governments can add or move days. India's 2027 list is not out yet, so add those days yourself.

**What if my holiday falls on a weekend?** The lists show the official date. Where the government publishes a substitute day (as the UK does), the substitute is on the list.

**Does it work offline?** Yes. Nothing you type leaves your device.
