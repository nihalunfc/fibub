---
name: Pet health record
num: 3778
shelf: everyday
code: T1618
section: pet-care
title: "Pet health record: vaccines, medicines, vet visits and weights in one place"
summary: "Keep your pet's vaccines, medicines, vet visits and weights in one list. See what is overdue or due soon, track weight changes, print a record and download calendar reminders."
status: live
ads: false
order: 3778
icon: calendar
works: offline
updated: 2026-12-08
related: [pet-food-calculator, dog-age-calculator, ics-calendar-tool, document-expiry, chicken-coop-size]
sources:
  - "Due dates are the dates you type, taken from your vet's advice. The page does not know which vaccines or treatments your pet needs. Calendar file: iCalendar format, RFC 5545 (IETF)."
  - "Ask your vet which vaccines, medicines and check-ups suit your pet and your country, and check the official source."
flow:
  - { icon: pencil, label: "Add records" }
  - { icon: calendar, label: "Next due" }
  - { icon: chart, label: "Weights" }
  - { icon: download, label: "Reminders" }
---

## What it does

Vet papers get lost and due dates slip by. This page keeps one record for each pet: vaccines, medicines, vet visits, weigh-ins and anything else. When your vet gives a "next due" date, type it in and the page shows what is overdue, what is due within 30 days and what is further away. Weights are collected per pet, with the change from the first to the latest.

The page does not know what your pet needs: the dates are the ones you type, from your vet. Feed amounts for a given weight are on [[pet-food-calculator]], and a rough age in human years is on [[dog-age-calculator]]. For your own papers, see [[document-expiry]].

## How to use it

1. Add a record: pet name, type, date it happened, details (for example "Rabies") and, if the vet gave one, the next due date. For a weigh-in choose Weight and type the number.
2. Choose kg or lb for weights.
3. Read **Coming up** for what is due, **Weights** for the trend and **History** for everything, newest first.
4. Press **Print** to print these three sections, or **Download reminders (.ics)** to add due dates to a calendar.

## What each option does

- **Next due**: the date of the next dose or visit. A due date is hidden once a newer record of the same pet, type and details exists, so a new rabies shot replaces the old reminder.
- **Remind me**: how long before each due date the calendar alarm rings. Dates that have passed are left out of the file.
- **Remember my records on this device**: off by default; when ticked, the records are kept in this browser only and never sent anywhere. **Clear saved records** deletes them. Do not type microchip or licence numbers.

## Worked example

Bella had a rabies shot 395 days ago, with next due 30 days ago, and a check-up 60 days ago with next due in 10 days. Coming up shows rabies "30 days overdue" and the check-up "10 days left". The summary reads "2 things to do: 1 overdue, 1 due within 30 days." Bella weighed 24 kg 120 days ago and 24.8 kg 10 days ago, so Weights shows "24 kg to 24.8 kg (+0.8 kg over 2 weigh-ins)". If you then add a new rabies record dated today with a next due date a year ahead, the overdue line disappears and the new date takes its place.

## FAQs

**Which vaccines does my pet need?** This page cannot tell you. Ask your vet, and check the official source for your country.

**Can I keep records for more than one pet?** Yes. Use each pet's name on its records; weights are grouped by name.

**Is the record sent anywhere?** No. It stays on your device and is only kept if you tick the remember box.

**How do I take it to the vet?** Press Print and save it as a PDF or print it on paper.
