---
title: "How chemotherapy cycles work: what day 1 of a 21-day cycle means"
seoTitle: "How chemotherapy cycles work: day 1, rest weeks, delays"
summary: "Why chemotherapy is given in cycles, how to read a plan such as 'days 1 and 8 every 21 days for 6 cycles', when counts are lowest, and how one delay moves every later date."
tools: [chemo-calendar, chemo-blood-counts, side-effect-diary, oncology-questions]
updated: 2026-12-19
sources:
  - "American Cancer Society, How chemotherapy is given and chemotherapy side effects (cancer.org); Cancer Research UK, Chemotherapy: how you have it (cancerresearchuk.org); both checked 2026-12-19."
  - "Crawford J, Dale DC and Lyman GH (2004), Chemotherapy-induced neutropenia: risks, consequences, and new directions for its management, Cancer 100: 228-237 (timing of the neutrophil low point)."
  - "The plan in the worked example is made up; the dates come from the tool's own code."
---

> **For learning, not medical advice.** Your own plan, doses and dates come from your treatment team, and they may change it at any time. Always follow their instructions, and call your helpline with a temperature of 38 °C (100.4 °F) or more.

The chemotherapy calendar turns a treatment plan into dates: every treatment day, a reminder for the blood test before each cycle, the days when blood counts are usually lowest, your own reminders and any delays, with a month view, a table and a calendar file for your phone. This guide explains how cycles are built and why the dates move. The [[chemo-blood-counts|blood count tracker]] records the tests those reminders are for, the [[side-effect-diary]] tracks how you feel between treatments, and the [[oncology-questions|question list]] has questions about the plan itself.

## What it is

Most chemotherapy is given in **cycles**: a treatment, then a rest that lets the healthy cells in the bone marrow, gut and hair recover, then the next treatment. A plan is usually written like this:

**"Day 1 and day 8, every 21 days, for 6 cycles"**

- **Day 1** is the first day of each cycle, the day of the first treatment.
- **Days 1 and 8** are the treatment days inside each cycle.
- **Every 21 days** is the cycle length; the next cycle's day 1 is 21 days after this one's.
- **6 cycles** is the full course, here 18 weeks.

Common lengths are 14, 21 and 28 days; some drugs are given weekly. Counts are usually **lowest around days 7 to 14** of a cycle (the nadir) and recover before the next day 1, which is why a blood test is booked a day or two before each cycle. If counts have not recovered, or side effects are too strong, the team may **delay** the cycle, often by a week. A delay moves that cycle and **every later cycle**, so the end date moves too.

## How to use it

1. Type the **treatment name** and pick the **first day of cycle 1**.
2. Set the **days in each cycle**, the **number of cycles** and the **treatment day(s)**, such as 1 or 1, 8.
3. Choose a **blood test reminder** 1 to 3 days before each cycle, and keep or change the **low-count days**.
4. Add **other reminders** (for example "2: growth factor injection") and any **delayed cycles** (for example "3: 7").
5. Read the month view and the table, then download the **.ics** file to add every date to your phone's calendar, or print it. Tick **Remember my plan** only if you want it kept in this browser.

## A worked example

A made-up plan: treatment on days 1 and 8, every 21 days, 6 cycles, starting Monday 4 January 2027, with a blood test 1 day before each cycle.

- Cycle 1: treatments on **4 and 11 January**, blood test on 3 January, counts usually lowest **10 to 17 January** (days 7 to 14).
- Cycle 2 starts 21 days later, on **25 January**, and each later cycle starts three weeks after the one before.
- The last cycle starts **19 April** and the course ends on **9 May 2027**.

Now cycle 3 is delayed by 7 days because the neutrophils were still low. Cycle 3 moves from 15 to **22 February**, and cycles 4, 5 and 6 each move a week later too, to 15 March, 5 April and 26 April. The course now ends on **16 May**.

## Checked with the tools

The chart plots when each cycle starts, in days from the first treatment, from the tool's own `schedule()` code, with and without that one delay.

<!-- fig:cycles -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Planned starts are 0, 21, 42, 63, 84 and 105 days; with the delay, cycles 3 to 6 start 7 days later." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>When each cycle starts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">When each cycle starts</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="202" y2="202" style="stroke:var(--line)"/><text x="52" y="206" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="162" y2="162" style="stroke:var(--line)"/><text x="52" y="166" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="82" y2="82" style="stroke:var(--line)"/><text x="52" y="86" text-anchor="end" style="fill:var(--muted)">100</text><line x1="98.7" x2="98.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="98.7" y="259" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="242" y2="246" style="stroke:var(--muted)"/><text x="180" y="259" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="261.3" x2="261.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="261.3" y="259" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="342.7" x2="342.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="342.7" y="259" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="424" x2="424" y1="242" y2="246" style="stroke:var(--muted)"/><text x="424" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="505.3" x2="505.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="505.3" y="259" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Cycle</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days after the first treatment</text><path d="M98.7 242L180 208.4L261.3 174.8L342.7 141.2L424 107.6L505.3 74" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 242L180 208.4L261.3 163.6L342.7 130L424 96.4L505.3 62.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="98.7" cy="242" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="180" cy="208.4" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="261.3" cy="163.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="342.7" cy="130" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="424" cy="96.4" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="505.3" cy="62.8" r="2.2" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">As planned</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="172" y="40" style="fill:var(--muted)">Cycle 3 delayed 7 days</text><circle cx="345.4" cy="36" r="4" style="fill:var(--ink)"/><text x="356.4" y="40" style="fill:var(--muted)">Starts</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Day each cycle starts for the made-up plan (21-day cycles from 4 January 2027). The course ends on 2027-05-09 as planned and 2027-05-16 with the delay.</figcaption></figure>
<!-- /fig:cycles -->

One delay shifts the whole rest of the line by 7 days; it never catches up on its own.

## Where it is used

- **Patients** put every appointment in their phone and plan work, school runs and travel around the low-count days.
- **Carers** see which weeks need the most help.
- **Nurses** give a printed plan at the first visit and update it after a delay.

## Common mistakes

1. **Counting "day 8" as 8 days after day 1.** Day 8 is 7 days after day 1, because day 1 is the first day.
2. **Forgetting that a delay moves every later cycle.** Add the delay once, to the cycle it starts at.
3. **Treating the low-count days as fixed.** They are a typical pattern; ask your team for your plan's.
4. **Trusting the calendar over the team.** If they change a date, update the plan and download the file again.

## Questions people ask

**Why not give chemotherapy every day until the cancer is gone?** Healthy tissues need time to recover; the rest days make the treatment safe enough to repeat.

**Does a delay make treatment work less well?** Occasional short delays are common. Your team weighs keeping to time against your safety.

**Will the calendar file update if my plan changes?** No. It is a one-time file made on your device, so download a new one after a change and delete the old events.
