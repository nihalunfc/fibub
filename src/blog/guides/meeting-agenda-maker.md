---
title: "How to plan meeting time so the agenda fits the clock"
summary: "How a running clock turns minutes per topic into start times, why most agendas run over, and how to leave room for questions. Plain addition, nothing looked up."
tools: [meeting-agenda-maker, meeting-minutes-maker, meeting-cost, timesheet]
updated: 2026-12-06
sources:
  - "Times are plain addition of the minutes you type, from your start time. Nothing is looked up."
---

Most meetings that run long were doomed before they began: the topics added up to more minutes than the room was booked for. This article shows how to plan the time properly, for team leads, club chairs and anyone who has watched the last item get squeezed to nothing. Once the meeting is over, record what was decided with the [[meeting-minutes-maker]]. To see what the hour costs in pay, try [[meeting-cost]], and to log hours on a task afterwards use the [[timesheet]].

## What it is

An agenda is a list of topics, each with an owner and a time allowance. What makes it useful is the **running clock**. Each item starts when the one before it ends:

start of item n = start of the meeting + minutes of items 1 to n-1

Add all the minutes and compare with the booked length:

spare = meeting length - total minutes

A positive number is room for questions. Zero means every minute is planned. Negative means the plan is longer than the meeting, and something has to give before you start, not halfway through.

Clock times are worked in minutes after midnight and shown as hours and minutes. After 23:59 the clock wraps to 00:00.

## How to use it

1. Set the title, date, start time and meeting length in minutes.
2. Add a goal in one line, so people know what a good outcome looks like.
3. Add each topic with an owner and its minutes. Decimals are rounded and negatives count as 0.
4. Read the time column and the total line, which says how many minutes are spare or over.
5. Use **Move up** to reorder, and trim the longest item if you are over.
6. Copy, print, or download a PDF, Word file or image.

## A worked example

A 60-minute meeting starts at 09:30.

| Item | Minutes | Clock |
|---|---|---|
| Welcome | 5 | 09:30-09:35 |
| Budget | 25 | 09:35-10:00 |
| Hiring | 20 | 10:00-10:20 |
| Any other business | 15 | 10:20-10:35 |

The total is 65 minutes against a 60-minute booking, so the plan is **5 minutes over** and would finish at 10:35. Cut Budget to 20 minutes and the total is 60, which fills the meeting exactly. Cut it to 15 and you have 5 spare minutes for questions.

## Checked with the tools

The example was run through the maker's own code (`plan()` in `src/lib/docs/meeting-agenda-maker.ts`). It gave the four clock ranges above, a total of 65 minutes, a difference of -5 and the message "5 min over a 1 h meeting". It matches the hand sums.

The chart changes the length of the Budget item from 5 to 45 minutes and plots the spare minutes `plan()` reports. The line crosses zero at 20 minutes, which is the longest Budget item that still fits.

<!-- fig:spare -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="With Budget at 25 minutes the agenda is 5 minutes over; at 20 it is exactly full; at 5 there are 15 spare minutes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Spare minutes in a 60-minute meeting</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Spare minutes in a 60-minute meeting</text><line x1="58" x2="546" y1="217.2" y2="217.2" style="stroke:var(--line)"/><text x="52" y="221.2" text-anchor="end" style="fill:var(--muted)">-20</text><line x1="58" x2="546" y1="149.8" y2="149.8" style="stroke:var(--line)"/><text x="52" y="153.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="82.5" y2="82.5" style="stroke:var(--line)"/><text x="52" y="86.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="119" x2="119" y1="234" y2="238" style="stroke:var(--muted)"/><text x="119" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="241" x2="241" y1="234" y2="238" style="stroke:var(--muted)"/><text x="241" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="363" x2="363" y1="234" y2="238" style="stroke:var(--muted)"/><text x="363" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="485" x2="485" y1="234" y2="238" style="stroke:var(--muted)"/><text x="485" y="251" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Minutes given to the Budget item</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Spare (+) or over (-) minutes</text><line x1="58" x2="546" y1="149.8" y2="149.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="144.8" text-anchor="end" style="fill:var(--muted)">exactly full</text><line x1="241" x2="241" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="245" y="44" text-anchor="start" style="fill:var(--muted)">fits at 20</text><path d="M58 99.3L70.2 102.7L82.4 106.1L94.6 109.4L106.8 112.8L119 116.2L131.2 119.5L143.4 122.9L155.6 126.3L167.8 129.6L180 133L192.2 136.4L204.4 139.7L216.6 143.1L228.8 146.5L241 149.8L253.2 153.2L265.4 156.6L277.6 159.9L289.8 163.3L302 166.7L314.2 170L326.4 173.4L338.6 176.8L350.8 180.1L363 183.5L375.2 186.9L387.4 190.2L399.6 193.6L411.8 197L424 200.3L436.2 203.7L448.4 207.1L460.6 210.4L472.8 213.8L485 217.2L497.2 220.5L509.4 223.9L521.6 227.3L533.8 230.6L546 234" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The four-item agenda (Welcome 5, Hiring 20, Any other business 15, and a Budget item from 5 to 45 minutes) run through plan(). Every extra Budget minute takes one minute off the spare time; the line crosses zero at 20 minutes, the longest Budget item that still fits.</figcaption></figure>
<!-- /fig:spare -->

## Where it is used

- **Team meetings.** Owners prepare for a fixed slot instead of talking until stopped.
- **Clubs and committees.** A chair can see in advance that a long item will push out the vote.
- **School and parent evenings.** Time per topic keeps the evening to the booked hour.
- **Workshops.** Breaks and activities get real start times that you can print for the room.

## Common mistakes

- **Planning every minute.** Leave 5 to 10 minutes spare. Questions and late starts always cost time.
- **Putting the key decision last.** If time runs out it is the item that gets dropped. Move it earlier.
- **No owner on an item.** An item nobody leads tends to wander. Give each topic a name.
- **Typing a time with the wrong format.** The start time needs HH:MM, like 09:30. Otherwise the time column shows a dash.

## Questions people ask

**Why do agendas run over even when they add up?** Items rarely start exactly on time, and discussion expands to fill what is given. A few spare minutes protect the later items.

**Can a meeting go past midnight?** The clock wraps, but it is better to split such sessions.

**What if an item has no minutes?** It is kept if it has a topic, with 0 minutes, which suits a pure announcement.
