---
title: "How many weeks are in a life, and why count them?"
seoTitle: "How many weeks are in a human life"
summary: "A life of 80 years is about 4,160 weeks. How the week grid is drawn, what the share already lived looks like at 18, 36 or 60, and how people use the picture."
tools: [life-in-weeks, date-calculator, habit-tracker, event-countdown]
updated: 2026-12-08
sources:
  - "The 52-squares-a-row grid follows Tim Urban's Your Life in Weeks (Wait But Why, 2014), not re-opened on 2026-12-08. Week counts are standard date arithmetic by fibub: each row starts on a birthday, and the extra day or two of each year joins the last week."
  - "The age you live to is chosen by the reader; no life expectancy figure is used."
---

Years feel long and blurry, days feel too short to matter, but weeks are a size you can picture: one weekend, one shopping trip, one set of plans. Counting a life in weeks turns something vague into a grid you can see on one page. To draw your own, use the [[life-in-weeks]] tool; to count down to one date, the [[date-calculator]] and [[event-countdown]] help, and a [[habit-tracker]] turns the empty squares into something you do each week.

## What it is

The idea is simple. Draw one row of 52 squares for each year of a life, one square per week. Fill in the weeks already lived. What is left is everything still ahead.

An 80-year life is 80 rows, which is 80 x 52 = 4,160 squares. A 90-year life is 4,680. Those numbers surprise people because they are small enough to fit on a single sheet of paper, and small enough to count.

There is one wrinkle. A year is 52 weeks and one day (two in a leap year), so a grid of exactly 52 squares a row drifts if you simply count every seven days from birth. The fix used here is to start each row on a birthday. The first 51 squares are seven days each, and the last square of each row takes the leftover day or two. That way your birthday is always the first square of a row, and a date like 1 September always falls in about the same column.

## How to use it

1. Put in your birth date, and today if you want to look from another day.
2. Choose an age to draw up to. It is not a forecast; 80, 90 or 100 are all fine.
3. Add a few milestones, past and future: school, moves, people, plans.
4. Print it or keep the picture somewhere you will see it.

## A worked example

Someone born on 15 June 1990 looks at their grid on 8 December 2026.

- Their 36th birthday was 15 June 2026, 176 days earlier. 176 / 7 = 25.1, so they are in week 26 of row 36.
- Weeks started: 36 x 52 + 26 = 1,898.
- To age 80 the grid has 4,160 squares, so 2,262 are still ahead, and 45.6% is filled.
- Their next birthday is 189 days away, 27 weeks.
- A first job on 1 September 2015 sits in row 25, week 12.

Moving the age to 90 keeps the 1,898 and adds ten rows: 2,782 squares to go.

## Checked with the tools

These numbers came from `calc()` and `cellOf()` in `src/lib/everyday/life-in-weeks.ts`, the code the tool runs: 1,898 lived, 2,262 left, 45.6%, 13,325 days old, 189 days to the next birthday, and row 25, week 12 for 1 September 2015. A 29 February birthday is handled by using 28 February in other years; a person born on 29 February 2000 is 26 on 8 December 2026, in week 41 of that row.

The chart asks `calc()` for the weeks still ahead on each birthday, for three ages chosen as the end of the grid.

<!-- fig:left -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Weeks left fall by 52 a year. On a grid to 80: 4160 at birth, 3223 at 18, 2287 at 36, 1039 at 60. A grid to 90 or 100 adds 520 or 1,040." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Weeks still ahead on each birthday</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Weeks still ahead on each birthday</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.6" y2="186.6" style="stroke:var(--line)"/><text x="52" y="190.6" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Age</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weeks left on the grid</text><path d="M58 50L82.4 61.1L106.8 72.2L131.2 83.3L155.6 94.4L180 105.5L204.4 116.6L228.8 127.7L253.2 138.8L277.6 149.9L302 161L326.4 172.1L350.8 183.2L375.2 194.3L399.6 205.4L424 216.5L448.4 227.6L472.8 238.7L497.2 249.8L521.6 260.9L546 272" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 3"/><path d="M58 72.2L82.4 83.3L106.8 94.4L131.2 105.5L155.6 116.6L180 127.7L204.4 138.8L228.8 149.9L253.2 161L277.6 172.1L302 183.2L326.4 194.3L350.8 205.4L375.2 216.5L399.6 227.6L424 238.7L448.4 249.8L472.8 260.9L497.2 272" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 94.4L82.4 105.5L106.8 116.6L131.2 127.7L155.6 138.8L180 149.9L204.4 161L228.8 172.1L253.2 183.2L277.6 194.3L302 205.4L326.4 216.5L350.8 227.6L375.2 238.7L399.6 249.8L424 260.9L448.4 272" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 3"/><text x="74" y="40" style="fill:var(--muted)">Grid to 100</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:2 3"/><text x="179.2" y="40" style="fill:var(--muted)">Grid to 90</text><line x1="261.2" x2="273.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="277.2" y="40" style="fill:var(--muted)">Grid to 80</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From calc() in src/lib/everyday/life-in-weeks.ts for someone born 15 June 1990, read on each fifth birthday (the week that has just started counts as lived). The end age is a choice, not a prediction.</figcaption></figure>
<!-- /fig:left -->

The lines are straight, 52 squares a year, which is the point of the picture: every year spends the same number of weeks, whatever it feels like.

## Where it is used

- As a wall chart, to keep long-term plans in view.
- In coaching and planning sessions, to talk about priorities with something concrete on the table.
- With children, to show how a school year or a summer fits into a whole life.
- For family history: mark the weeks of big events in a grandparent's life.

## Common mistakes

- **Treating the end age as a prediction.** It is only the size of the grid. Life expectancy depends on country, health and luck.
- **Counting weeks from birth without resetting.** That makes the grid slip by about a week every seven years.
- **Feeling the filled squares are lost.** They hold everything already done. The grid is about what to do next, not regret.

## Questions people ask

**How many weeks is 80 years?** On this grid, 4,160. Counted day by day it is about 4,174, because each year has a day or two over 52 weeks.

**How many weeks have I lived?** Your age times 52, plus the weeks since your last birthday. At 36 and 26 weeks, that is 1,898.

**Is it morbid?** Many people find it calming. It turns "some day" into a number of weeks you can plan with.

**Is my birth date kept?** No. Nothing is stored or sent.
