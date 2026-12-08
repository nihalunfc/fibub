---
name: Plant watering schedule
num: 3753
shelf: everyday
code: T1553
section: garden-pool
title: "Plant watering schedule: when to water each plant, with calendar reminders"
summary: "Add each plant with how often it needs water and when you last watered it. See the next dates, what is overdue, and download a calendar file with repeating reminders."
status: live
ads: false
order: 3753
icon: calendar
works: offline
updated: 2026-12-08
related: [garden-planner, irrigation-scheduler, ics-calendar-tool, habit-tracker, grow-light-calculator]
sources:
  - "Calendar file: iCalendar format, RFC 5545 (IETF), one repeating all-day event per plant (RRULE FREQ=DAILY with an INTERVAL)."
  - "Watering intervals are the ones you type. Plants differ with light, pot size, season and soil, so check the plant's own care label."
flow:
  - { icon: pencil, label: "Add plants" }
  - { icon: calendar, label: "Next dates" }
  - { icon: check, label: "Water" }
  - { icon: download, label: "Calendar" }
---

## What it does

Most houseplants die from too much or too little water, and the usual cause is forgetting. This page keeps one list of your plants. Each has a name, a number of days between waterings and the date you last watered it. From those it works out the next watering date, sorts the list with the soonest first and puts anything late at the top as "overdue".

When you water a plant, tap "Watered today" and its next date moves forward. For a bigger garden, plan the beds with the [[garden-planner]] and the water needed with the [[irrigation-scheduler]]. To plan other repeating jobs, try the [[ics-calendar-tool]].

## How to use it

1. Edit the three sample plants or add your own with "Add a plant".
2. Type how many days between waterings and the date you last watered.
3. Read "Water these first" for plants that are overdue or due today.
4. Tap "Watered today" after watering.
5. Download the calendar file and open it to add repeating reminders to Google, Apple or Outlook calendar.

## What each setting does

- **Water every (days)**: the gap between waterings, from 1 to 365. A plant with a blank or zero gap is left out and the page says so.
- **Last watered**: the date it was last watered. Next watering is this date plus the gap.
- **Calendar file**: one all-day event per plant that repeats at the same gap. It starts on the next watering day, or today if the plant is overdue.
- **Remember my plants on this device**: off by default. When ticked, the list is kept in this browser only, with a Clear button.

## Worked example

A basil plant is watered every 3 days and was last watered on 10 June 2026. The next watering is 13 June. A monstera watered every 7 days since 1 June is next due on 8 June. If today is 10 June, the monstera is 2 days overdue and shows at the top.

## FAQs

**How often should I water?** It depends on the plant, the light, the pot and the season. Use the plant's care label as a start and change the number if the soil is still wet or very dry when the date comes.

**Does it change by season?** No. Change the gap yourself when the weather changes.

**Will the calendar update when I water?** The calendar file does not know. Change the date here and download again, or just tap "Watered today" on this page.
