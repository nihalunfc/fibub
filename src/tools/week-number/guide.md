---
name: Week number
num: 3583
shelf: everyday
code: T1483
section: plan-time
title: "Week number: what week of the year is it, and any date's ISO week"
summary: "See today's ISO 8601 week number, find the week of any date, list every week of a year, or turn a year and week into Monday to Sunday dates."
status: live
ads: false
order: 3583
icon: calendar
works: offline
updated: 2026-12-07
related: [date-calculator, calendar-maker, business-days-calculator]
sources:
  - "ISO 8601 week date rules (ISO 8601-1:2019: weeks start on Monday, week 1 contains the first Thursday); Wikipedia 'ISO week date' for worked edge cases, checked 2026-12-07. US-style weeks follow the common Sunday-start rule used by calendar apps (week 1 contains 1 January). Check the official source if a rule matters, for example for payroll or contracts."
flow:
  - { icon: calendar, label: "Pick date" }
  - { icon: check, label: "See week" }
  - { icon: table, label: "All weeks" }
---

## What it does

This tool shows today's ISO 8601 week number in big type, then works out the week of any date you choose. It gives the ISO week (weeks start on Monday) and the US-style week (weeks start on Sunday), how many weeks the year has (52 or 53), and a table of every week with its Monday and Sunday dates.

You can also go the other way: type a year and a week number and get the dates from Monday to Sunday. Everything is worked out on your device, so it keeps working offline. For counting days between dates use the [[date-calculator]], to lay out a printable year use the [[calendar-maker]], and to skip weekends and holidays use the [[business-days-calculator]].

## How to use it

1. Read today's week number at the top.
2. Pick any date under **Any date** to see its ISO week, US-style week and day of the year.
3. Under **Week to dates**, type a year and a week to get Monday to Sunday.
4. Scroll the table to see all the weeks of that year. The current week is in bold.

## What each setting does

- **Date**: the day you want the week of. **Use today** puts today's date back.
- **Year**: the ISO week-numbering year for the lookup and the table.
- **ISO week**: 1 to 52, or 1 to 53 in years that have 53 weeks. The tool tells you if the week does not exist.

## Worked example

31 December 2020 is in ISO week 53 of 2020, because 2020 has 53 weeks. 3 January 2021 is a Sunday and still belongs to 2020-W53; Monday 4 January 2021 starts week 1 of 2021. 1 January 2026 is a Thursday, so it is in week 1 of 2026, and that week runs Monday 29 December 2025 to Sunday 4 January 2026.

## FAQs

**Why does 1 January sometimes fall in week 52 or 53?** ISO weeks belong to the year that holds their Thursday. If 1 January is a Friday, Saturday or Sunday, it is still part of the last week of the year before.

**Which years have 53 weeks?** Years where 1 January is a Thursday, or leap years where 1 January is a Wednesday. 2020 and 2026 are examples.

**Why do the ISO and US week numbers differ?** The US-style count starts on Sunday and calls the week with 1 January week 1, so it is often one higher or lower than ISO and can reach week 54 in rare years.

**Which one should I use at work?** Most of Europe, many companies and project tools use ISO weeks. Check which one your employer, school or contract names.
