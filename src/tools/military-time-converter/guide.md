---
name: Military time converter
num: 4270
shelf: everyday
code: T1970
section: plan-time
title: "Military time converter: 24-hour time to 12-hour AM/PM and back"
summary: "Turn 24-hour (military) time into 12-hour AM/PM and back, see how it is said aloud, add a time zone letter, and use the full 24-hour chart."
status: live
ads: false
order: 4270
icon: clock
works: offline
updated: 2026-12-08
related: [world-clock, time-decimal-converter, date-calculator, timestamp-converter]
sources:
  - "24-hour clock and spoken forms (hundred hours, oh for a zero in the minutes): common military, aviation and healthcare practice; standard arithmetic, no outside rates. Not re-opened on 2026-12-08."
  - "Time zone letters (A to M without J, N to Y, Z for UTC): the NATO military time zone designators; the letters follow whole-hour offsets from UTC and ignore daylight saving. Not re-opened on 2026-12-08; check the official source for operational use."
flow:
  - { icon: pencil, label: "Type time" }
  - { icon: convert, label: "Convert" }
  - { icon: copy, label: "Copy" }
---

## What it does

Military time counts the hours from 00 to 23 with no AM or PM, written as four digits such as 1830. This tool turns 24-hour time into 12-hour AM/PM and back, shows how the time is said aloud ("fifteen hundred hours"), and lists the whole day in one chart.

It also writes a time zone letter on the end (1830Z), for people who work with UTC. To compare times between cities use the [[world-clock]], and to add up hours and minutes use the [[time-decimal-converter]].

## How to use it

1. To go from 24-hour to 12-hour, type the time in the first box. 1830, 18:30 and 18.30 all work, and so does 730 for 07:30.
2. To go the other way, pick the hour, the minute and AM or PM in the second box.
3. Optionally pick your hours from UTC to see the zone letter added.
4. Press Copy result to keep the answer.

## What each setting does

- **24-hour time**: four digits, hours then minutes. 2400 is read as the end of the day (midnight, 12:00 AM).
- **Hour, Minute, AM or PM**: the 12-hour time you want in 24-hour form.
- **Hours from UTC**: adds the military zone letter. Z is UTC itself ("Zulu"). The letters follow whole-hour offsets and ignore daylight saving.

## Worked example

1830 is 6:30 PM and is said "eighteen thirty hours". 6:30 PM turns back into 1830. Midnight is 0000 (or 12:00 AM), noon is 1200 (12:00 PM), and 1500 on the hour is "fifteen hundred hours". 0745 is said "zero seven forty-five hours" and 1405 "fourteen oh five hours".

## FAQs

**Is 12 AM 0000 or 1200?** 12 AM is midnight, 0000. 12 PM is noon, 1200.

**What is the difference between 0000 and 2400?** Both mean midnight. 0000 starts a day and 2400 is used for the end of the day; 2401 is not valid.

**What does the letter on the end mean?** It names the time zone: Z is UTC, A to M (no J) are east of UTC and N to Y are west. Check the official source if it matters for orders, flights or records.

Not for navigation or safety-critical use.
