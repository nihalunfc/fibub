---
name: Car maintenance log
num: 3285
shelf: vehicles
code: T1266
section: vehicle-running
title: "Car maintenance log: record services and see what is due next"
summary: "Log each service (date, odometer, item, cost, garage), set how often each job repeats by distance or months, and see what is due or overdue, plus your running cost per km or mile. Data stays in the tab unless you opt in."
status: live
ads: false
order: 3285
icon: calendar
works: offline
updated: 2026-12-05
related: [cost-per-mile, tyre-pressure, used-car-checklist, fuel-cost, tyre-age]
sources:
  - "The starting intervals (engine oil 10,000 km or 12 months, tyre rotation 10,000 km or 6 months, brake fluid every 24 months, air filter 20,000 km or 24 months, coolant 48 months) are generic examples chosen by fibub, not a manufacturer's schedule. Car makers differ widely and many give shorter or longer intervals. Always follow your owner's manual; every interval here is editable. Checked 2026-12-05: no single official figure exists for these."
  - "Everything else is arithmetic on what you type: next due = last service odometer + distance interval, and last service date + months interval; cost per km = total cost / distance between the first logged odometer reading and your current reading."
flow:
  - { icon: pencil, label: "Log service" }
  - { icon: sliders, label: "Intervals" }
  - { icon: calendar, label: "Due list" }
  - { icon: download, label: "CSV" }
---

## What it does

This is a simple service book for your car. Each time you service something, add a line with the date, the odometer reading, what was done, what it cost and which garage did it. Next to the log, a reminders table shows each repeating job (oil, tyre rotation, brake fluid, air filter, coolant), when it was last done and when it is next due by distance and by date, marked OK, due soon or overdue.

It also works out what your servicing costs per kilometre or mile. The intervals are only examples: check your owner's manual and change them to match. To see total motoring costs, use [[cost-per-mile]]; for tyre care see [[tyre-pressure]].

## How to use it

1. Choose km or miles, type the current odometer reading, and add a currency symbol if you like.
2. Add each service with the form. Pick the job from the list or type your own.
3. Edit the interval boxes in the reminders table to match your manual. Leave one blank if it only repeats by distance or by months.
4. Download the log as CSV, or choose a CSV file to import. The tab forgets everything when you close it unless you tick "Keep on this device".

## What each setting does

- **Distance and months intervals**: a job is due at whichever comes first. The table says "due soon" when you are within 10% of the distance or 30 days of the date.
- **Keep on this device**: off by default. Saves the log in this browser only; never uploaded. "Clear all" removes it.
- **Units**: km or miles are only labels; numbers are not converted when you switch.

## Worked example

Engine oil done at 50,000 km on 10 Jan 2025 with a 10,000 km / 12 month interval: next due at 60,000 km or 10 Jan 2026, whichever comes first. If you have driven from 45,000 to 58,000 km (13,000) and logged 180 of servicing, that is 0.0138 per km or 1.38 per 100 km.

## FAQs

**Is this a substitute for the manual?** No. Check your owner's manual and the maker's schedule.

**Where is my data?** Only in this tab, unless you tick the keep box; then only in this browser.

**Can I move it to another device?** Download the CSV and import it there.
