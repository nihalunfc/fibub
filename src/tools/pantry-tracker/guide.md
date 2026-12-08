---
name: Pantry tracker
num: 3777
shelf: everyday
code: T1617
section: food-safety
title: "Pantry tracker: see what to use first, with use-by dates and reminders"
summary: "List what is in your pantry, fridge and freezer with the date on the pack. See what is past its date or due soon, and download a CSV or calendar reminders."
status: live
ads: true
order: 3777
icon: check
works: offline
updated: 2026-12-08
related: [food-storage-times, meal-planner, grocery-list-maker, document-expiry, emergency-kit-builder]
sources:
  - "Days left = date on the pack minus today. 'Use by' is a safety date; 'best before' is about quality. Calendar file: iCalendar format, RFC 5545 (IETF)."
  - "The page gives no storage times. Check the pack and the official food safety source for your country."
flow:
  - { icon: pencil, label: "Add food" }
  - { icon: calendar, label: "Dates" }
  - { icon: clock, label: "Use first" }
  - { icon: download, label: "CSV or .ics" }
---

## What it does

Food is wasted when it is pushed to the back of a shelf. This page keeps one list of what you have, where it is kept (pantry, fridge or freezer) and the date on the pack. It sorts the soonest date to the top and marks each item as past its date, to use within 7 days, or fine.

Use it before shopping to see what needs eating first. For how long opened or cooked food keeps, see [[food-storage-times]], plan meals around the "use soon" items with [[meal-planner]], and make your next shop with the [[grocery-list-maker]].

## How to use it

1. Add an item: name, where it is kept, whether the date is **Use by** or **Best before**, the date and, if you like, how much.
2. Read "Use these first". Filter by pantry, fridge or freezer.
3. Pick when you want a reminder and press **Download reminders (.ics)** to add the dates to a calendar app, or press **Download CSV** for a spreadsheet.

## What each option does

- **Use by**: a safety date. Do not eat the food after it.
- **Best before**: a quality date. The food may still be safe after it, but look, smell and check the pack.
- **Remind me**: how many days before each date the calendar alarm rings. Items already past their date are left out of the file.
- **Remember my list on this device**: off by default; when ticked, the list is kept in this browser only and never sent anywhere. **Clear saved list** deletes it.

## Worked example

Today you have milk (fridge, use by in 2 days), pasta (pantry, best before in 200 days) and chicken thighs (freezer, use by 3 days ago). Sorted by date the table shows chicken first ("3 days ago", past its date), milk second ("2 days left", use soon) and pasta last (fine). The summary reads "3 items: 1 past the date, 1 to use within 7 days." With a 1-day reminder, the .ics file holds two events (milk and pasta) because the chicken date has passed.

## FAQs

**Is it safe to eat food past its date?** Never for "use by". "Best before" is about quality, so check the food. Follow the official food safety advice for your country.

**Does this page know how long food keeps?** No. You type the date from the pack.

**Is my list sent anywhere?** No. It stays on your device and is only kept if you tick the remember box.

**Can I open the CSV in a spreadsheet?** Yes. It has the item, place, quantity, date type, date, days left and status.
