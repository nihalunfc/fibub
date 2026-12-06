---
title: "How to share revision time between several exams"
summary: "How to split revision fairly when exams fall days apart: counting study slots, giving each hour to the subject most behind and what to do when topics won't fit."
tools: [exam-countdown, study-timer, flashcards, planner]
updated: 2026-12-06
sources:
  - "Standard calendar arithmetic (days between dates, weekdays) and the planner's own rule for sharing sessions. No outside rates. Calendar files follow the iCalendar format (RFC 5545)."
---

When three exams fall within two weeks, the hard part is deciding which subject gets tonight's hour. This article explains a fair way to share revision time between exams, why it beats finishing one subject first, and what to do when the days do not hold everything. It is for students facing board exams or finals, and parents helping them plan. Time each session with the [[study-timer]], drill the facts you keep forgetting with [[flashcards]], and put the timetable next to the rest of your week in the [[planner]].

## What it is

**Count slots, not days.** A study slot is one session you can really do, such as one hour. The slots before an exam are:

> slots = study days before the exam × sessions per day

Study days leave out rest days and stop the day before the exam. Ten calendar days with Sundays off and two sessions a day is not 20 slots but 16 or 18, depending on how many Sundays fall in between.

**Topics are the work.** Each topic you list for an exam needs one session. An exam with five topics and four slots before it is already short, however early you start.

**Who is most behind?** For each exam, divide the topics still to place by the slots it has left:

> pressure = topics left ÷ slots left before that exam

The planner walks forward day by day and gives each session to the exam with the highest pressure. A close exam with many topics wins first; a far one with few topics waits. As soon as the close exam catches up, the next session can go to another subject. The result is a mix of subjects, which also suits memory: returning to a subject after a gap of a day or two, rather than doing it all in one block, helps it stick.

**When topics do not fit**, the planner lists what is left over instead of squeezing two topics into one hour. You can then add a session a day, give up a rest day, or merge small topics.

**Days left** is the plain difference between two dates; the exam day itself is not a revision day.

## How to use it

1. Check the **Today** date at the top.
2. For each exam, type the **Exam or subject**, the **Exam date** and the **Topics to revise**, separated by commas or new lines. Use **Add exam** for more.
3. Set **Sessions per day** and tick the weekdays you want as rest days.
4. Read the days left for each exam, the summary line and the timetable, one row per session.
5. Set **Session length** and **First session at**, then press **Download .ics** to add every session and exam to your calendar, or **Print** the timetable.
6. Tick the box to remember your exams only if you want them kept in this browser; **Clear saved exams** removes them.

## A worked example

Today is **Monday 15 February 2027**. A student has:

- **Physics** on Wednesday 24 February, **9 days** away, with 5 topics.
- **Chemistry** on Friday 26 February, **11 days** away, with 4 topics.
- **Maths** on Tuesday 2 March, **15 days** away, with 6 topics.

That is **15 topics**. With **one session a day and Sundays off**, the days from 15 February to 1 March hold 15 days minus 2 Sundays = **13 slots**. So 2 topics cannot fit, and the planner says so: Chemistry's Acids and Maths's Calculus are left over.

On the first day Physics has 5 topics for 8 slots (pressure 0.63), Chemistry 4 for 10 (0.40) and Maths 6 for 13 (0.46), so Physics gets Monday. The planner keeps doing this every day: Physics gets 5 of the first 8 sessions, but Maths gets 17 February and Chemistry 19 February, so neither is left cold.

The fix: drop the Sunday rest. Then there are 15 slots and **every topic fits**. Or keep Sundays and switch to two sessions a day: all 15 topics fit, finishing on 23 February.

## Checked with the tools

A script (`scripts/blog-figures/exam-countdown-guide.mjs`) ran the example through the planner's own `plan()` in `src/lib/exam-countdown.ts`. With Sundays off it placed 13 sessions and left Acids and Calculus over; with no rest day it placed all 15; with two a day it placed all 15 by 23 February. Checking the calendar export also turned up a small bug: semicolons in an exam name were not escaped in the .ics file, which can cut a calendar entry's title short. That is now fixed.

<!-- fig:progress -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Physics reaches its 5 topics before its exam on day 9, Chemistry its 4 before day 11 and Maths its 6 before day 15; the planner moves between subjects instead of finishing one first." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Topics revised so far, one session a day, no rest day</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Topics revised so far, one session a day, no rest day</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="206" y2="206" style="stroke:var(--line)"/><text x="52" y="210" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="154" y2="154" style="stroke:var(--line)"/><text x="52" y="158" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="128" y2="128" style="stroke:var(--line)"/><text x="52" y="132" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="102" y2="102" style="stroke:var(--line)"/><text x="52" y="106" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="76" y2="76" style="stroke:var(--line)"/><text x="52" y="80" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="127.7" x2="127.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="127.7" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="197.4" x2="197.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="197.4" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="267.1" x2="267.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="267.1" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="336.9" x2="336.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="336.9" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="406.6" x2="406.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="406.6" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="476.3" x2="476.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="476.3" y="249" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Days from Monday 15 February</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Topics done</text><line x1="371.7" x2="371.7" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="367.7" y="62" text-anchor="end" style="fill:var(--muted)">Phys.</text><line x1="441.4" x2="441.4" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="437.4" y="62" text-anchor="end" style="fill:var(--muted)">Chem.</text><line x1="580.9" x2="580.9" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="576.9" y="62" text-anchor="end" style="fill:var(--muted)">Math.</text><path d="M58 206L92.9 180L127.7 180L162.6 154L197.4 154L232.3 128L267.1 128L302 128L336.9 102L371.7 102L406.6 102L441.4 102L476.3 102L511.1 102L546 102" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 232L92.9 232L127.7 232L162.6 232L197.4 206L232.3 206L267.1 180L302 180L336.9 180L371.7 154L406.6 128L441.4 128L476.3 128L511.1 128L546 128" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 232L92.9 232L127.7 206L162.6 206L197.4 206L232.3 206L267.1 206L302 180L336.9 180L371.7 180L406.6 180L441.4 154L476.3 128L511.1 102L546 76" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Physics</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Chemistry</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">Maths</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The example's 15 topics placed by the planner's plan() with one session a day and no rest day. Each step is one session; dashed lines mark the exam days.</figcaption></figure>
<!-- /fig:progress -->

Each line climbs to its full number of topics before its exam day, and the lines climb side by side rather than one after another.

## Where it is used

- **Board and final exams**, where papers in different subjects fall a few days apart.
- **University exam weeks**, often with two papers on nearby days.
- **Teachers** planning revision lessons for a class across several units.

## Common mistakes

- **Starting with the favourite subject.** Comfortable topics feel productive but leave the hardest exam short. Let the pressure rule choose.
- **Topics that are too big.** "All of Organic Chemistry" is not one session. Split big chapters so one topic fits one session.
- **No rest at all.** Dropping every rest day fixes the numbers on paper but rarely works for long. Add a session on some days instead.
- **Planning revision on the exam day.** Use it for a light look over notes, not new topics.

## Questions people ask

**What if two exams are on the same day?** List both. They share the same slots before that day, and the planner alternates between them by pressure.

**Is one hour a good session length?** Many students work well in blocks of 25 to 50 minutes with short breaks. Set the length that suits you; the plan counts sessions, not minutes.

**Should some topics come round twice?** If you have spare slots, add a "review" topic for your weakest subjects.
