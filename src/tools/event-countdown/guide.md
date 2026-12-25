---
name: Event countdown
num: 3273
shelf: everyday
code: T1254
section: reminders-travel
title: "Event countdown: days, hours and seconds to any date"
summary: "Type an event name, a date and time and its time zone to see live days, hours, minutes and seconds left, a progress bar and a link you can share. Nothing is stored."
status: live
ads: false
order: 3273
icon: clock
works: offline
updated: 2026-12-05
related: [date-calculator, classroom-timer, document-expiry, bill-calendar]
sources:
  - "Time zone rules come from your browser's built-in time zone database (the IANA list), so daylight saving changes are handled for you."
flow:
  - { icon: pencil, label: "Name it" }
  - { icon: calendar, label: "Date, zone" }
  - { icon: clock, label: "Watch" }
  - { icon: link, label: "Share" }
---

## What it does

Type what you are counting down to, pick the date and time, choose the time zone the event happens in, and the page shows the days, hours, minutes and seconds left, ticking live. A bar shows how much of the wait has passed since the day you started counting. When the moment arrives the page says so, and afterwards it counts up the days since.

It is for holidays, exams, weddings, launches, deadlines, birthdays and flights. The time zone matters: a 9:00 start in Tokyo is a different moment from 9:00 in Toronto, and this tool counts to the event's own 9:00 wherever you are sitting. To work out the exact number of days between two dates for a form or a contract, use the [[date-calculator]]; for a classroom-style minutes timer use the [[classroom-timer]], and for a reminder before a card or passport runs out the [[document-expiry]] tool.

## How to use it

1. Type the event name, for example "Holiday in Goa".
2. Pick the date and time. If you do not know the time, use 00:00 for the start of that day.
3. Choose the time zone of the event. Your own is already selected.
4. Optionally change "counting since" to the day you began waiting, so the bar starts from there.
5. Press **Copy result** for a one-line summary, **Copy share link** to send the countdown, or **Full screen** for a big display on a screen or projector.

## What each setting does

- **Event name**: the heading shown above the numbers and in the share link.
- **Date and time**: the moment you are counting to, written as a clock time in the zone below.
- **Time zone of the event**: where the event happens. Daylight saving is applied for that zone and date.
- **Counting since**: the day the bar starts from. The bar shows time passed divided by the whole wait.
- **Share link**: the whole countdown is written into the address after the # sign, so whoever opens it sees the same event. Nothing is saved on a server or in your browser.

## Worked example

Today is 5 December 2026 and you count down to 1 January 2027 at 00:00 in your own zone. That is exactly 27 days from midnight on the 5th, so on the morning of the 5th you see 26 days and some hours left, and the day-count drops by one at each midnight. If you started counting on 1 December, the bar reads about 4 of 31 days passed, near 13 percent.

## FAQs

**Does it keep counting when I close the tab?** The page needs to be open to show the numbers, but the event date is in the link, so opening the link again shows the right time at once.

**Why is my countdown an hour off after a clock change?** Check the time zone. Choose the zone where the event is, not a fixed offset, and the tool follows that place's daylight saving.

**Is the link private?** The name and date sit in the address, so anyone you send it to can read them. Do not put secrets in the name.

**Does it work offline?** Yes, once the page has loaded, the countdown keeps running with no internet.
