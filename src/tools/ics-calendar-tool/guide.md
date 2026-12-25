---
name: Calendar file viewer
num: 3537
shelf: documents
code: T1437
section: events-lists
title: "Calendar file viewer: open, merge and export .ics files to CSV"
summary: "Open .ics calendar files, list the events with times in your own time zone, merge several calendars into one file without duplicates, and export the list to CSV."
status: live
ads: false
order: 3537
icon: calendar
works: offline
updated: 2026-12-07
related: [calendar-maker, bill-calendar, event-countdown]
sources:
  - "iCalendar format: RFC 5545, Internet Calendaring and Scheduling Core Object Specification (rfc-editor.org/rfc/rfc5545, checked 2026-12-07): line folding, text escaping, DTSTART, DTEND, DURATION, RRULE, TZID, UID."
  - "Time zone names and daylight saving rules come from your browser's own IANA time zone data. Check the official source for any event that matters."
flow:
  - { icon: file, label: "Open" }
  - { icon: clock, label: "Zone" }
  - { icon: table, label: "List" }
  - { icon: download, label: "Export" }
---

## What it does

An .ics file is a calendar saved as plain text. Phones, Google Calendar, Outlook and Apple Calendar all export and import them, but few apps let you simply look inside one. The calendar file viewer opens one or more .ics files and lists every event with its title, start, end, place and a plain-words summary of how it repeats.

Times are the hard part of calendar files. Some events are written in UTC, some name a time zone such as America/Toronto, some have no zone at all, and all-day events have only a date. The viewer converts the first two to the time zone you choose (your own by default) and shows the others exactly as written. You can merge several calendars into one file, with duplicate events removed, or export the list to CSV for a spreadsheet. To make a printable calendar instead, see [[calendar-maker]], and for dates that count down see [[bill-calendar]] and [[event-countdown]].

## How to use it

1. Choose your .ics files, several at a time if you like, or paste the text.
2. Check the time zone box. It starts as your own zone; type another such as Europe/London to see the same events there.
3. Read the list, which is in time order.
4. Press Download merged .ics to save all events in one file, or Download CSV for a spreadsheet.

## What each setting does

- **Time zone**: the zone used to show events that have a fixed moment in time (UTC or a named zone).
- **Floating events**: written with no zone, such as 08:00 on 7 December. They mean "8 in the morning wherever you are", so they are never converted and carry a note.
- **All-day events**: shown by date. The file stores the day after the last day; the viewer shows the real last day.
- **Merge**: events with the same UID count as one. The first file wins, and the calendar's time zone definitions are kept.

## Worked example

An event starts at 9:30 on 7 December 2026 in America/Toronto, which is winter time, five hours behind UTC. In UTC it shows as 2026-12-07 14:30, and in Asia/Kolkata, which is 5 hours 30 minutes ahead of UTC, as 2026-12-07 20:00. An event with RRULE FREQ=WEEKLY;BYDAY=MO,WE;COUNT=10 is shown as "Every week on Monday and Wednesday, 10 times". Merging two files that both contain the event with UID one@x keeps it once.

## FAQs

**Is my calendar uploaded?** No. Files are read in your browser and nothing is sent anywhere.

**Why does an event show a note about its zone?** Either it has no zone, or its zone name is one your browser does not know (some apps use their own names). It is then shown as written.

**Does it list every repeat of a weekly event?** No, it lists the series once with the rule in words, which keeps the list short.

**Will merging keep my reminders?** Yes. Each event is copied whole, including alarms and notes.

**Can I import the merged file?** Yes, most calendar apps accept an .ics file through their import option.
