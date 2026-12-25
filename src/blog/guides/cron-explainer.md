---
title: "How cron syntax works: the five fields, steps and the day-of-week trap"
summary: "What each of cron's five fields means, how *, commas, ranges and steps combine, and why 'first Monday of the month' lines run far more often than planned."
tools: [cron-explainer, timestamp-converter, regex-tester, chmod-calculator]
updated: 2026-12-07
sources:
  - "Standard five-field cron as described in the crontab(5) manual page (Vixie cron): minute, hour, day of month, month, day of week; fibub's own working."
---

Cron is the scheduler built into Linux and most Unix-like servers. A single line such as `30 8 * 1,4,7,10 1-5` tells it when to run a job, and the same short syntax turns up in cloud schedulers, CI pipelines and backup tools. This article explains how that syntax is read, so you can spot a schedule that will misfire before it does. It is for developers, system administrators and anyone who has inherited a crontab. To turn run times into Unix timestamps for logs, use [[timestamp-converter]]; to check the permissions on the script cron will call, try [[chmod-calculator]]; and to search the job's log output, see [[regex-tester]].

## What it is

A standard cron line has **five fields**, separated by spaces, followed by the command to run:

| Field | Allowed values |
|---|---|
| Minute | 0 to 59 |
| Hour | 0 to 23 |
| Day of month | 1 to 31 |
| Month | 1 to 12, or jan to dec |
| Day of week | 0 to 6 with Sunday as 0 (7 is also Sunday), or sun to sat |

Each field is a set of allowed values, built from a few symbols:

- `*` means every value.
- `,` makes a list: `1,15` is the 1st and the 15th.
- `-` makes a range: `9-17` is 9 to 17 inclusive.
- `/` makes a step: `*/15` is every 15th value from the start (0, 15, 30, 45), and `10-30/5` is 10, 15, 20, 25 and 30.

Cron checks the clock once a minute. A job runs when the minute, hour and month all match **and** the day matches.

That last part has a famous twist. When **both** day of month and day of week are restricted (neither is `*`), cron runs when **either** matches, not both. So there is no direct way to say "the first Monday of the month" in standard cron.

Shortcuts replace whole lines: `@hourly` is `0 * * * *`, `@daily` is `0 0 * * *`, `@weekly` is `0 0 * * 0`, `@monthly` is `0 0 1 * *`, `@yearly` is `0 0 1 1 *`, and `@reboot` runs once at start-up.

## How to use it

1. Type or paste a line into **Cron line**, or choose one from **Ready-made lines**.
2. Or build it field by field in the **Minute**, **Hour**, **Day of month**, **Month** and **Day of week** boxes.
3. Read the sentence under the line. If it is red, it names the field that is wrong.
4. Check **Next 10 run times**, listed from now in your device's time zone.
5. Press **Copy times** or **Copy cron line**.

## A worked example

A team wants a report job at 3:00 a.m. on the first Monday of each month, and writes:

`0 3 1-7 * 1`

The first Monday always falls between the 1st and the 7th, so it looks right. The explainer reads it back as "At 3:00 AM, on the 1st, 2nd, 3rd, 4th, 5th, 6th and 7th of the month or Monday (cron runs when either day matches)". Starting from noon on Saturday 5 December 2026, the next 10 runs are:

Sun 6 Dec, Mon 7 Dec, Mon 14 Dec, Mon 21 Dec, Mon 28 Dec, Fri 1 Jan 2027, Sat 2 Jan, Sun 3 Jan, Mon 4 Jan and Tue 5 Jan, all at 03:00.

In a typical month that is **all 7 of the first days plus every other Monday**, about 10 or 11 runs instead of 1.

The fix is to let cron run on days 1 to 7 only, `0 3 1-7 * *`, and have the script itself exit unless today is a Monday (many people add a test such as `[ "$(date +\%u)" = 1 ]` before the command). The explainer shows `0 3 1-7 * *` running on 6 and 7 December, then 1 to 7 January, then 1 February: seven nights a month, of which the script acts on one.

The line `30 8 * 1,4,7,10 1-5` reads as "At 8:30 AM, on weekdays (Monday to Friday), in January, April, July and October". Day of month is `*`, so the trap does not apply. Its first run after 5 December 2026 is Friday 1 January 2027 at 08:30.

## Checked with the tools

The sentences and dates above came from the explainer's own code (`src/lib/dev/cron.ts`) run in Node: `parseCron()` and `explain()` for the readings, and `nextRuns()` from 12:00 on 5 December 2026, in UTC, for the run lists. `*/7` in the day field gave days 1, 8, 15, 22 and 29.

The chart counts every 2027 run of the two lines from the example. The "first Monday" line runs 124 times in the year, 10 or 11 times a month, when the job was meant to run 12 times.

<!-- fig:runs -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="In 2027 the line 0 3 1-7 * 1 runs 124 times (10 to 11 a month), 0 3 1-7 * * runs 7 times a month, and the job was meant to run once a month." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Runs per month in 2027 for a "first Monday" job</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Runs per month in 2027 for a "first Monday" job</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.1" y2="194.1" style="stroke:var(--line)"/><text x="52" y="198.1" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="156.2" y2="156.2" style="stroke:var(--line)"/><text x="52" y="160.2" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="102.4" x2="102.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="102.4" y="249" text-anchor="middle" style="fill:var(--muted)">F</text><line x1="146.7" x2="146.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="146.7" y="249" text-anchor="middle" style="fill:var(--muted)">M</text><line x1="191.1" x2="191.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="191.1" y="249" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="235.5" x2="235.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="235.5" y="249" text-anchor="middle" style="fill:var(--muted)">M</text><line x1="279.8" x2="279.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="279.8" y="249" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="324.2" x2="324.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="324.2" y="249" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="368.5" x2="368.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="368.5" y="249" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="412.9" x2="412.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="412.9" y="249" text-anchor="middle" style="fill:var(--muted)">S</text><line x1="457.3" x2="457.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="457.3" y="249" text-anchor="middle" style="fill:var(--muted)">O</text><line x1="501.6" x2="501.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="501.6" y="249" text-anchor="middle" style="fill:var(--muted)">N</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">D</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Month</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Runs at 03:00</text><path d="M58 80.3L102.4 80.3L146.7 65.2L191.1 80.3L235.5 65.2L279.8 80.3L324.2 80.3L368.5 65.2L412.9 80.3L457.3 80.3L501.6 65.2L546 80.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 125.8L102.4 125.8L146.7 125.8L191.1 125.8L235.5 125.8L279.8 125.8L324.2 125.8L368.5 125.8L412.9 125.8L457.3 125.8L501.6 125.8L546 125.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 216.8L102.4 216.8L146.7 216.8L191.1 216.8L235.5 216.8L279.8 216.8L324.2 216.8L368.5 216.8L412.9 216.8L457.3 216.8L501.6 216.8L546 216.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">0 3 1-7 * 1</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">0 3 1-7 * *</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="284.4" y="40" style="fill:var(--muted)">Wanted: first Monday</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Every run in 2027 listed with nextRuns() in UTC and counted by month. The first line runs on days 1 to 7 or any Monday; the second on days 1 to 7, with the script checking for Monday itself.</figcaption></figure>
<!-- /fig:runs -->

## Where it is used

- **Server maintenance.** Backups, log rotation and certificate renewals on Linux machines.
- **Cloud and CI schedules.** Many hosted schedulers and build pipelines take a five-field cron line, often in UTC.
- **Data jobs.** Nightly imports, report emails and cache refreshes.

## Common mistakes

- **Restricting both day fields.** As shown above, it means "either", not "both". Restrict one and test the other in the script.
- **Forgetting the time zone.** A server in UTC runs `0 9 * * *` at 9:00 UTC, which may be early morning or afternoon for you. Daylight saving can also skip or repeat a run.
- **Using `*` in the minute field by accident.** `* 3 * * *` runs every minute from 3:00 to 3:59, 60 times.
- **Pasting a six-field line.** Some systems add seconds or a year and use `?`. Standard cron will reject or misread it.

## Questions people ask

**Does `*/7` in the day field mean every 7 days?** No. It means days 1, 8, 15, 22 and 29 of each month, so the gap at the month's end is shorter.

**Can cron run a job every 90 minutes?** Not in one line. Use two lines, or a loop in the script.
