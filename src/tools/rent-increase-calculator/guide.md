---
name: Rent increase calculator
num: 3765
shelf: money
code: T1568
section: renting
title: "Rent increase calculator: new rent and earliest date, Ontario and BC 2026"
summary: "Work out the new rent after a percentage increase and the earliest date it can start, using the 12-month rule and the notice period. Presets for the Ontario 2026 guideline (2.1%) and the British Columbia 2026 maximum (2.3%), or type your own."
status: live
ads: false
order: 3765
icon: sliders
works: offline
updated: 2026-12-08
related: [rent-compare, rent-cheques, rent-receipt-maker, prorated-rent]
sources:
  - "Ontario: rent increase guideline for 2026 is 2.1%, notice at least 90 days (Form N1), at least 12 months since the last increase or the start of the tenancy; units first occupied after 15 November 2018 are exempt. Ontario government, https://www.ontario.ca/page/residential-rent-increases, date checked 2026-12-08. Check the official source."
  - "British Columbia: maximum allowable increase for 2026 is 2.3%, notice of 3 full months on Form RTB-7, at least 12 months since the last increase or the start of the tenancy. Government of British Columbia, housing and tenancy pages on rent increases (gov.bc.ca), date checked 2026-12-08. Check the official source."
flow:
  - { icon: percent, label: "Pick place" }
  - { icon: calendar, label: "Dates" }
  - { icon: calculator, label: "New rent" }
  - { icon: check, label: "Start date" }
---

## What it does

Enter your current rent and the percentage increase and this tool gives the new monthly rent, the extra you pay each month and over a year, and the earliest date the increase can start. Two things set that date: the 12-month rule (rent can usually go up only once a year, 12 months after the tenancy began or the last increase) and the notice period (90 days in Ontario, 3 full months in British Columbia). It takes the later of the two and moves it to the next day rent is due, because an increase normally starts on a rent due date.

Presets fill in the Ontario 2026 guideline of 2.1% and the British Columbia 2026 maximum of 2.3%. Choose "Other" to type your own percentage and notice period for another province, state or country. The rules shown are summaries with the source and the date they were checked: always check the official source before relying on a date. Tenants can also compare costs with [[rent-compare]], and landlords can make a record of payments with [[rent-receipt-maker]]. Working out a post-dated payment plan? See [[rent-cheques]].

## How to use it

1. Pick Ontario, British Columbia or Other.
2. Type the current monthly rent. The percentage fills in itself; change it to try other numbers.
3. Pick the date the tenancy started or the rent last went up, the date you will give notice, and the day of the month rent is due.
4. Read the new rent and the earliest start date, and open "The working" to see each step.

## What each setting does

- **Increase (%)**: the guideline or maximum for the place you picked. If you type more than that, a warning appears, because a bigger increase normally needs special approval.
- **Tenancy started or rent last went up**: the 12-month clock starts here.
- **Day you plan to give notice**: the notice period counts from this day. If notice is sent by post or left at the door, deemed delivery days can change the date, so allow extra time.
- **Rent is due on day**: the start date is moved forward to the next due day.
- **Other**: type the notice as days or months.

## Worked example

Rent is $1,500. Ontario's 2026 guideline is 2.1%, so the new rent is 1,500 x 1.021 = $1,531.50, which is $31.50 more a month or $378.00 more over a year. The last increase was on 10 November 2025 and notice is given on 10 December 2026. Twelve months after the last increase is 10 November 2026, already past. Ninety days after 10 December 2026 is 10 March 2027, and with rent due on the 1st the earliest start date is 1 April 2027. In British Columbia at 2.3% the new rent would be $1,534.50, and three full months from the same notice date also lands on 1 April 2027.

## FAQs

**Is the percentage a legal limit everywhere?** No. These are rules for Ontario and British Columbia, with exceptions such as Ontario units first occupied after 15 November 2018. Check the official source for your own home.

**Does the landlord have to use the full percentage?** No. It is a maximum, not an amount they must charge.

**What if I am in another province or country?** Choose "Other" and type your own percentage and notice period.

**Is this legal advice?** No. It does the sums from the rules you pick. Always check the official source and your lease.
