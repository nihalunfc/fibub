---
name: Sleep diary
num: 3776
shelf: everyday
code: T1616
section: sleep-cycles
title: "Sleep diary: track 1-2 weeks of sleep and see your sleep efficiency"
summary: "Log when you got into and out of bed, how long you took to fall asleep and how long you were awake in the night. See sleep efficiency, averages and a printable table for a doctor."
status: live
ads: false
order: 3776
icon: moon
works: offline
updated: 2026-12-08
related: [sleep-calculator, screen-break-planner, habit-tracker]
sources:
  - "Sleep efficiency = time asleep / time in bed, as used in sleep diaries. These numbers are estimates from what you remember, not measurements, and not medical advice."
  - "NHS, Insomnia, 'See a GP if' advice: https://www.nhs.uk/conditions/insomnia/ (checked 2026-12-08). It says to see a GP if changing your sleeping habits has not helped, or if you have had trouble sleeping for months. Talk to a doctor about any sleep worry; this page gives no target or diagnosis."
flow:
  - { icon: pencil, label: "Log nights" }
  - { icon: clock, label: "Time asleep" }
  - { icon: percent, label: "Efficiency" }
  - { icon: download, label: "Print" }
---

## What it does

A sleep diary is a short record of your nights. Each morning you note when you got into bed, how long you took to fall asleep, how long you were awake in the night and when you got up. This page turns that into **time in bed**, **time asleep** and **sleep efficiency** for each night, then averages them over 7 or 14 nights.

Sleep efficiency is time asleep divided by time in bed, as a percentage. If you were in bed 8 hours and asleep 7, it is 87.5%. It is an estimate based on what you remember, so treat it as a rough picture, not a medical result and not advice. To plan bedtimes around sleep cycles use [[sleep-calculator]], and to wind down from screens see [[screen-break-planner]].

## How to use it

1. Pick the first night and whether you want 7 or 14 nights.
2. For each night, enter the time you got into bed and the time you got out. Past midnight is fine: 23:00 to 07:00 is 8 hours.
3. Enter the minutes you took to fall asleep, the minutes you were awake in the night (in total) and how many times you woke up.
4. Read the averages. Press **Print** to print only the results table, for an appointment.

Leave a night blank to skip it. Blank nights are not counted.

## What each option does

- **Minutes to fall asleep**: time from getting into bed until you slept. It is taken off your time asleep.
- **Minutes awake in the night**: total time awake after first falling asleep. It is also taken off.
- **Times you woke up**: only counted for the average wake-ups a night.
- **Remember my diary on this device**: off by default; when ticked, your diary is kept in this browser only and never sent anywhere. **Clear saved diary** deletes it.

## Worked example

Night 1: in bed 23:00, out 07:00 is 480 minutes. You took 20 minutes to fall asleep and were awake 40 minutes, so you slept 420 minutes (7 h 00 min). Efficiency is 420 / 480 = 87.5%. Night 2: 23:30 to 06:30 is 420 minutes, minus 30 and 60 leaves 330 minutes, so 78.6%. Night 3: 22:45 to 06:45 is 480 minutes, minus 15 and 30 leaves 435, so 90.6%. The three-night average is 85.6%.

## FAQs

**What is a good sleep efficiency?** This page does not set a target, because needs differ and the number is only an estimate. Bring the printed table to a doctor if you are worried.

**When should I see a doctor?** The NHS says to see a GP if changing your sleeping habits has not helped your insomnia, or if you have had trouble sleeping for months (source above, checked 2026-12-08). Check the official source for your country.

**Is my diary sent anywhere?** No. It stays on your device, and is only kept between visits if you tick the remember box.

**Why do my minutes give an error?** Fall-asleep minutes plus awake minutes must be less than the time in bed.
