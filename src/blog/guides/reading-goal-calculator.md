---
title: "How many pages a day to read 24 books a year? The maths of reading goals"
seoTitle: "How many pages a day to read 24 books a year?"
seoDescription: "The arithmetic behind a yearly reading goal: pages a day, minutes at your speed, ahead or behind pace, and why starting late costs so much."
summary: "How a yearly book goal turns into pages and minutes a day, how to judge whether you are on pace, and why waiting makes the daily number jump."
tools: [reading-goal-calculator, reading-time-calculator, habit-tracker, study-timer]
updated: 2026-12-08
sources:
  - "Standard arithmetic (fibub's own working): the goal spread evenly over the days of the calendar year. Reading speed and book length are the reader's own; the defaults (300 pages, 40 pages an hour) are examples, not averages."
---

"Read more this year" fails because it is not a number. A goal of 24 books sounds big, but in pages and minutes it can be modest, and seeing it that way is what keeps people going. This guide explains the sums behind the reading goal calculator. To check how long a particular book takes, use the [[reading-time-calculator]]; to protect the daily slot, the [[habit-tracker]] helps; and the [[study-timer]] gives you timed sessions.

## What it is

Three numbers do all the work.

1. **Pages in the goal** = books x pages per book (or the page goal itself).
2. **Pages a day** = pages in the goal / days in the year (365, or 366 in a leap year).
3. **Minutes a day** = pages a day / pages per hour x 60.

Then pace checks compare you with an even pace. By the end of day d you "should" have read pages a day x d. The difference from what you have read is how far ahead or behind you are, and dividing by the daily pace turns it into days. The catch-up pace is the pages left divided by the days left, so a late start raises it quickly.

## How to use it

1. Choose books or pages and type the goal, and a typical book length.
2. Type your reading speed (time ten minutes of reading to find it).
3. Enter today's date and what you have finished.
4. Read the daily pace, the status and the catch-up pace.
5. Come back on the first of each month to re-check.

## A worked example

24 books of 300 pages is 7,200 pages, which is 19.7 pages a day or about 30 minutes at 40 pages an hour. On 1 July (day 182) an even pace is 19.7 x 182 = 3,590 pages. If you have finished 10 books (3,000 pages), you are 590 pages behind, about 30 days. The pace needed from now is 4,200 / 184 days = 22.8 pages a day, about 34 minutes.

## Checked with the tools

The example comes from `pace()` in `src/lib/everyday/reading-goal-calculator.ts` in Node: 7,200 pages, 19.7 pages a day, 3,590 expected, 590 behind, 22.8 pages a day needed over 184 days. The chart shows how the daily pace grows if you wait to start.

<!-- fig:late -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Starting a 24 book goal in January takes 19.7 pages a day; starting in July takes 39.1." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pages a day needed if you start on the 1st of each month</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pages a day needed if you start on the 1st of each month</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209.9" y2="209.9" style="stroke:var(--line)"/><text x="52" y="213.9" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="106.8" x2="106.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="106.8" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="204.4" x2="204.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="204.4" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="399.6" x2="399.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="399.6" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="497.2" x2="497.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="497.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Start month (1 = January)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pages a day</text><path d="M58 218.8L106.8 215.6L155.6 212.4L204.4 207.9L253.2 202.5L302 195.4L350.8 186.2L399.6 172.7L448.4 152.7L497.2 120.2L546 53.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 235.3L106.8 233.8L155.6 232.1L204.4 229.9L253.2 227.3L302 223.7L350.8 219L399.6 212.4L448.4 202.3L497.2 186.2L546 152.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">24 books of 300 pages</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">12 books of 300 pages</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From pace() in the reading goal calculator (2027, nothing read yet): the pages a day needed to still finish by 31 December. Waiting does not cost much early on, but the curve bends upward quickly in autumn because the days left shrink while the pages do not.</figcaption></figure>
<!-- /fig:late -->

A goal in minutes is often easier to keep than a goal in books. Thirty minutes a day is a fixed slot you can attach to something else, such as the commute or the time before bed, while "finish a book a fortnight" depends on which book you pick. If your pace falls behind, do not try to catch up all at once. The catch-up number is a guide: add five or ten pages a day, or swap in a shorter book, and re-check on the first of the next month. Reading speed also changes with the book. A thriller may run at 60 pages an hour and a textbook at 15, so use the speed of the kind of book you mostly read.

## Where it is used

- **Book clubs and school challenges** that set a class target.
- **Students with a reading list** to finish before a term ends.
- **Libraries' summer reading schemes** that count pages or books.
- **Writers and researchers** who read to a count for a project.

## Common mistakes

- **Choosing the goal before measuring speed.** Slow readers should aim by minutes, not books.
- **Mixing page counts.** A 900 page novel and a 120 page novella do not average 300; use a typical book or the page goal.
- **Skipping the first weeks.** Starting on 1 July doubles the daily pace; starting in October quadruples it.
- **Counting only finished books.** Add extra pages for a book in progress.

## Questions people ask

**Should audiobooks count?** If you like, count them by hours at your own speed in pages; the tool does not decide for you.

**What if I read in bursts?** Weekly pages matter more than daily pages. The tool shows both.

**Is 24 books a lot?** At 300 pages, it is about half an hour a day for most readers.
