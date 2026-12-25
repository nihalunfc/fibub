---
title: "How often to water houseplants, and why a fixed gap needs checking"
seoTitle: "How often to water houseplants: gaps, dates and reminders"
summary: "Why plants differ in how often they need water, how a repeating watering gap turns into dates and overdue days, and how to keep the schedule honest as seasons change."
tools: [plant-watering-schedule, garden-planner, irrigation-scheduler, ics-calendar-tool]
updated: 2026-12-06
sources:
  - "Calendar file: iCalendar format, RFC 5545 (IETF), one repeating all-day event per plant (RRULE FREQ=DAILY with an INTERVAL)."
  - "Watering intervals are the ones you type. Plants differ with light, pot size, season and soil, so check the plant's own care label."
---

Most houseplants are lost to too much water or too little, and the usual cause is simply losing track. A written gap such as "every 4 days" helps, but only if you know what that gap means and when to change it. This article explains how a watering schedule works, what a fixed gap can and cannot do, and how the dates are worked out. For a whole garden, plan the beds with the [[garden-planner]]; for the water a lawn or bed needs, use the [[irrigation-scheduler]]; and to build other repeating reminders, try the [[ics-calendar-tool]].

## What it is

A watering schedule is one number per plant: the **gap**, in days, between waterings. The next watering is the last watering plus the gap:

next date = last watered + gap (days).

The days to go are the next date minus today. A negative number means the plant is overdue by that many days. The tool calls a plant "soon" when it is due in 1 to 3 days, "today" at 0, and "later" after that. It sorts the list by next date, so the most urgent plant is first.

The gap is only an estimate. How fast soil dries depends on light, heat, pot size, pot material, the plant and the season. A plant in a bright window in summer may need water twice as often as the same plant in a dim room in winter. Treat the gap as a reminder to check, then press a finger into the soil, or follow the plant's own care label, before you water.

## How to use it

1. Edit the three sample plants or choose "Add a plant".
2. Type the gap in days (1 to 365) and the date you last watered.
3. Read "Water these first" for plants that are overdue or due today.
4. Press "Watered today" after watering so the next date moves forward.
5. Download the calendar file and open it in Google, Apple or Outlook calendar for repeating reminders.

## A worked example

Take the date 20 June 2026 and four plants.

- **Fern**, every 4 days, last watered 17 June: next 21 June, so "tomorrow".
- **Cactus**, every 21 days, last watered 1 June: next 22 June, "in 2 days".
- **Mint**, every 2 days, last watered 17 June: next 19 June, **1 day overdue**.
- **Basil**, every 3 days, last watered 16 June: next 19 June, **1 day overdue**.

The two overdue plants sort to the top. A plant with a gap of 0 is left out of the list, and the page says so.

In the calendar file each plant is one all-day event that repeats with `RRULE:FREQ=DAILY;INTERVAL=n`. It begins on the next watering day, or today if the plant is overdue, so the basil event starts on 20 June and repeats every 3 days, and the cactus starts on 22 June and repeats every 21.

## Checked with the tools

The dates were run through the watering schedule's own code (`src/lib/plant-watering-schedule.ts`) in Node with today fixed at 20 June 2026: `schedule()` gave 21 June, 22 June, 19 June and 19 June with 1, 2, -1 and -1 days to go, `when()` gave "tomorrow", "in 2 days" and "1 day overdue", and `wateringIcs()` wrote the start dates and intervals above.

<!-- fig:countdown -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Each plant counts down one day at a time from its interval to zero (due today), then goes negative: a 7-day plant last watered 10 days ago is 3 days overdue." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days until the next watering</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days until the next watering</text><line x1="58" x2="546" y1="259.7" y2="259.7" style="stroke:var(--line)"/><text x="52" y="263.7" text-anchor="end" style="fill:var(--muted)">-20</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="136.3" y2="136.3" style="stroke:var(--line)"/><text x="52" y="140.3" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="159.7" x2="159.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="159.7" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="261.3" x2="261.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="261.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Days since the last watering</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days to next watering (negative = overdue)</text><line x1="58" x2="546" y1="136.3" y2="136.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="131.3" text-anchor="end" style="fill:var(--muted)">due today</text><path d="M58 117.8L78.3 124L98.7 130.2L119 136.3L139.3 142.5L159.7 148.7L180 154.8L200.3 161L220.7 167.2L241 173.3L261.3 179.5L281.7 185.7L302 191.8L322.3 198L342.7 204.2L363 210.3L383.3 216.5L403.7 222.7L424 228.8L444.3 235L464.7 241.2L485 247.3L505.3 253.5L525.7 259.7L546 265.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 93.2L78.3 99.3L98.7 105.5L119 111.7L139.3 117.8L159.7 124L180 130.2L200.3 136.3L220.7 142.5L241 148.7L261.3 154.8L281.7 161L302 167.2L322.3 173.3L342.7 179.5L363 185.7L383.3 191.8L403.7 198L424 204.2L444.3 210.3L464.7 216.5L485 222.7L505.3 228.8L525.7 235L546 241.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L78.3 56.2L98.7 62.3L119 68.5L139.3 74.7L159.7 80.8L180 87L200.3 93.2L220.7 99.3L241 105.5L261.3 111.7L281.7 117.8L302 124L322.3 130.2L342.7 136.3L363 142.5L383.3 148.7L403.7 154.8L424 161L444.3 167.2L464.7 173.3L485 179.5L505.3 185.7L525.7 191.8L546 198" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Every 3 days</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">Every 7 days</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">Every 14 days</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Days to the next watering against days since the last, from schedule() for three intervals with today fixed. Every line is a straight diagonal: next date = last watered + interval, so each day that passes takes one day off. Below the dashed line a plant is overdue and the page sorts it to the top.</figcaption></figure>
<!-- /fig:countdown -->

The chart shows days to the next watering as days pass, for gaps of 3, 7 and 14 days. Each line falls one day per day until it reaches zero and then goes negative: a 7-day plant last watered 10 days ago is 3 days overdue.

## Where it is used

- **Home and office plants**: one shared list for a team that takes turns.
- **Gardens and balconies**: pots and containers that dry faster than beds.
- **Greenhouses and classrooms**: seedlings checked on a rota.
- **Holiday cover**: a printed or copied list for a friend who waters while you are away.

## Common mistakes

- **Watering by the calendar alone.** Check the soil first, especially when the weather changes.
- **Never changing the gap.** Revisit it when the season or the plant's position changes.
- **Forgetting to press "Watered today".** The next date stays old and the plant shows as overdue.
- **Expecting the calendar to follow.** The calendar file does not know when you water. If you water late, the repeating events keep their old rhythm until you download a new file.
- **Giving every plant the same gap.** Cacti and ferns have very different needs.

## Questions people ask

**What if I water early?** Press "Watered today". The gap then counts from today, and the next date moves.

**Can the gap be longer than a month?** Yes, up to 365 days, which suits plants that are watered very rarely.

**Where is my plant list kept?** Only in your browser tab, unless you tick the box to remember it on this device, and a Clear button deletes it.
