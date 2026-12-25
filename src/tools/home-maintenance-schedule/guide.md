---
name: Home maintenance schedule
num: 3779
shelf: everyday
code: T1619
section: moving-cleaning
title: "Home maintenance schedule: a repeating checklist for filters, alarms and gutters"
summary: "Start from a sensible list of home jobs with how often to do each one. Add the day you last did them to see what is due, then download repeating calendar reminders."
status: live
ads: false
order: 3779
icon: calendar
works: offline
updated: 2026-12-08
related: [cleaning-schedule-maker, bill-calendar, ics-calendar-tool, home-inventory]
sources:
  - "Smoke alarms: test monthly and replace the alarms about every 10 years (NFPA home fire safety guidance; local fire services give the same advice). The NFPA page could not be re-opened on 2026-12-08, so please check the official source from your own fire service."
  - "Other intervals (filters 3 months, gutters 6 months, servicing and dryer vents yearly) are common home-care rules of thumb, not law. Follow your appliance manuals and local rules. Next due = last done plus the months (a 31st moves to the month's last day). Calendar file: iCalendar format, RFC 5545 (IETF)."
flow:
  - { icon: check, label: "Pick tasks" }
  - { icon: calendar, label: "Last done" }
  - { icon: clock, label: "What's due" }
  - { icon: download, label: "Reminders" }
---

## What it does

Most home jobs are easy to do and easy to forget: the furnace filter, the smoke alarm test, the gutters. This page starts with a list of eleven common tasks and how often each is usually done. You add the day you last did each one, and it shows the next due date and what is overdue or coming up in the next 14 days. A task with no date counts as due today, so a fresh list tells you what to start on.

Every task can be renamed, changed or removed, and you can add your own. Then download a calendar file (.ics) where each task repeats on its own schedule with an alarm 3 days before. For cleaning rooms rather than the house itself, use the [[cleaning-schedule-maker]]. For paying the bills see the [[bill-calendar]], and to build a calendar file by hand there is the [[ics-calendar-tool]].

## How to use it

1. Look through the starting list and remove the jobs that do not apply, such as a boiler if you have none.
2. Type the day you last did each task. Leave it blank if you are not sure: it will show as due today.
3. Check the table, soonest first. Red means overdue, amber means due within 14 days.
4. Press Download reminders (.ics) and open the file in your calendar app, or copy the list.
5. Tick "Remember my list on this device" only if you want it kept for next time.

## What each setting does

- **Every (months)**: how often the job repeats. 12 is a year, 120 is 10 years.
- **Last done**: the day you did it. Next due is this day plus the months.
- **Remember my list**: off by default. Keeps the list in this browser only. Clear saved list removes it.

## Worked example

You change the furnace filter on 15 October 2026, and the task repeats every 3 months. Next due is 15 January 2027. A smoke alarm test last done on 31 January 2027, every 1 month, is due on 28 February 2027, because February has no 31st. The calendar file adds the first reminder and repeats it for about five years.

## FAQs

**Where do the intervals come from?** The smoke alarm advice (test monthly, replace about every 10 years) follows fire-safety guidance such as NFPA's. The other intervals are common rules of thumb. Your appliance manuals and local rules come first, so check the official source for your area.

**Why does a blank date mean due today?** If you have never done the job, or cannot remember, it is safest to treat it as due now.

**Does it send my list anywhere?** No. It stays on your device, and it is only kept if you tick the box.
