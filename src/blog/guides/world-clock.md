---
title: "How time zones and daylight saving work, and why the gap changes"
seoTitle: "How time zones and daylight saving work"
summary: "What UTC offsets mean, why India is 5 hours 30 minutes ahead, and why the gap between two cities shifts for a few weeks each spring and autumn."
tools: [world-clock, jet-lag-planner, timestamp-converter, date-calculator]
updated: 2026-12-07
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

The chart runs the same functions for every day of 2026, still at 10:00 in Toronto, and plots how far ahead each city is.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="London is 5 hours ahead most of the year and 4 for three weeks in March and one week at the end of October; Mumbai is 10.5 or 9.5; Sydney swings between 14 and 16." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Hours ahead of Toronto through 2026</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Hours ahead of Toronto through 2026</text><line x1="58" x2="546" y1="237.6" y2="237.6" style="stroke:var(--line)"/><text x="52" y="241.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="208.7" y2="208.7" style="stroke:var(--line)"/><text x="52" y="212.7" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="122.1" y2="122.1" style="stroke:var(--line)"/><text x="52" y="126.1" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="93.3" y2="93.3" style="stroke:var(--line)"/><text x="52" y="97.3" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="64.4" y2="64.4" style="stroke:var(--line)"/><text x="52" y="68.4" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="99.6" x2="99.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="99.6" y="269" text-anchor="middle" style="fill:var(--muted)">F</text><line x1="137.1" x2="137.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="137.1" y="269" text-anchor="middle" style="fill:var(--muted)">M</text><line x1="178.7" x2="178.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="178.7" y="269" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="218.9" x2="218.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="218.9" y="269" text-anchor="middle" style="fill:var(--muted)">M</text><line x1="260.4" x2="260.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="260.4" y="269" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="300.7" x2="300.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="300.7" y="269" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="342.2" x2="342.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="342.2" y="269" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="383.8" x2="383.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.8" y="269" text-anchor="middle" style="fill:var(--muted)">S</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">O</text><line x1="465.6" x2="465.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="465.6" y="269" text-anchor="middle" style="fill:var(--muted)">N</text><line x1="505.8" x2="505.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="505.8" y="269" text-anchor="middle" style="fill:var(--muted)">D</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Month</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours ahead</text><path d="M58 223.1L145.1 223.1L146.5 237.6L173.3 237.6L174.6 223.1L454.8 223.1L456.2 237.6L464.2 237.6L465.6 223.1L546 223.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 165.4L145.1 165.4L146.5 179.9L464.2 179.9L465.6 165.4L546 165.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 143.8L145.1 143.8L146.5 158.2L464.2 158.2L465.6 143.8L546 143.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 64.4L145.1 64.4L146.5 78.9L182.7 78.9L184 93.3L426.7 93.3L428 78.9L464.2 78.9L465.6 64.4L546 64.4" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">London</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="143.2" y="40" style="fill:var(--muted)">Dubai</text><line x1="189.2" x2="201.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="205.2" y="40" style="fill:var(--muted)">Mumbai</text><line x1="258.4" x2="270.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="274.4" y="40" style="fill:var(--muted)">Sydney</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>How many hours ahead of Toronto each city is at 10:00 Toronto time, every day of 2026, from the world clock's offsetMin() and the IANA data built into Node. Each jump is one place changing its clocks; the short dips and bumps are the weeks when only one side has changed.</figcaption></figure>
<!-- /fig:gap -->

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
