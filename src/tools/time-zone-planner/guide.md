---
name: Time zone planner
num: 3548
shelf: everyday
code: T1448
section: plan-time
title: "Time zone planner: find a meeting time across time zones"
summary: "Pick the cities on your call and a date, see everyone's local time side by side coloured by working hours, and copy the best slot or save it as a calendar file."
seoTitle: "Time zone meeting planner (free online tool)"
status: live
ads: false
order: 3548
icon: clock
works: offline
updated: 2026-12-07
related: [world-clock, jet-lag-planner, calendar-maker]
sources:
  - "Time zones and daylight saving: the IANA Time Zone Database as built into your browser (iana.org/time-zones; ECMA-402 Intl.DateTimeFormat), checked 2026-12-07. Governments change clock rules at short notice, so check the official source for dates close to a change."
  - "Calendar file format: RFC 5545 iCalendar (rfc-editor.org/rfc/rfc5545), checked 2026-12-07. The file stores the start in UTC, so every calendar app shows it in the reader's own time."
flow:
  - { icon: pencil, label: "Add people" }
  - { icon: calendar, label: "Pick date" }
  - { icon: check, label: "Pick slot" }
  - { icon: copy, label: "Copy or save" }
---

## What it does

Booking a call with people in Toronto, Dubai, London and India means doing sums in your head: 9:30 in Toronto is 20:00 in Kolkata, and 18:30 in Dubai. This planner does the sums for you. Add the places, pick a date, and it lays out the whole day half hour by half hour, one column per person, showing each person's own local time. Cells are green when that person is in working hours, amber when it is within two hours of them, and plain when it is night or off time.

The best times are listed at the top: the start times when the most people are working. Tap a row to pick a start time and you get a line you can paste into a message, plus a calendar file (.ics) you can open in any calendar app. Daylight saving is handled for the date you choose, because the times come from your browser's own time zone data. Nothing you type leaves your browser. To see live clocks use [[world-clock]], to plan your own body clock for a long flight use [[jet-lag-planner]], and to print a monthly planner use [[calendar-maker]].

## How to use it

1. Check the list of people. It starts with your own zone, India, Toronto, Dubai and London. Type a city, country or zone in "Add a place" and tap a match to add it; press Remove to drop one.
2. Pick the date of the call. Zones that change clocks (such as Toronto and London) will show their offset for that date.
3. Set each person's working hours if they differ from 9:00 to 17:00. Overnight shifts work too: set the end earlier than the start.
4. Read the best times at the top, or tap any row in the grid. Choose the call length so only start times that fit are suggested.
5. Press Copy the line, or Download calendar file to get an .ics with your meeting title.

## What each setting does

- **Date**: the day of the grid, starting at midnight in the first person's zone.
- **Call length**: the best times only list starts where the whole call fits inside the overlap.
- **Starts and Ends**: that person's working hours. A slot counts as working only if the whole half hour is inside.
- **+1 or -1**: that person's date is the next or previous day compared with the first person's date.

## Worked example

Wednesday 9 December 2026, with Toronto first. At 9:30 in Toronto (UTC-5 in winter) it is 14:30 in London, 18:30 in Dubai (UTC+4) and 20:00 in Kolkata (UTC+5:30). With everyone working 9:00 to 17:00, Toronto and London overlap from 9:00 to 12:00 Toronto time, and Kolkata is outside hours. The copyable line reads: Wed 9 Dec, 9:30 Toronto / 20:00 Kolkata / 18:30 Dubai / 14:30 London.

## FAQs

**Does it handle daylight saving?** Yes. Offsets are worked out for the date you pick, so the same call in July shows Toronto at UTC-4. Between a clock change in one country and another, the gap between two cities can shift by an hour.

**Why is there no time that suits everyone?** Some pairs, such as Vancouver and India, have almost no shared working time. The planner then shows the start times that suit the most people and names who is outside hours.

**Does the calendar file keep the zone?** It stores the start in UTC. Each person's calendar app converts it to their own zone when they open it.

**Are my details stored?** No. Names and times stay on this page and are gone when you close it.
