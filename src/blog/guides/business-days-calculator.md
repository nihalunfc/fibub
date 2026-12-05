---
title: "What counts as a business day, and how working days are counted"
seoTitle: "What counts as a business day? Working days explained"
summary: "What a business day is, why weekends and public holidays differ by country, whether the start day counts, and why '5 business days' can mean 11 calendar days."
tools: [business-days-calculator, date-calculator, notice-period-calculator, project-scheduler]
updated: 2026-12-05
sources:
  - "Holiday lists for 2026 and 2027, entered by hand: Canada federal (canada.ca, federal public holidays and the Canada Labour Code), Ontario (ontario.ca, Public holidays), USA federal (opm.gov, federal holidays), UK England and Wales (gov.uk/bank-holidays), India (DoPT list of central government holidays). These official pages could not be reached from the build environment on 2026-12-05, so the lists were not re-checked against them that day: check the official source. India 2027 is not published yet, so only its fixed-date holidays are listed; moon-dependent Indian dates for 2026 can move by a day."
---

"Delivered within 5 business days", "30 working days' notice", "a refund in 7 to 10 banking days": deadlines like these leave out weekends and public holidays, so the real calendar date depends on where you are and which days fall in between. This article explains how working days are counted. For plain calendar arithmetic, use the [[date-calculator]]; to turn a resignation date into a last working day, see the [[notice-period-calculator]]; and to lay a plan out over working days, try the [[project-scheduler]].

## What it is

A **business day** (or working day) is a day that is neither a weekend day nor a public holiday. Two things decide which days those are.

**The weekend.** In Canada, the USA, the UK and India it is Saturday and Sunday. In Saudi Arabia, Qatar, Kuwait, Bahrain and Oman the weekend is Friday and Saturday; the UAE moved its government week to a Saturday and Sunday weekend in 2022, and some private firms still work six days.

**Public holidays.** Each country, and often each province or state, has its own list. Many move each year: Easter Monday follows the moon's cycle through the date of Easter, and Thanksgiving is "the second Monday of October" in Canada. When a holiday falls on a weekend, some governments name a **substitute day**, usually the next Monday. The UK and the US federal government do; others leave it to employers.

There are two ways to count:

- **Days between two dates.** Go through every day from the start to the end and count those that are working days. Whether the start day is counted is a choice: spreadsheet NETWORKDAYS counts both ends, while "within 5 days of today" usually does not count today.
- **Adding working days.** Start the day after the start date and step forward, counting only working days, until you reach the number you need.

## How to use it

1. Pick **Days between two dates** or **Add working days**.
2. Choose the start date, and either the end date or the number of working days to add (a negative number goes back).
3. Choose the **Weekend** and the **Public holidays** list for your place.
4. Type any extra days off, such as a company shutdown, one per line as YYYY-MM-DD.
5. For a count, decide whether to tick **Count the start day too**.
6. Read the answer and the breakdown of calendar days, weekend days and holidays, then press **Copy result**.

## A worked example

A shop in Manchester takes an order on **Thursday 2 April 2026** and promises dispatch "within 5 working days".

Without holidays, 5 working days after Thursday 2 April is **Thursday 9 April**. But Easter falls in that week: Good Friday (3 April) and Easter Monday (6 April) are bank holidays in England and Wales. With the UK list, the answer is **Monday 13 April 2026**: 11 calendar days for "5 working days". The same order in Canada, where federal workers get Good Friday but not Easter Monday, would go out by **Friday 10 April**.

How many working days are in April 2026 in England? The month has **30 days**, of which **8** are Saturdays and Sundays. Taking away the 2 bank holidays leaves **20 working days**, counting both the 1st and the 30th. If the start day is not counted, it is **19**. In Riyadh, with a Friday and Saturday weekend and no holidays entered, April 2026 has **22** working days, also with 8 weekend days.

A 30-working-day notice period starting on 2 April 2026 in England ends on **Tuesday 19 May 2026**: five days later than without holidays, because Good Friday, Easter Monday and the early May bank holiday (4 May) all fall inside it.

## Checked with the tools

Every date above was run through the tool's own code (`src/lib/everyday/business-days-calculator.ts`) in Node: `countBetween()` for the April counts (20, 19 and 22 days) and `addWorking()` for 9, 10 and 13 April and 19 May. While checking the holiday lists we found that the US federal list for 2027 left out **Friday 31 December 2027**, the observed day for New Year's Day 2028 (1 January 2028 is a Saturday). It is now on the list, with a check in the tool's tests.

## Where it is used

- **Online shopping and couriers.** Dispatch and delivery promises are in working days.
- **Employment.** Notice periods, probation reviews and leave balances are often counted in working days.
- **Banking and payments.** Cheques, transfers and refunds clear on banking days, which follow public holidays.
- **Contracts and courts.** Deadlines to reply or appeal may be in "clear" working days; the contract or court rules say how to count.
- **Project planning.** Task lengths in working days turn into calendar dates on a timeline.

## Common mistakes

- **Using the wrong region's holidays.** Easter Monday is a holiday in England but not for Canadian federal workers. Pick the list for the place where the work is done.
- **Forgetting substitute days.** When Christmas falls on a Saturday, the day off may move to Monday. Check the official list.
- **Counting the start day when the rule does not.** "Within 3 working days of receipt" usually starts counting the next day. Read the wording.
- **Ignoring local holidays.** State, provincial and company holidays are not on national lists. Add them as your own days off.

## Questions people ask

**Is Saturday a business day?** Not in most of Canada, the USA, the UK or India, though some banks and shops open. In Saudi Arabia, Qatar and most of the Gulf, Saturday is part of the weekend too.

**How many working days are in a year?** About 250 to 255 in most countries with a Saturday and Sunday weekend, depending on how many holidays land on weekdays.

**Do business days include public holidays?** No. A public holiday is not a working day, even if it falls on a Monday to Friday.
