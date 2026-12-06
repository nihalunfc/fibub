---
title: "The 20-20-20 rule and micro-breaks: what desk-work guidance really says"
seoTitle: "The 20-20-20 rule and micro-breaks for desk work, explained"
summary: "Why long spells at a screen tire the eyes and body, what health and safety bodies advise about short breaks and standing, and how to fit that advice into a real working day."
tools: [screen-break-planner, study-timer, classroom-timer, health-log]
updated: 2026-12-06
sources:
  - "UK Health and Safety Executive, Display screen equipment (DSE) workers (hse.gov.uk, checked 2026-12-05): short, frequent breaks from screen work are better than longer, less frequent ones, for example 5 to 10 minutes every hour, and a change of activity."
  - "Canadian Centre for Occupational Health and Safety, Computer ergonomics: Working posture and Office ergonomics (ccohs.ca, checked 2026-12-05): change posture often and take short micro-breaks."
  - "Standing goal: Buckley et al., The sedentary office: an expert statement on the growing case for change towards better health and productivity, British Journal of Sports Medicine 2015;49:1357-1362: build up to 2 hours a day of standing and light activity during working hours, and eventually 4 hours. Interrupting long sitting, e.g. every 30 minutes: Healy et al., Diabetes Care 2008;31:661-666. Eye rest: American Academy of Ophthalmology, the 20-20-20 rule (aao.org, checked 2026-12-05). Stretches are fibub's own wording. Not medical advice; check the official source."
---

Most office advice about screens boils down to two ideas: look away often, and get up often. This guide explains where those ideas come from, what the 20-20-20 rule is, how much standing experts suggest, and how to turn the advice into break times you will actually keep. It is general information and an estimate of a sensible routine, not medical advice; pain, numbness or eye trouble that does not go away needs a professional. For focused study blocks, the [[study-timer]] counts down sessions; for a room of learners, the [[classroom-timer]] shows a big clock; and to track aches or eye strain over weeks, keep a [[health-log]].

## What it is

**Eyes.** When you look at something close, small muscles inside the eye work to keep it in focus, and people tend to blink less while concentrating on a screen. The **20-20-20 rule**, promoted by the American Academy of Ophthalmology, is a simple reset: every 20 minutes, look at something about 20 feet (6 metres) away for 20 seconds.

**Body.** Sitting in one position loads the same muscles and joints for hours. The UK Health and Safety Executive advises that short, frequent breaks are better than longer, rare ones (for example 5 to 10 minutes every hour rather than 20 minutes every two hours), and that a break should be a change of activity, not just a different screen. Canada's CCOHS also advises changing posture often.

**Standing.** A 2015 expert statement in the British Journal of Sports Medicine suggested building up to **2 hours** a day of standing and light activity during working hours, and eventually 4. A study by Healy and colleagues found that people who broke up their sitting more often had healthier waist and blood-sugar measures, which is why interrupting sitting roughly every 30 minutes is often suggested.

The planner turns this into arithmetic. A **cycle** is one block of work plus one break. Break *k* starts at

**start + k × work + (k − 1) × break**

and only counts if it ends before your day does. Your standing goal is shared out across the cycles: **standing per cycle = goal ÷ (day length ÷ cycle length)**.

## How to use it

1. Type when your work starts and ends.
2. Set the minutes of work between breaks (30 to 60 is the usual advice) and the length of each break.
3. Set a standing goal in minutes for the whole day.
4. Read the list of break times, each with a stretch and an eye rest, and the standing time per cycle.
5. Press **Start timer** and keep the tab open; an alert tells you when each break starts and ends.
6. Copy the schedule or download it as CSV to put the times in your calendar.

## A worked example

A support worker sits from **08:30 to 16:30** (480 minutes) and wants to follow the "every 30 minutes" idea, with 3-minute breaks and a first goal of **90 minutes** of standing.

- Each cycle is 30 + 3 = 33 minutes. The first break is at 08:30 + 30 = **09:00**, the next at 09:33, then every 33 minutes.
- The last break that fits starts at **16:09** and ends at 16:12. The next would start at 16:42, after the day ends, so there are **14 breaks**.
- The day holds 480 ÷ 33 = 14.5 cycles, so the standing goal works out at 90 ÷ 14.5 = **about 6.2 minutes per cycle**, or 11.3 minutes an hour. A 3-minute break gives half of that, so the rest can come from standing for calls or reading.

With 55-minute blocks and 5-minute breaks instead, the same day gives 8 breaks at 25 past each hour from 09:25 to 16:25, and the standing share becomes 11.25 minutes per cycle.

## Checked with the tools

The planner's maths sits inside its page (`src/tools/screen-break-planner/Tool.astro`), so the script `scripts/blog-figures/screen-break-planner-guide.mjs` copies its break loop, time format and standing share line for line. All the worked-example times came from that copy. The chart counts how many breaks fit into a 09:00 to 17:00 day as the work block grows.

<!-- fig:breaks -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="With 5 minute breaks, a 30 minute work block gives 13 breaks in an 8-hour day and a 60 minute block gives 7." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Breaks in an 8-hour day (09:00 to 17:00)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Breaks in an 8-hour day (09:00 to 17:00)</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="182" y2="182" style="stroke:var(--line)"/><text x="52" y="186" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="62" y2="62" style="stroke:var(--line)"/><text x="52" y="66" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="139.3" x2="139.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="139.3" y="259" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="220.7" x2="220.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="220.7" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="464.7" x2="464.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="464.7" y="259" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Minutes of work between breaks</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Breaks in the day</text><path d="M58 62L74.3 74L90.5 74L106.8 86L123.1 86L139.3 98L155.6 98L171.9 98L188.1 98L204.4 110L220.7 110L236.9 110L253.2 122L269.5 122L285.7 122L302 122L318.3 122L334.5 134L350.8 134L367.1 134L383.3 134L399.6 134L415.9 146L432.1 146L448.4 146L464.7 146L480.9 146L497.2 146L513.5 146L529.7 158L546 158" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 86L74.3 86L90.5 98L106.8 98L123.1 98L139.3 98L155.6 110L171.9 110L188.1 110L204.4 122L220.7 122L236.9 122L253.2 122L269.5 122L285.7 134L302 134L318.3 134L334.5 134L350.8 134L367.1 146L383.3 146L399.6 146L415.9 146L432.1 146L448.4 146L464.7 146L480.9 158L497.2 158L513.5 158L529.7 158L546 158" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 98L74.3 110L90.5 110L106.8 110L123.1 122L139.3 122L155.6 122L171.9 122L188.1 122L204.4 134L220.7 134L236.9 134L253.2 134L269.5 134L285.7 146L302 146L318.3 146L334.5 146L350.8 146L367.1 146L383.3 146L399.6 158L415.9 158L432.1 158L448.4 158L464.7 158L480.9 158L497.2 158L513.5 158L529.7 170L546 170" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">2 min breaks</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">5 min breaks</text><line x1="282.8" x2="294.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="298.8" y="40" style="fill:var(--muted)">10 min breaks</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Breaks that fit between 09:00 and 17:00, counted with the planner's own loop. A break only counts if it ends by the end of the working day.</figcaption></figure>
<!-- /fig:breaks -->

The counts fall in steps: going from 30 to 60 minutes of work roughly halves the number of breaks, and longer breaks push the count down further.

## Where it is used

- **Office and home workers** who sit at a computer most of the day.
- **Students** revising for long stretches, who benefit from the same eye and posture breaks.
- **Gamers and coders** in long sessions, where time slips by unnoticed.
- **Team leads and health and safety reps** planning a break routine to suggest to a whole team.

## Common mistakes

- **Spending the break on a phone.** It rests nothing: the eyes still focus close and the body stays still. Stand up and look out of a window.
- **Saving breaks for lunch.** One long break does not undo hours of sitting. Short and frequent is the advice.
- **Jumping straight to hours of standing.** Standing still for a long time has its own strain. Build up slowly and move between positions.
- **Ignoring pain.** Stretches should feel gentle. If one hurts, stop and ask a doctor or physiotherapist.

## Questions people ask

**Is a standing desk enough on its own?** It helps you change position, but the advice is about movement and variety, not standing all day.

**Do breaks hurt productivity?** Studies of short rest breaks generally find little or no loss of output, and the HSE recommends them.

**Does the 20-20-20 rule prevent short-sightedness?** It is advice for comfort and eye strain. Questions about eyesight are for an optometrist or eye doctor.
