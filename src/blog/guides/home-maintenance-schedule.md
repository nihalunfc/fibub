---
title: "How often should you do home maintenance? Intervals that stay on track"
seoTitle: "How often to do home maintenance jobs, and why dates drift"
summary: "How a repeat interval turns into a next due date, why jobs pile up, and what the common filter, gutter and smoke alarm intervals are (rules of thumb)."
tools: [home-maintenance-schedule, cleaning-schedule-maker, bill-calendar, ics-calendar-tool]
updated: 2026-12-06
sources:
  - "Smoke alarms: test monthly and replace the alarms about every 10 years (NFPA home fire safety guidance; local fire services give the same advice). The NFPA page could not be re-opened on 2026-12-08, so please check the official source from your own fire service."
  - "Other intervals (filters 3 months, gutters 6 months, servicing and dryer vents yearly) are common home-care rules of thumb, not law. Follow your appliance manuals and local rules. Next due = last done plus the months (a 31st moves to the month's last day). Calendar file: iCalendar format, RFC 5545 (IETF)."
---

Most home care fails for a boring reason: no one remembers when the job was last done. Furnace filters, smoke alarm tests and gutters are easy tasks, yet they quietly go six months over. This guide explains how a repeat interval turns into a due date, why jobs tend to pile up, and how to keep a household list that actually works. It suits owners and renters alike. For the room-by-room cleaning that sits next to these jobs, the [[cleaning-schedule-maker]] is the better fit, the [[bill-calendar]] does the same job for payments, and the [[ics-calendar-tool]] builds a calendar event by hand.

## What it is

A maintenance schedule is a list of jobs, each with a repeat interval in months and the day it was last done. The rule is short:

**next due = last done + interval (in months)**

Intervals count in calendar months, not 30-day blocks. A 3-month job done on 15 October is due on 15 January. If the day does not exist in the target month, it moves to the month's last day, so a 1-month job done on 31 January is due on 28 February 2027 and the next one is 31 March.

If a job has no "last done" date, the safest assumption is that it is due today. That makes a brand new list useful straight away: it tells you what to start with.

The intervals in a starting list are rules of thumb. Smoke and carbon monoxide alarms are tested monthly, and the alarms themselves are replaced about every 10 years; fire services in most countries say the same, but check your own. Filters every 3 months, gutters twice a year and yearly servicing are common habits, not laws. Your appliance manual and local rules come first.

## How to use it

1. Start with the list of eleven common jobs and remove the ones you do not need, such as a boiler where you have none.
2. Type the day you last did each job. Leave the box empty if you are unsure, and the job shows as due today.
3. Change any interval to match your manual. 12 means a year and 120 means ten years.
4. Read the table, soonest first. Red means overdue and amber means due within 14 days.
5. Press **Download reminders (.ics)** to get a calendar file in which each job repeats on its own interval.
6. Tick "Remember my list on this device" only if you want it kept in this browser.

## A worked example

Imagine every job in the starting list was last done on 1 December 2026, a made-up case. The first due dates are 1 January 2027 for the monthly alarm test, 1 March for the two 3-month jobs, 1 June for the two 6-month jobs, and 1 December 2027 for all five yearly jobs. The 10-year alarm replacement does not come due until 2036.

Count the jobs that fall due in each month of 2027 and you get 1, 1, 3, 1, 1, 5, 1, 1, 3, 1, 1 and **10** for January to December. Every month has the alarm test. March and September add the 3-month jobs. June adds the 6-month jobs. And December gets ten jobs on one day, which is no one's idea of a pleasant Saturday.

## Checked with the tools

The first due dates, the 28 February clamping and the monthly counts all came from the tool's own code (`src/lib/home-maintenance-schedule.ts`) run in Node: `rows()` gave the first due dates for the starting list, and `addMonths()` stepped each job forward by its interval. The jobs and dates are a made-up case.

<!-- fig:load -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="With the eleven starting jobs all last done on the same day, the number due per month in 2027 is 1, 1, 3, 1, 1, 5, 1, 1, 3, 1, 1, 10." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Jobs falling due each month of 2027</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Jobs falling due each month of 2027</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="176" y2="176" style="stroke:var(--line)"/><text x="52" y="180" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="128" y2="128" style="stroke:var(--line)"/><text x="52" y="132" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="80" y2="80" style="stroke:var(--line)"/><text x="52" y="84" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="58" y1="224" y2="228" style="stroke:var(--muted)"/><text x="58" y="241" text-anchor="middle" style="fill:var(--muted)">Jan</text><line x1="102.4" x2="102.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="102.4" y="241" text-anchor="middle" style="fill:var(--muted)">Feb</text><line x1="146.7" x2="146.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="146.7" y="241" text-anchor="middle" style="fill:var(--muted)">Mar</text><line x1="191.1" x2="191.1" y1="224" y2="228" style="stroke:var(--muted)"/><text x="191.1" y="241" text-anchor="middle" style="fill:var(--muted)">Apr</text><line x1="235.5" x2="235.5" y1="224" y2="228" style="stroke:var(--muted)"/><text x="235.5" y="241" text-anchor="middle" style="fill:var(--muted)">May</text><line x1="279.8" x2="279.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="279.8" y="241" text-anchor="middle" style="fill:var(--muted)">Jun</text><line x1="324.2" x2="324.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="324.2" y="241" text-anchor="middle" style="fill:var(--muted)">Jul</text><line x1="368.5" x2="368.5" y1="224" y2="228" style="stroke:var(--muted)"/><text x="368.5" y="241" text-anchor="middle" style="fill:var(--muted)">Aug</text><line x1="412.9" x2="412.9" y1="224" y2="228" style="stroke:var(--muted)"/><text x="412.9" y="241" text-anchor="middle" style="fill:var(--muted)">Sep</text><line x1="457.3" x2="457.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="457.3" y="241" text-anchor="middle" style="fill:var(--muted)">Oct</text><line x1="501.6" x2="501.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="501.6" y="241" text-anchor="middle" style="fill:var(--muted)">Nov</text><line x1="546" x2="546" y1="224" y2="228" style="stroke:var(--muted)"/><text x="546" y="241" text-anchor="middle" style="fill:var(--muted)">Dec</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Month (all jobs last done 1 Dec 2026)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Jobs due</text><path d="M58 200L102.4 200L146.7 152L191.1 200L235.5 200L279.8 104L324.2 200L368.5 200L412.9 152L457.3 200L501.6 200L546 -16" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="102.4" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="146.7" cy="152" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="191.1" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="235.5" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="279.8" cy="104" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="324.2" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="368.5" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="412.9" cy="152" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="457.3" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="501.6" cy="200" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="-16" r="4" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The eleven starting jobs, all marked done on the same made-up day, and how many fall due in each month of 2027 once each repeats at its own interval. The monthly alarm test is in every month, the two 3-month jobs add to March, June, September and December, the 6-month jobs add to June and December, and all five 12-month jobs land together in December, making ten jobs on one day. Doing everything on one day piles the work up, which is a reason to spread the "last done" dates.</figcaption></figure>
<!-- /fig:load -->

The chart shows why an even spread matters. The fix is easy: do not mark every job done on the same day. Stagger the yearly jobs across different months and the load flattens.

## Where it is used

- **New home or new tenancy.** Leave every date blank and the list shows what to inspect first.
- **Landlords and property managers.** The same list works for each unit, with intervals tuned to the lease.
- **Household routines.** Pair it with room cleaning and bill dates so the home runs from one calendar.
- **Insurance and resale.** A record of services and alarm tests is useful if you ever need to show care of the property. Check what your insurer actually asks for.

## Common mistakes

- **Marking everything done on one day.** The jobs then all come due on one day too. Spread them out.
- **Using the interval as law.** The list is a starting point. Follow the maker's manual and your fire service's advice.
- **Leaving a 10-year alarm off the list.** The date printed on the back of the alarm is the one that counts, so type that interval.
- **Forgetting that a 31st moves.** A job on the 29th to 31st shifts in short months. Pick a day from 1 to 28 as your regular day if you want it the same each month.
- **Not loading the calendar file.** A due date you never see does nothing. Import it so the alarm rings.

## Questions people ask

**Why does the calendar alarm ring 3 days early?** It gives time to buy a filter or find a ladder before the due day itself.

**Can the interval be shorter than a month?** No. The smallest repeat is 1 month. Weekly jobs belong in a cleaning plan instead.

**Does a blank date really mean due today?** Yes. With no history, the tool assumes the safe answer.
