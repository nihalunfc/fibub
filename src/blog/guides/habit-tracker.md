---
title: "How long it takes to form a habit, and whether streaks help"
seoTitle: "How long does it take to form a habit? Streaks explained"
summary: "What research says about how long a habit takes to become automatic, how streaks are counted, and why one missed day matters less than you fear."
tools: [habit-tracker, planner, task-board, bill-calendar]
updated: 2026-12-06
sources:
  - "Streak rules are fibub's own: a streak counts days in a row ending today, or yesterday if today is still open."
  - "Lally P, van Jaarsveld CHM, Potts HWW, Wardle J (2010). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology 40(6): 998-1009 (96 volunteers; median 66 days to reach a plateau of automaticity, range 18 to 254; missing one opportunity did not materially affect the process)."
---

A habit tracker is simple: habits down the side, days across the top, a tick for each day you did it. Yet people keep using paper and app versions for years, because seeing a row of ticks grow is motivating. This article explains what is known about how long habits take to form, how the habit tracker counts streaks, and how to use the numbers without letting one bad day knock you off course. It is general information, not health advice. To fit the new habit into your week, give it a slot in the [[planner]]; for one-off jobs rather than daily ones, use the [[task-board]]; and for money habits such as paying bills on time, the [[bill-calendar]] lays out the dates.

## What it is

**What a habit is.** In psychology, a habit is a behaviour that has become **automatic**: the situation (after breakfast, getting off the bus) triggers it without much thought. Habits form by repeating the same action in the same situation.

**How long does it take?** A popular claim says 21 days, but it does not come from a study of habits. In a 2010 study by Phillippa Lally and colleagues at University College London, 96 volunteers each picked a new daily eating, drinking or exercise behaviour and rated how automatic it felt every day. For the typical (median) person, automaticity levelled off after about **66 days**, but the spread was huge: from **18 to 254 days**. Simple habits, such as drinking water with a meal, tended to become automatic more easily than exercise habits. The study also found that **missing a single day did not materially set people back**.

**Streaks.** A streak counts days in a row. The tracker uses two:

- **Current streak**: the run of ticked days ending today. If today is not ticked yet, it counts back from yesterday instead, so the evening is not wasted and the streak does not reset at breakfast.
- **Best streak**: the longest run of consecutive ticked days in all your history.

**Month rate.** The line under the grid is

ticks this month ÷ (habits × days so far this month) × 100

It is a gentler measure than a streak: missing one day in 30 moves it from 100% to about 97%, while the streak goes back to zero.

## How to use it

1. Type a habit, such as "Walk 20 minutes", and press **Add habit**. The two example habits can be removed with **Remove**.
2. Tick the box for each day you did the habit. Tick again to undo. Future days are locked.
3. Read the right-hand column: current streak, best streak and ticks this month.
4. Use the arrows to look at past months.
5. Press **Print month sheet** for your ticks on paper, or **Print blank sheet** to fill in by hand.
6. Tick **Keep on this device** to find your habits next visit (it is off at first), and use **Export JSON** for a backup.

## A worked example

Someone starts "Read 10 pages" on 1 November and ticks every day except the 10th, 21st and 22nd.

- **On the 9th**, the streak is 9 days, best 9.
- **On the 10th, before bedtime**, it still shows 9: today is open, so the count starts from yesterday.
- **On the 11th**, after ticking, the streak restarts at 1 day; best stays 9.
- **On the 20th**: 10 days in a row (11th to 20th), so best becomes 10.
- **On the 22nd**, with the 21st missed and the 22nd not yet ticked, the streak is 0.
- **On the 30th**: streak 8 days (23rd to 30th), best 10, and the month line reads 27 of 30 possible ticks, **90%**.

The streak fell to zero once, but 90% of days were done. By the Lally study's figures, a simple habit like this is well on its way after a month, and one or two misses did not undo it.

## Checked with the tools

The habit tracker's streak rule lives inside its page script (`src/tools/habit-tracker/Tool.astro`), so the `streaks()` function and its date helpers were copied line for line into the chart script, with `today` passed in instead of read from the clock. Run in Node for each day of the made-up November above, it gave the streaks listed, including 9 on the open 10th and 0 on the 22nd, and the 27 of 30 month total.

<!-- fig:streak -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Current streak ends the month at 8 days, best 10, with 90% of days ticked." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One month of "Read 10 pages": streak and best streak</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One month of "Read 10 pages": streak and best streak</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="202" y2="202" style="stroke:var(--line)"/><text x="52" y="206" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="162" y2="162" style="stroke:var(--line)"/><text x="52" y="166" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="82" y2="82" style="stroke:var(--line)"/><text x="52" y="86" text-anchor="end" style="fill:var(--muted)">10</text><line x1="125.3" x2="125.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="125.3" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="209.4" x2="209.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="209.4" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="293.6" x2="293.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="293.6" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="377.7" x2="377.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="377.7" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="461.9" x2="461.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="461.9" y="259" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Day of November</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days in a row</text><line x1="209.4" x2="209.4" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="213.4" y="62" text-anchor="start" style="fill:var(--muted)">missed</text><line x1="403" x2="403" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="407" y="76" text-anchor="start" style="fill:var(--muted)">missed 2</text><path d="M58 226L74.8 210L91.7 194L108.5 178L125.3 162L142.1 146L159 130L175.8 114L192.6 98L209.4 98L226.3 226L243.1 210L259.9 194L276.8 178L293.6 162L310.4 146L327.2 130L344.1 114L360.9 98L377.7 82L394.6 82L411.4 242L428.2 226L445 210L461.9 194L478.7 178L495.5 162L512.3 146L529.2 130L546 114" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 226L74.8 210L91.7 194L108.5 178L125.3 162L142.1 146L159 130L175.8 114L192.6 98L209.4 98L226.3 98L243.1 98L259.9 98L276.8 98L293.6 98L310.4 98L327.2 98L344.1 98L360.9 98L377.7 82L394.6 82L411.4 82L428.2 82L445 82L461.9 82L478.7 82L495.5 82L512.3 82L529.2 82L546 82" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Current streak</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">Best streak</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up month with three missed days (the 10th, 21st and 22nd), run through the tracker's own streak rule copied from its page. The month rate stays between 86% and 100% throughout.</figcaption></figure>
<!-- /fig:streak -->

The streak line is a sawtooth: it climbs one a day and drops back to 1 the day after a miss, and to 0 only when two days in a row are missed. The month rate, which stays between 86% and 100% all month, barely moves. Both are true; which one you watch changes how a slip feels.

## Where it is used

- **Health and fitness routines.** Walking, stretching, drinking water, going to bed on time.
- **Study.** Daily reading, language practice, a page of maths.
- **Work.** Clearing the inbox, writing a few lines of a report, planning tomorrow.

## Common mistakes

- **Starting too many habits.** Two or three at once is plenty; add more when the first ones feel automatic.
- **Making the habit too big.** "Read 10 pages" survives a busy day; "read a chapter" often does not.
- **Quitting after a broken streak.** One miss does little harm. Many people follow a "never miss twice" rule.
- **No fixed cue.** Tie the habit to something you already do every day, at the same time and place.

## Questions people ask

**Why can I not tick tomorrow?** So a streak only counts days that have happened. You can still tick past days you forgot.

**Should I aim for 66 days?** Treat it as a typical figure, not a target. Simple habits may settle in weeks; harder ones take longer, and that is normal.

**Does my data leave my device?** No. It stays in this tab unless you tick Keep on this device, and then it stays in this browser only.
