---
name: World clock
num: 3272
shelf: everyday
code: T1253
section: plan-time
title: "World clock: live time in many cities and a meeting time across time zones"
summary: "Add cities to see live clocks, day or night and the hours ahead of or behind you. Pick a meeting time and see what it is in every city. Share the set of cities as a link."
status: live
ads: false
order: 3272
icon: clock
works: offline
updated: 2026-12-05
related: [timestamp-converter, jet-lag-planner, date-calculator, military-time-converter]
flow:
  - { icon: search, label: "Add cities" }
  - { icon: clock, label: "Live clocks" }
  - { icon: calendar, label: "Meeting time" }
  - { icon: link, label: "Share link" }
---

## What it does

The world clock shows the time right now in as many cities as you like, ticking every second. Next to each city you see the date, whether it is day, evening or night there, its offset from UTC, and how many hours it is ahead of or behind you. About 150 cities are built in, including many in Canada, the USA, the UK, India and the Gulf states, plus UTC.

Below the clocks is a meeting planner. Pick a date and a time in one city, and the page shows the same moment in every other city on your list, marked as working hours, early or late, or night, so you can find a time that is fair to everyone. Time zones come from your browser's own time zone data, so daylight saving changes are handled for you. If you are setting a trip, see the [[jet-lag-planner]]; to convert a Unix time, use the [[timestamp-converter]]; and for the number of days between dates, the [[date-calculator]].

## How to use it

1. Start typing a city in the box and tap it in the list to add it. Tap the cross on a card to remove it.
2. Read each clock. "Ahead of you" means it is later there than where you are.
3. In the meeting planner, choose the date, the time and the city that time is in.
4. Press Copy link to share your list of cities. Anyone who opens the link sees the same cities.

## What each setting does

- **24-hour clock**: switches between 13:00 and 1:00 PM.
- **Time is in**: the city (or your own place) the meeting time you typed belongs to.
- **Working hours**: 9:00 to 17:00 local time. 7:00 to 9:00 and 17:00 to 21:00 are marked early or late, and the rest is night.
- **Day, evening, night**: day is 6:00 to 18:00, evening 18:00 to 21:00.

## Worked example

You are in Toronto and want a call at 9:00 AM on 7 December 2026. Toronto is on UTC−05:00 then, so that is 14:00 in London (UTC+00:00), 19:30 in Mumbai (UTC+05:30) and 18:00 in Dubai (UTC+04:00). London and Dubai are in working hours or just after, and Mumbai is early evening. In July, Toronto is on UTC−04:00, so the same 9:00 AM becomes 14:00 in London (UTC+01:00) and 18:30 in Mumbai.

## FAQs

**Does it need the internet?** No. Time zones come from your browser, so it works offline once the page is open.

**Why is my city missing?** Pick a city in the same time zone. The list holds about 150 big cities.

**Is anything sent about me?** No. Your own time zone is read from your browser and stays there. The link holds only the city names you chose.
