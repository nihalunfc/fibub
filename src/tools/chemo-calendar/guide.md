---
name: Chemotherapy cycle calendar
num: 4534
shelf: documents
code: T2234
section: health-logs
title: "Chemotherapy cycle calendar: treatment days, blood tests and low-count days"
summary: "Type your chemotherapy plan (start date, cycle length, number of cycles, treatment days) and get every treatment day, blood test and low-count window on a calendar, with delays handled and an .ics file for your phone. It never suggests a drug or dose."
status: live
ads: false
order: 4534
icon: calendar
works: offline
updated: 2026-12-19
related: [side-effect-diary, chemo-blood-counts, medicine-schedule]
sources:
  - "Dates are fibub's own arithmetic on the plan you type: cycle n starts (n − 1) × cycle length days after cycle 1, plus any delays. It is not a treatment rule."
  - "Low blood counts (nadir) commonly fall around days 7 to 14 of many chemotherapy cycles: Cancer Research UK, Blood cell counts and chemotherapy; American Cancer Society, Low white blood cell counts (neutropenia). Your team gives the timing for your treatment. Checked 19 December 2026."
flow:
  - { icon: pencil, label: "Plan" }
  - { icon: calendar, label: "Dates" }
  - { icon: download, label: ".ics file" }
---

## What it does

Chemotherapy is given in **cycles**: a treatment day (or a few) followed by rest days so the body can recover, repeated every 2, 3 or 4 weeks. Keeping track of which day of which cycle it is, when the next blood test falls and when infection risk is highest is hard, especially when a cycle is delayed. Type in the plan your cancer team gave you and this tool lays out every date: treatment days, blood tests before each cycle, the days when blood counts are usually lowest, and any reminders you add, such as an injection on day 2.

See it as a month calendar or a table, download an .ics file that adds every date (with a reminder the day before) to Google Calendar, Apple Calendar or Outlook, or print it as a PDF. When a cycle is delayed, type the delay and every later date moves.

Log how you feel each day in the [[side-effect-diary]], track your counts in [[chemo-blood-counts]], and list what to ask at the next appointment with the [[oncology-questions|questions builder]].

## How to use it

1. Choose the first day of cycle 1 and type the cycle length (for example 21 days), the number of cycles and the treatment days ("1", or "1, 8" for day 1 and day 8).
2. Choose when the blood test usually is.
3. Keep the low-count window ticked and set its days if your team gave you different ones.
4. Add other reminders as "day: what", and any delayed cycle as "cycle: days".
5. Download the calendar file or print the table.

## What each setting does

- **Days in each cycle**: day 1 of the next cycle comes this many days after day 1 of the last.
- **Treatment on day(s)**: days within the cycle when you have treatment.
- **Blood test**: a reminder the chosen number of days before each cycle starts.
- **Low-count window**: shaded days when infection risk is usually highest.
- **Delayed cycles**: "3: 7" means cycle 3 started 7 days late; cycles 4, 5 and 6 move too.
- **Remember my plan**: off by default. When ticked, the plan is kept in this browser only, never sent anywhere, and the button clears it.

## Worked example

Four 21-day cycles starting on Tuesday 5 January 2027 with treatment on day 1 give treatment days on 5 January, 26 January, 16 February and 9 March, and the plan ends on 5 April, 84 days after it began. If cycle 3 is delayed by a week, cycles 3 and 4 move to 23 February and 16 March and the plan takes 91 days.

## FAQs

**Why are blood counts low in the middle of a cycle?** Chemotherapy slows the bone marrow, so white cells, platelets and red cells fall for a while, then recover before the next cycle.

**What should I do if I get a temperature?** During chemotherapy, a temperature of 38 °C (100.4 °F) or more, or feeling suddenly unwell, needs an urgent call to the helpline your team gave you, day or night.

**Is my plan stored or sent anywhere?** Not unless you tick "Remember my plan", and even then only in this browser.

This page works out dates only. It never suggests a drug, a dose or a schedule; follow your cancer team.
