---
title: "How time zones and daylight saving work, and why the gap changes"
seoTitle: "How time zones and daylight saving work"
summary: "What UTC offsets mean, why India is 5 hours 30 minutes ahead, and why the gap between two cities shifts for a few weeks each spring and autumn."
tools: [world-clock, jet-lag-planner, timestamp-converter, date-calculator]
updated: 2026-12-05
sources:
  - "Time zone rules come from the IANA time zone database built into the visitor's browser (no outside service). Daylight-saving dates in the example (North America from 8 March 2026, the UK from 29 March 2026, Sydney back to standard time on 5 April 2026) are as the browser's IANA data gives them."
---

Calling a colleague in London from Toronto is easy to get wrong, because the gap between two cities is not fixed. Countries set their own offset from world time, some shift their clocks for summer, and they do not all shift on the same day. This article explains how time zones and daylight saving work, so you can see why the world clock shows what it does, whether you run a team across continents, call family abroad or plan a trip. If you are flying across those zones, the [[jet-lag-planner]] helps you adjust; to turn a Unix time from a log file into a date, use the [[timestamp-converter]]; and to count the days to a date, see the [[date-calculator]].

## What it is

**UTC** (Coordinated Universal Time) is the world's reference clock. Every place's local time is UTC plus or minus an **offset**:

**local time = UTC + offset**

- Toronto in winter is **UTC−05:00**: when it is 15:00 UTC, it is 10:00 in Toronto.
- Dubai is **UTC+04:00** all year.
- India is **UTC+05:30**. Offsets do not have to be whole hours; India chose a single zone near the middle of the country, and Nepal uses +05:45.

The difference between two places is just the difference of their offsets. Mumbai (+5:30) minus Toronto (−5:00) is 10 hours 30 minutes.

**Daylight saving time (DST)** moves clocks forward an hour in spring and back in autumn, so the offset itself changes. Canada and most of the USA move on the second Sunday in March; the UK and the EU on the last Sunday in March; Australia's south-east moves the other way, because its summer is our winter. India, the Gulf states, most of Saskatchewan and Arizona do not change at all.

So for a few weeks each year, the gap between two cities is an hour different from usual. Time zone rules are kept in the **IANA time zone database**, a public list of every zone's history and changes, named by cities such as "America/Toronto" and "Asia/Kolkata". Your browser carries a copy, which is why the world clock works offline and changes with the seasons by itself.

## How to use it

1. Type a city in **Add a city** and tap it in the list. Remove one with the cross on its card.
2. Read each card: the live time, the date, day, evening or night there, its UTC offset, and how far ahead of or behind you it is.
3. Tick **24-hour clock** if you prefer 13:00 to 1:00 PM.
4. In **Meeting time**, choose the date and time, and under **Time is in** the city that time belongs to.
5. Read the table: each city's local time, marked as working hours, early or late, or night.
6. Press **Copy link** to share your set of cities, or **Copy result** for the meeting times.

## A worked example

A team lead in Toronto holds a 10:00 call on Mondays with colleagues in London, Dubai, Mumbai and Sydney. Here is the same 10:00 Toronto time on three Mondays in spring 2026:

| City | 2 March | 16 March | 13 April |
|---|---|---|---|
| Toronto | 10:00 (UTC−05:00) | 10:00 (UTC−04:00) | 10:00 (UTC−04:00) |
| London | 15:00 | **14:00** | 15:00 (UTC+01:00) |
| Dubai | 19:00 | **18:00** | 18:00 |
| Mumbai | 20:30 | **19:30** | 19:30 |
| Sydney | 02:00 Tue | 01:00 Tue | **00:00 Tue** (UTC+10:00) |

On 8 March, Toronto moves forward, so everyone else's time for the call comes an hour earlier. London follows on 29 March, so by April the London gap is back to 5 hours. Sydney leaves its summer time on 5 April, so its gap shrinks from 16 hours to 14 in six weeks. London stays in working hours throughout; Dubai and Mumbai are always early evening; Sydney is always night.

## Checked with the tools

Each time in the table was worked out with the world clock's own code (`src/lib/world-clock-cities.ts`) in Node: `zonedToUtc()` turned 10:00 in Toronto into world time, `offsetMin()` and `fmtOffset()` gave each city's offset on that day, `relative()` the gap from Toronto, and `meetingFit()` the working-hours label. Node uses the same IANA database as a browser.

## Where it is used

- **Remote teams.** Picking a fair rotating meeting time, and spotting the weeks when the gap changes.
- **Families abroad.** Calling when it is evening for both, not 2 a.m. for one of you.
- **Live events and launches.** A webinar or sale at "10:00 ET" needs to be told to every region in its local time.
- **Travel.** Checking what time a connection lands in local time.
- **Trading and support desks.** Knowing which markets or offices are open now.

## Common mistakes

- **Assuming a fixed gap.** "London is 5 hours ahead" is wrong for about three weeks each spring and one week each autumn. Check the date.
- **Writing EST in summer.** Eastern Standard Time is UTC−5; in summer the east coast is on EDT, UTC−4. Writing the city, or "ET", avoids the mix-up.
- **Forgetting the date line.** A Monday 10:00 call in Toronto is Tuesday in Sydney. Look at the date, not just the hour.
- **Rounding India to 5 or 6 hours.** The extra 30 minutes matters for a meeting start.

## Questions people ask

**Why does daylight saving exist?** To move an hour of daylight from early morning, when many people sleep, to the evening. Whether it helps is still debated, and some places have dropped it.

**Why is the UK on GMT in winter but not in summer?** In winter, UK time equals UTC (often called GMT). In summer it is British Summer Time, UTC+01:00.

**Which places have no daylight saving?** Most of Asia and Africa, the Gulf states, India and places near the equator, where day length barely changes.
