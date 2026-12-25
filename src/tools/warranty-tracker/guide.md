---
name: Warranty tracker
num: 3755
shelf: everyday
code: T1555
section: lists-habits
title: "Warranty tracker: see when each warranty ends, with calendar reminders"
summary: "List what you bought, the purchase date and the warranty months. See the end date and days left for each item, which warranties have expired, and download calendar reminders."
status: live
ads: false
order: 3755
icon: check
works: offline
updated: 2026-12-08
related: [document-expiry, subscription-tracker, bill-calendar, ics-calendar-tool]
sources:
  - "End date = purchase date plus the warranty months (a purchase on the 31st moves to the month's last day). Calendar file: iCalendar format, RFC 5545 (IETF)."
  - "A maker's or shop's warranty can start on another date or have its own terms, and consumer law may add more cover. Check your receipt and the official source for your country."
flow:
  - { icon: pencil, label: "Add items" }
  - { icon: calendar, label: "End dates" }
  - { icon: clock, label: "Days left" }
  - { icon: download, label: "Reminders" }
---

## What it does

Warranties are easy to lose track of. A laptop, a washing machine and a pair of headphones each have their own length, and the repair that was free last month may cost money this month. This page keeps one list. Type each item, the day you bought it and the warranty in months, and it shows the end date, the days left and a status: covered, ending within 60 days, or expired.

Expired items are listed on their own so you know what is no longer covered. For papers such as passports and licences use [[document-expiry]]. For monthly payments see the [[subscription-tracker]], and for bills see the [[bill-calendar]].

## How to use it

1. Edit the sample items or choose "Add an item".
2. Type the item, the purchase date and the warranty months.
3. Choose how long before the end you want a reminder.
4. Read the table, soonest end first. Fix anything that ends soon while you can still claim.
5. Download the .ics file and open it to add the reminders to your calendar.

## What each setting does

- **Warranty (months)**: from 1 to 600. A blank or zero is left out, and the page tells you.
- **Remind me**: how long before the end date the calendar alarm rings, from 1 week to 3 months.
- **Ending soon**: any warranty with 60 days or fewer left.
- **Calendar file**: one all-day event on each end date. Warranties that have already ended are left out.
- **Remember my list on this device**: off by default. When ticked, the list stays in this browser only, with a Clear button. Never type serial or account numbers.

## Worked example

A laptop bought on 15 March 2025 with a 24-month warranty ends on 15 March 2027. If today is 8 December 2026, that leaves 97 days, so it shows as covered. A kettle bought on 31 January 2024 with a 1-month warranty ends on 29 February 2024, so the page shows it as expired.

## FAQs

**When does a warranty start?** Usually on the purchase or delivery date, but some start when you register the product. Check the paperwork and the official source for your country.

**Does it replace my receipt?** No. Keep the receipt or order email as proof of purchase.

**Why is my warranty shorter than the page says?** A maker's warranty may exclude parts, so read its terms.
