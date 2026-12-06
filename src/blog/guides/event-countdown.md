---
title: "How countdowns handle time zones and daylight saving clock changes"
seoTitle: "How countdowns handle time zones and clock changes"
summary: "Why a countdown can be an hour off, how an event's own time zone fixes the moment, and what a spring-forward night does to the days and hours left."
tools: [event-countdown, date-calculator, world-clock, classroom-timer]
updated: 2026-12-06
sources:
 - "Time zone rules come from your browser's built-in time zone database (the IANA list), so daylight saving changes are handled for you."
---

A countdown looks like the simplest thing a computer can do: take the event time, subtract now, show the difference. Yet countdowns are often an hour off, or show different numbers for friends in different countries. The reason is that "9:00 on 14 March" is not one moment until you say where. This article explains how a date, a time and a time zone become a single instant, and why the spring clock change makes one day only 23 hours long. To count the exact days between two dates for a form or contract, use the [[date-calculator]]; to see what time it is right now in several cities, open the [[world-clock]]; and for a short minutes-and-seconds timer in a classroom or meeting, try the [[classroom-timer]].

## What it is

**Wall time and instants.** A wall time is what a clock on the wall shows: "14 March 2027, 09:00". An instant is one moment for the whole planet, usually counted in UTC (Coordinated Universal Time). To turn one into the other you need the **offset**: how far that place's clocks are from UTC on that date. Toronto is UTC−5 in winter and UTC−4 in summer; Kolkata is UTC+5:30 all year.

**Time zones are rules, not offsets.** "America/Toronto" or "Europe/London" is a named zone from the IANA time zone database, which your browser carries. So choosing the event's zone, rather than a fixed "UTC−5", lets the tool pick the right offset for the event's own date.

**The countdown itself.** Once the event is an instant, the tool works out

time left = event instant − now

and splits it into days (86,400 seconds each), then hours, minutes and seconds. Because it counts real elapsed seconds, a night when the clocks jump forward simply has one hour fewer in it.

**The progress bar.** If you give a "counting since" date, the bar shows

share passed = (now − start) ÷ (event − start)

where the start is midnight of that day in the event's zone.

**The share link.** The event name, date, time, zone and start date are written into the page address after the # sign. Nothing is stored on a server.

## How to use it

1. Open the Event countdown and type the **Event name**.
2. Set the **Date and time**. If only the day matters, use 00:00.
3. Choose the **Time zone of the event**: where it happens, not where you are. Your own zone is selected to start with.
4. Optionally set **Counting since (for the bar)** to the day you started waiting.
5. Watch the days, hours, minutes and seconds tick down. **Copy result** gives a one-line summary, **Copy share link** a link others can open, and **Full screen** a big display.

## A worked example

Priya in Toronto is counting down to a race that starts at **09:00 on Sunday 14 March 2027**, Toronto time. She checks at midnight at the start of **6 December 2026**.

- 6 December to 14 March is **98 days**, so you might expect 98 days 9 hours.
- But 14 March 2027 is the day clocks in Canada and the US spring forward, at 02:00, from UTC−5 to UTC−4. That morning has only 23 hours, so the countdown shows **98 days 8 hours**, or **2,360 hours** in all.
- The start is 13:00 UTC. Priya's cousin in Kolkata, with the same link, sees the same countdown; for her the race starts at **18:30** local time.
- Priya set **Counting since** to 1 November 2026. Midnight that day was still summer time (the clocks went back at 02:00 that night), and from it to the race is **3,201 hours**. By midnight on 6 December, 35 days and the extra hour, **841 hours**, have passed, so the bar is at 841 ÷ 3,201 = about **26%**.

## Checked with the tools

The countdown's maths sits inside its page (`src/tools/event-countdown/Tool.astro`), so the chart script copies its `offsetAt()` and `toUtc()` functions line for line. Run in Node, with the same built-in time zone data a browser uses, they gave 98 days 8 hours (2,360 hours) for the example, 13:00 UTC for the start and 26.27% for the bar. The chart uses the same `toUtc()` to measure the length of every day in March 2027, from one local midnight to the next, in three zones. Toronto has its 23-hour day on 14 March, London on 28 March, and Kolkata, which has no daylight saving, stays at 24 hours.

<!-- fig:days -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Every day is 24 hours except 14 March in Toronto (23 hours) and 28 March in London (23 hours); Kolkata stays at 24." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Hours in each day of March 2027, midnight to midnight</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Hours in each day of March 2027, midnight to midnight</text><line x1="58" x2="546" y1="186.5" y2="186.5" style="stroke:var(--line)"/><text x="52" y="190.5" text-anchor="end" style="fill:var(--muted)">23</text><line x1="58" x2="546" y1="95.5" y2="95.5" style="stroke:var(--line)"/><text x="52" y="99.5" text-anchor="end" style="fill:var(--muted)">24</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="155.6" y="249" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="269.5" x2="269.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="269.5" y="249" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="383.3" x2="383.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="383.3" y="249" text-anchor="middle" style="fill:var(--muted)">21</text><line x1="497.2" x2="497.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="497.2" y="249" text-anchor="middle" style="fill:var(--muted)">28</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Day of March 2027</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours in the day</text><path d="M58 95.5L74.3 95.5L90.5 95.5L106.8 95.5L123.1 95.5L139.3 95.5L155.6 95.5L171.9 95.5L188.1 95.5L204.4 95.5L220.7 95.5L236.9 95.5L253.2 95.5L269.5 186.5L285.7 95.5L302 95.5L318.3 95.5L334.5 95.5L350.8 95.5L367.1 95.5L383.3 95.5L399.6 95.5L415.9 95.5L432.1 95.5L448.4 95.5L464.7 95.5L480.9 95.5L497.2 95.5L513.5 95.5L529.7 95.5L546 95.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 95.5L74.3 95.5L90.5 95.5L106.8 95.5L123.1 95.5L139.3 95.5L155.6 95.5L171.9 95.5L188.1 95.5L204.4 95.5L220.7 95.5L236.9 95.5L253.2 95.5L269.5 95.5L285.7 95.5L302 95.5L318.3 95.5L334.5 95.5L350.8 95.5L367.1 95.5L383.3 95.5L399.6 95.5L415.9 95.5L432.1 95.5L448.4 95.5L464.7 95.5L480.9 95.5L497.2 186.5L513.5 95.5L529.7 95.5L546 95.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 95.5L74.3 95.5L90.5 95.5L106.8 95.5L123.1 95.5L139.3 95.5L155.6 95.5L171.9 95.5L188.1 95.5L204.4 95.5L220.7 95.5L236.9 95.5L253.2 95.5L269.5 95.5L285.7 95.5L302 95.5L318.3 95.5L334.5 95.5L350.8 95.5L367.1 95.5L383.3 95.5L399.6 95.5L415.9 95.5L432.1 95.5L448.4 95.5L464.7 95.5L480.9 95.5L497.2 95.5L513.5 95.5L529.7 95.5L546 95.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Toronto</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="150.4" y="40" style="fill:var(--muted)">London</text><line x1="203.6" x2="215.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 4"/><text x="219.6" y="40" style="fill:var(--muted)">Kolkata</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Length of each local day in March 2027, from one midnight to the next, worked out with the countdown's own toUtc() and the IANA time zone data in Node. The spring-forward days have 23 hours.</figcaption></figure>
<!-- /fig:days -->

## Where it is used

- **Weddings and family events abroad.** Guests in several countries share one link and see the same moment.
- **Product launches and live streams.** Set the launch in the company's zone; viewers everywhere count to the same second.
- **Exams and deadlines.** Online submission deadlines are often in one zone, such as 23:59 in a university's city.

## Common mistakes

- **Setting your own zone for a far-away event.** Choose the zone where the event happens, or your countdown will be off by the time difference.
- **Using a fixed offset across a clock change.** A "UTC−5" setting in March ignores the spring change. Named zones handle it.
- **Picking a time that does not exist.** On a spring-forward night the hour from 02:00 to 03:00 is skipped in many zones. Avoid events in that hour, or set 03:00.
- **Forgetting midnight belongs to the new day.** 00:00 on 1 January is the very start of 1 January. For "the end of 31 December", use 23:59 on 31 December.

## Questions people ask

**Why does my friend abroad see the same numbers?** Both of you count to the same instant. Only the wall time of the event differs between your cities.

**Does it follow future clock-change rules?** It uses the rules in your browser's time zone data. If a country changes its rules, browsers update that data, so keep yours up to date.

