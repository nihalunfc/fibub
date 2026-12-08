---
title: "How sticker charts work: choosing tasks, goals and rewards for children"
seoTitle: "How sticker charts work: tasks, goals and rewards"
summary: "How to set up a sticker chart that a child can finish: how many tasks and days, how to choose the number of stars, and why the goal must fit on the chart."
tools: [reward-chart, habit-tracker, cleaning-schedule-maker, printable-paper]
updated: 2026-12-06
sources:
  - "Chart layout, star counting and the progress bar are fibub's own, and the numbers are standard arithmetic. The tips are general ideas, not parenting or medical advice; ask your child's teacher or doctor about particular needs. Nothing is sent anywhere."
---

A sticker chart turns a vague hope, such as "tidy up more", into a few clear steps a child can see. A child ticks a box, a bar grows, and at the end there is a reward everyone agreed on. This article explains how to set one up so that it can actually be finished, and how the numbers on it work. For habits you want to keep up yourself, try the [[habit-tracker]]; for a household rota, the [[cleaning-schedule-maker]]; and for a plain sheet to draw your own chart on, the [[printable-paper]].

## What it is

A chart is a table. Down the side are tasks and across the top are days. Each box can hold a star. Three numbers decide how it feels.

- **Boxes** = tasks x days. This is the most stars the chart can ever hold.
- **Goal** = the number of stars that earns the reward.
- **Progress** = stars so far / goal, shown as a percent and a bar. It stops at 100 percent.

The goal has to be no more than the boxes, and it helps if it is well below, so a child can miss a few boxes and still get there. The page allows goals from 1 to 500 and warns if the goal is more than the boxes.

General tips that many families find work: keep to two to four tasks that are clear and small ("brush teeth", not "be good"), give the reward soon enough to feel close, agree the reward beforehand, and notice effort as well as stars. Every child is different, so adjust to yours.

## How to use it

1. Type the child's name if you like, choose the chart length (one week, school days only, 14 days or 30 days) and the stars needed.
2. Type the reward.
3. Edit the tasks, adding or removing rows.
4. Tap a box to give a star, and tap again to take it back.
5. Print or save a PDF. Tick "blank chart" for an empty sheet to colour by hand. "Start a new chart" clears the stars and keeps the tasks, goal and reward.

## A worked example

You choose 4 tasks over school days (Monday to Friday). That is 4 x 5 = **20 boxes**. You set the goal at 12 stars, which is 60 percent of the boxes, so about two bad days are allowed.

- 5 stars is 5 / 12 = **42%** of the way.
- 9 stars is **75%**.
- 12 stars is **100%**: goal reached.

Try 2 tasks over school days instead: 2 x 5 = 10 boxes, so a goal of 15 stars could never be reached, and the page tells you so. Three tasks over a week give 21 boxes, and three tasks over 14 days give 42.

## Checked with the tools

The reward chart keeps its counting inside the page itself, so the script copies the page's own functions line for line (the day columns for each length, the goal check from 1 to 500, and the percent `Math.min(100, Math.round(n / g * 100))`) and says so in a comment. Run in Node, they gave 20 boxes, 42%, 75%, 100% and 27% for 4 of 15 stars, and 10, 21 and 42 boxes for the other examples.

<!-- fig:boxes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Boxes are tasks times days. With 2 tasks, a week has 14 boxes, which cannot reach a goal of 15; 3 tasks over school days give 15, which just can." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Boxes on the chart, by number of tasks</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Boxes on the chart, by number of tasks</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="267.1" x2="267.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="267.1" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Tasks on the chart</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Boxes (possible stars)</text><line x1="58" x2="546" y1="230.4" y2="230.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="225.4" text-anchor="end" style="fill:var(--muted)">a goal of 15 stars</text><path d="M58 258.1L127.7 244.3L197.4 230.4L267.1 216.5L336.9 202.6L406.6 188.8L476.3 174.9L546 161" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252.6L127.7 233.2L197.4 213.7L267.1 194.3L336.9 174.9L406.6 155.5L476.3 136L546 116.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 233.2L127.7 194.3L197.4 155.5L267.1 116.6L336.9 77.8L406.6 38.9L476.3 0L546 -38.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 188.8L127.7 105.5L197.4 22.3L267.1 -61L336.9 -144.2L406.6 -227.5L476.3 -310.7L546 -394" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">School days (5)</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">One week (7)</text><line x1="304.4" x2="316.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="320.4" y="40" style="fill:var(--muted)">14 days</text><line x1="380.8" x2="392.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="396.8" y="40" style="fill:var(--muted)">30 days</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The most stars a chart can ever hold (tasks times day columns), for the four chart lengths, copied from the page's own counting. A goal above the line for your tasks and length can never be reached, which is why the page warns "this chart only has N boxes".</figcaption></figure>
<!-- /fig:boxes -->

The chart plots the boxes available for each chart length as you add tasks. The dashed line is a goal of 15: any length whose line is below it at your number of tasks can never reach that goal.

## Where it is used

- **Homes**: morning and bedtime routines, tidying, homework.
- **Classrooms**: a group or individual behaviour or reading chart.
- **Childcare and holiday clubs**: a week-long chart per child.
- **Adults**: some people use the same grid for personal goals or exercise.

## Common mistakes

- **Too many tasks.** More rows means more boxes to fill and more to forget. Start with two or three.
- **A goal that is too big.** If the goal needs almost every box, one bad day can end it. Aim for around 60 to 80 percent of the boxes.
- **A reward that is too far away.** Younger children do better with something they can reach in days.
- **Taking stars away.** The chart counts stars earned. Whether to remove them is your decision, and many parents avoid it.
- **Changing the rules halfway.** Agree the goal and reward before starting.

## Questions people ask

**How long should a chart run?** A week is a good first try. After that you can use 14 or 30 days.

**Do I need to print it?** No. You can tap stars on a phone or tablet, or print a blank chart and use real stickers.

**Is my child's name saved?** Only if you tick the box to remember the chart, and then only in this browser.
