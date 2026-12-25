---
title: "What a good lesson plan includes, and how to make the minutes add up"
seoTitle: "What goes in a lesson plan, and how to time it"
summary: "The parts of a lesson plan, how to share the minutes between activities, what to do when they run over, and how objectives, assessment and differentiation fit together."
tools: [lesson-plan-maker, classroom-timer, quiz-maker, group-maker]
updated: 2026-12-06
sources:
  - "The headings (objectives, materials, timed activities, assessment, differentiation) follow the common lesson-plan structure used in teacher training. Your school may require its own template. Layout is fibub's own. Timing is standard arithmetic."
---

A lesson plan is a short written answer to four questions: what will students learn, what will they do, how long will each part take, and how will you know it worked? Most plans fail on the third question, because the activities add up to more or less than the lesson. This article explains the parts of a plan and shows how to make the minutes fit. To keep time in the room, use the [[classroom-timer]]; to write the check at the end, the [[quiz-maker]]; and to split a class into teams for an activity, the [[group-maker]].

## What it is

A plan has a few standard parts, in the order a teacher uses them.

- **Overview**: subject, class or level, date and lesson length.
- **Learning objectives**: what students will be able to do by the end, written as actions such as "add two fractions" rather than "understand fractions".
- **Materials**: everything to prepare or copy beforehand.
- **Timed activities**: each with a name, minutes and a note. This is where the clock matters.
- **Assessment**: how you will check learning during and after the lesson.
- **Differentiation**: support for those who need it and extension for those who are ready.
- **Homework and notes**.

The timing rule is plain subtraction: lesson length minus the total of the activity minutes. Zero means the lesson is fully planned. A positive number is time left to plan, and a negative number means you have planned too much. The minute marks come from adding as you go: an activity that starts at minute 5 and lasts 10 minutes runs "5-15".

## How to use it

1. Type the title, subject, class and the lesson length in minutes.
2. List the learning objectives and materials, one per line.
3. Add timed activities in order. The line under them says how many minutes are still free, or too many.
4. Use "Adjust last activity to fit" to let the final activity absorb the difference.
5. Add assessment, support, extension and notes, then print, copy as text, or download a PDF or Word file.

## A worked example

A 50-minute science lesson, "Float or sink": starter 5 minutes, explanation 10, experiment 20, wrap-up 10. The minutes add up to 45, so the page says **5 minutes still to plan**, with marks 0-5, 5-15, 15-35 and 35-45.

Give the experiment 25 minutes and the total is exactly 50, so the lesson is fully planned. Give it 30 and the total is 55: **5 minutes too many**. "Adjust last activity to fit" changes the wrap-up from 10 minutes to 5, and the marks become 0-5, 5-15, 15-45 and 45-50.

## Checked with the tools

These lines were run through the lesson plan maker's own code (`src/lib/lesson-plan-maker.ts`) in Node: `schedule()` gave the minute marks, `total()` gave 45 and 55, `timing()` returned the same two sentences the page shows, and `fitLast()` gave 5 minutes for the wrap-up.

<!-- fig:timing -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="In a 50-minute lesson with 5, 10 and 10 minutes around the experiment, an experiment of 25 minutes fills the lesson exactly; 30 minutes is 5 minutes too many, and "Fit last" shortens the wrap-up to 5 minutes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Minutes left to plan, and the wrap-up that fixes it</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Minutes left to plan, and the wrap-up that fixes it</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">-20</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Minutes given to the experiment</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minutes</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="193" text-anchor="end" style="fill:var(--muted)">exactly 50 minutes</text><path d="M58 124L74.3 127.7L90.5 131.4L106.8 135.1L123.1 138.8L139.3 142.5L155.6 146.2L171.9 149.9L188.1 153.6L204.4 157.3L220.7 161L236.9 164.7L253.2 168.4L269.5 172.1L285.7 175.8L302 179.5L318.3 183.2L334.5 186.9L350.8 190.6L367.1 194.3L383.3 198L399.6 201.7L415.9 205.4L432.1 209.1L448.4 212.8L464.7 216.5L480.9 220.2L497.2 223.9L513.5 227.6L529.7 231.3L546 235" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 87L74.3 90.7L90.5 94.4L106.8 98.1L123.1 101.8L139.3 105.5L155.6 109.2L171.9 112.9L188.1 116.6L204.4 120.3L220.7 124L236.9 127.7L253.2 131.4L269.5 135.1L285.7 138.8L302 142.5L318.3 146.2L334.5 149.9L350.8 153.6L367.1 157.3L383.3 161L399.6 164.7L415.9 168.4L432.1 172.1L448.4 175.8L464.7 179.5L480.9 183.2L497.2 186.9L513.5 190.6L529.7 194.3L546 194.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Unplanned (+) or too many (-)</text><line x1="292.8" x2="304.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="308.8" y="40" style="fill:var(--muted)">Wrap-up length after "Fit last"</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A 50-minute lesson with a 5-minute starter, a 10-minute explanation, a changing experiment and a 10-minute wrap-up, from timing() and fitLast(). The solid line is the lesson length minus the planned minutes; the dashed line is the wrap-up length fitLast() would set. Below 1 minute the wrap-up stops at 1.</figcaption></figure>
<!-- /fig:timing -->

The chart varies the experiment from 5 to 35 minutes. The solid line crosses zero at 25 minutes. The dashed line is the wrap-up that "Adjust last activity to fit" would set; it never goes below 1 minute, so at 35 minutes the plan is still 1 minute over.

## Where it is used

- **Classroom teachers** planning a single lesson or a unit.
- **Trainee and supply teachers** who need a plan another person can follow.
- **Tutors and club leaders** running a fixed one-hour session.
- **Workshop leaders** at work who time each exercise.

## Common mistakes

- **No slack.** Real lessons lose time to settling in and clearing up. Leave a few minutes or an optional activity at the end.
- **Objectives that cannot be checked.** "Understand" is hard to test; "explain" or "calculate" can be seen.
- **Forgetting transitions.** Moving from carpet to desks takes minutes. Include them in an activity.
- **Letting the last activity do all the work.** Fitting the plan by shrinking the wrap-up every time often squeezes the assessment. Move time from earlier if you can.
- **Ignoring your school's template.** Some schools require their own headings. Copy the text across.

## Questions people ask

**How many activities should a lesson have?** There is no rule. Three to five parts is common, with a short starter and a short wrap-up.

**Should assessment be a separate activity?** It can be both: a quick check during teaching and an exit question at the end.

**Is my plan stored anywhere?** No. It is built in your browser and goes nowhere unless you download or print it.
