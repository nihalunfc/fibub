---
name: Cron explainer
num: 3110
shelf: everyday
code: T1091
section: web-servers
title: "Cron expression explainer: read a cron line and see the next run times"
summary: "Paste or build a 5-field cron line (or @daily and friends), read it in plain English and see the next 10 run times in your own time zone."
status: live
ads: false
order: 3110
icon: clock
works: offline
updated: 2026-12-05
related: [timestamp-converter, subnet-calculator, regex-tester, chmod-calculator]
sources:
  - "Standard five-field cron as described in the crontab(5) manual page (Vixie cron): minute, hour, day of month, month, day of week; fibub's own working."
flow:
  - { icon: pencil, label: "Cron line" }
  - { icon: book, label: "Read it" }
  - { icon: calendar, label: "Next runs" }
  - { icon: copy, label: "Copy" }
---

## What it does

A cron line is five short fields that tell a server when to run a job: `*/15 9-17 * * 1-5`. It is compact, easy to get wrong, and a mistake usually shows up only when the job fails to run at 3 a.m. This tool reads the line back to you in plain English and lists the next 10 times it will run, in your own time zone, so you can check it before you save it.

You can type or paste a line, pick one of the ready-made ones, or fill the five boxes one field at a time. Special words such as `@daily`, `@hourly`, `@weekly`, `@monthly` and `@yearly` work too. Everything runs in your browser. If the job deals with dates, [[timestamp-converter]] turns run times into Unix time, and [[regex-tester]] helps with the log lines that follow.

## How to use it

1. Type or paste a cron line in the top box, or use **Ready-made lines**.
2. Read the sentence under the box. If it is red, the message says which field is wrong.
3. Check the **Next 10 run times**. They start from now, in the time zone your device uses.
4. **Copy times** or **Copy cron line**.

## The five fields

- **Minute** 0 to 59, **Hour** 0 to 23, **Day of month** 1 to 31, **Month** 1 to 12 (or jan to dec), **Day of week** 0 to 6 with Sunday as 0 (or sun to sat; 7 also means Sunday).
- `*` means every value. `,` lists values (`1,15`). `-` is a range (`9-17`). `/` is a step (`*/15` is every 15th, `10-30/5` is 10, 15, 20, 25, 30).
- If both day of month and day of week are set (not `*`), cron runs on days that match **either** one, which surprises many people. The explanation says so.
- A server may use a different time zone from your device (many use UTC). The list here uses yours.

## Worked example

`*/15 9-17 * * 1-5` reads as "Every 15 minutes, between 9:00 AM and 5:59 PM, on weekdays (Monday to Friday)". That is 4 runs an hour for 9 hours, so 36 runs a day. `30 2 1 * *` reads as "At 2:30 AM, on the 1st of the month". `0 9,17 * * *` is 9:00 AM and 5:00 PM every day.

## FAQs

**Does it support seconds or a year field?** No. Standard cron has five fields. Some tools (Quartz, Spring, AWS) add seconds or a year, and use `?`; take those out or convert them first.

**Why do the run times differ from my server?** Servers often run in UTC and may observe daylight saving differently. Convert with a time-zone tool and compare.

**What does `@reboot` do?** It runs once when the machine starts, so there are no times to list.

**Is anything sent anywhere?** No. The line is read in your browser.
