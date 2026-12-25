---
title: "How to keep track of volunteer hours so that they count"
seoTitle: "How to keep track of volunteer hours"
summary: "What to write down for each volunteer shift, how to work out the weekly pace to reach a goal such as 40 hours, and what often gets rejected."
tools: [volunteer-hours-log, timesheet, certificate-maker]
updated: 2026-12-25
sources:
  - "Ontario's 40 hours of community involvement for the secondary school diploma: Government of Ontario, 'What you need to graduate' (ontario.ca), checked 2026-12-25. Other programmes have their own rules: check the official source."
---

Volunteer hours are easy to earn and surprisingly easy to lose. The shift happened, but nobody wrote it down, the supervisor has moved on, and the form is due on Friday. This guide covers what to note, how to plan the hours and why some of them are turned down. Keep your record in the [[volunteer-hours-log|volunteer hours log]]. For paid work use a [[timesheet]], and if you run the group, thank people with the [[certificate-maker]].

## What it is

A volunteer record has to answer four questions for someone who was not there: **when** did you help, **where**, **what** did you do, and **who** can confirm it? The hours are just the sum.

hours of a shift = finish time − start time

A shift from 10:00 to 13:30 is 3.5 hours, because 30 minutes is half an hour and not 0.30. This is the most common slip on handwritten sheets. If a shift runs past midnight, count to midnight and then on from there.

If there is a goal and a date, the useful number is the **pace**:

hours a week = (goal − hours done) ÷ weeks left

A total such as "15 of 40" tells you how far you have come. The pace tells you whether the plan still works. Two hours a week is one evening. Eight hours a week is a second job.

The reasons for keeping hours differ. High school students in Ontario need 40 hours of community involvement for their diploma. Universities, scholarships, professional bodies and some employers ask too, and each one decides what counts.

## How to use it

1. Before the first shift, ask what counts and which form is needed.
2. Set the goal and the finish date.
3. After each shift, add a row on the same day with times, place and task.
4. Write the name and contact of the person in charge.
5. Look at the hours a week once a month and book the next shifts.
6. Print the sheet and get signatures while people still remember you.

## A worked example

Tomas needs 40 hours by 21 February and looks at the log on 1 November.

- Animal shelter, 12 September, 10:00 to 13:00: 3 hours.
- Animal shelter, 26 September, 10:00 to 13:30: 3.5 hours.
- River clean-up, 10 October, 08:15 to 12:00: 3.75 hours.
- Community dinner, 31 October, typed as 5 hours.

The total is 15.25 hours, 38% of the goal, and 24.75 are left. There are 16 weeks to go, so he needs 24.75 ÷ 16 = 1.55 hours a week. One three-hour shift every second week nearly does it, at 1.5 hours a week, so he plans one extra morning during the holidays.

## Checked with the tools

The totals came from `volunteer()` in `src/lib/everyday/volunteer-hours-log.ts`, the code behind the page. The chart shows the weekly pace needed for 40 hours, once from zero and once from Tomas's 15.25 hours, with 2 to 30 weeks left.

<!-- fig:pace -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="From zero it takes 20 hours a week with 2 weeks left, 4 with 10 and 1.3 with 30. With 15.25 hours done it takes 12.4, 2.5 and 0.8." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Hours a week to reach 40</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Hours a week to reach 40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.1" y2="219.1" style="stroke:var(--line)"/><text x="52" y="223.1" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="166.3" y2="166.3" style="stroke:var(--line)"/><text x="52" y="170.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="60.6" y2="60.6" style="stroke:var(--line)"/><text x="52" y="64.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="110.3" x2="110.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="110.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="284.6" x2="284.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="284.6" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="371.7" x2="371.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="371.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="458.9" x2="458.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="458.9" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Weeks left</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours a week</text><path d="M58 60.6L75.4 131L92.9 166.3L110.3 187.4L127.7 201.5L145.1 211.6L162.6 219.1L180 225L197.4 229.7L214.9 233.6L232.3 236.8L249.7 239.5L267.1 241.8L284.6 243.8L302 245.6L319.4 247.1L336.9 248.5L354.3 249.7L371.7 250.9L389.1 251.9L406.6 252.8L424 253.6L441.4 254.4L458.9 255.1L476.3 255.7L493.7 256.3L511.1 256.9L528.6 257.4L546 257.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 141.2L75.4 184.8L92.9 206.6L110.3 219.7L127.7 228.4L145.1 234.6L162.6 239.3L180 242.9L197.4 245.8L214.9 248.2L232.3 250.2L249.7 251.9L267.1 253.3L284.6 254.6L302 255.6L319.4 256.6L336.9 257.5L354.3 258.2L371.7 258.9L389.1 259.5L406.6 260.1L424 260.6L441.4 261.1L458.9 261.5L476.3 261.9L493.7 262.3L511.1 262.7L528.6 263L546 263.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Starting from zero</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="229.6" y="40" style="fill:var(--muted)">With 15.25 hours done</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>volunteer() in src/lib/everyday/volunteer-hours-log.ts for a goal of 40 hours.</figcaption></figure>
<!-- /fig:pace -->

Both lines are nearly flat on the right and shoot up on the left. With 30 weeks, starting from zero takes 1.3 hours a week. With 10 weeks it takes 4, and with 2 weeks 20. Waiting costs little at first and then a great deal. The time to start is while the line is still flat.

## Where it is used

- **High school diplomas and awards** with a fixed number of hours.
- **University and scholarship applications**, where a clear record supports what you wrote.
- **Charities**, which report volunteer time to funders.
- **Newcomers and career changers**, who use volunteering as local experience on a resume.

## Common mistakes

- **Writing 3.30 for three and a half hours.** It is 3.5. Let start and finish times do the sum.
- **Doing hours that are not allowed.** Paid work, chores and helping relatives are often excluded. Ask before, not after.
- **Rounding up.** A sheet full of round numbers looks invented. Use the real times.
- **Collecting signatures at the end.** Supervisors change. Ask for one after each activity.

## Questions people ask

**Does travel time count?** Usually not. Some programmes make exceptions, so ask.

**Do online tasks count?** Many do, such as translating or tutoring by video, if someone can confirm them. Keep the emails.

**Can I put the hours on a resume?** Yes. Write the role, the organisation, the dates and one result, and add the total only if it is impressive.
