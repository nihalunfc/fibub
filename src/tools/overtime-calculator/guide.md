---
name: Overtime
num: 1776
shelf: money
code: T810
section: pay
title: "Overtime pay calculator: rules for Canada, the US, the UK, India and more"
summary: "Work out overtime hours and pay from your hourly rate and hours, with the weekly and daily rules for Canada, the US, the UK, India, the UAE, Saudi Arabia and Oman, or your own."
status: live
ads: false
order: 1776
icon: clock
works: offline
updated: 2026-11-16
related: [timesheet, hourly-salary, ontario-overtime-calculator, shift-differential-calculator]
sources:
  - "ontario.ca Employment Standards Act guide (44 hours, 1.5 times); canada.ca federal labour standards, Hours of work (8 a day, 40 a week); US Department of Labor Fact Sheet 23 (FLSA, 40 hours); gov.uk Overtime: your rights (no statutory premium); all checked 2026-11-10. Other provinces and the Indian Factories Act are not confirmed on an official page: check the official source."
  - "Gulf presets, checked 2026-11-16: UAE Federal Decree-Law 33/2021 Art. 17 and 19 as summarised on u.ae (8 h a day, 48 a week, +25% of the basic-salary rate, +50% from 10 pm to 4 am or on a rest day, at most 2 overtime hours a day); Saudi Labor Law Part Six (Art. 98, 107) as summarised on my.gov.sa (8 h a day, 48 a week, hourly wage + 50% of the basic wage); Oman Labour Law, Royal Decree 53/2023 Art. 70 and 71 on mol.gov.om (8 h a day, 40 a week, basic wage + 25% by day, + 50% at night 9 pm to 5 am, 12 h a day in all). Qatar (Law 14/2004), Bahrain (Law 36/2012) and Kuwait (Law 6/2010) are left out: their official law pages could not be read that day, only secondary summaries."
flow:
  - { icon: coin, label: "Pay, hours" }
  - { icon: flag, label: "Pick rule" }
  - { icon: calculator, label: "Split hours" }
  - { icon: check, label: "Total pay" }
---

## What it does

Overtime rules are different almost everywhere: some places count hours over a week, some over a day, some both, and the extra rate can be time and a half, double time or whatever your contract says. This tool lets you pick your place, enter your hourly pay and your hours, and see how many hours are regular, how many are overtime and what you earn in total.

If you track your hours by the day, the [[timesheet]] fills in the week from your start and end times. To turn the result into a monthly or yearly figure, use the [[hourly-salary|salary converter]].

## How to use it

1. Type your hourly pay and choose your currency.
2. Choose whether you know the hours for the whole week or day by day.
3. Pick your place. The thresholds and rates fill in and you can change them.
4. Read the hours, the overtime pay and the table of parts.

## What each setting does

- **Overtime after, per day / per week:** hours above these are overtime. 0 means no limit of that kind. Where a place has both, the higher overtime total counts, except British Columbia which adds them.
- **Overtime pays:** 1.5 means time and a half. The United Kingdom starts at 1 because the law sets no premium.
- **Double time after:** hours past this in a day pay the double rate (British Columbia, after 12).

## More options

Open **More options** to give a weekly, monthly or yearly salary instead of an hourly rate; the hourly rate is the salary divided by your normal weekly hours (52 weeks a year), and some salaried jobs are exempt, so check your contract. A **what-if slider** shows the overtime hours and pay for any number of hours from 0 to 80 in a week. Below the result, a table shows what the same pay would be for two weeks, a month and a year if every week were like this one, and another shows the pay at 30, 40, 44, 48, 50, 55 and 60 hours so you can see what extra shifts are worth. A line at the top gives the answer in one sentence, and blank, zero or impossible hours (over 168 a week) give a clear message instead of a number.

## Worked example

In Ontario, 48 hours in a week at 25 an hour: overtime starts after 44 hours, so 44 hours are regular (1,100) and 4 hours are overtime at 37.50 (150). The total is 1,250. Under the United States rule the same week has 8 overtime hours and pays 1,300.

## FAQs

**Does everyone get overtime?** No. Managers, some salaried staff and some industries are exempt, and the rules differ for each. Check the official source and your contract.

**Why does a province say "not confirmed"?** The thresholds for those provinces come from a secondary summary, not an official page we could read, so they are marked check the official source. Some provinces also base overtime on the minimum wage, not your own rate.

**What about the Gulf?** The United Arab Emirates, Saudi Arabia and Oman presets fill in what each labour law sets: 8 hours a day, with 48 hours a week in the UAE and Saudi Arabia and 40 in Oman. Overtime pays at least 1.25 times in the UAE and Oman (1.5 at night, and on a rest day in the UAE) and the hourly wage plus half the basic wage in Saudi Arabia. In all three the premium is worked out on the basic wage, so if your allowances make your full pay higher, use your basic hourly rate or lower the Overtime pays figure as the note explains. Each preset names the law and article, links the official page and was checked on 16 November 2026. Qatar, Bahrain and Kuwait are not in the list yet because we could not read their laws on an official page. It is an estimate, not legal advice; check the official source.

**What about India?** The Factories Act sets 9 hours a day and 48 a week with pay at twice the ordinary rate for factory workers. Other workers follow state laws and the new labour codes, so check the official source.

**Is anything saved?** No, nothing leaves this page.
