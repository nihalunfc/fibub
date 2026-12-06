---
title: "Three times a day or every 8 hours? Reading the timing on a medicine label"
seoTitle: "Three times a day vs every 8 hours: medicine timing explained"
summary: "What 'times a day' and 'every N hours' on a label usually mean, why they give different clocks, and how a written chart helps you keep track. General information, not medical advice."
tools: [medicine-schedule, health-log, health-summary-card, water-intake]
updated: 2026-12-06
sources:
  - "The schedule is fibub's own arithmetic on what you type: doses are spread evenly across the day from your first dose (2 a day 12 hours apart, 3 a day 7 hours apart, 4 a day 5 hours, 5 a day 4 hours, 6 a day 3 hours), or stepped every N hours. It is not a clinical dosing rule."
  - "Doses, timing and food advice must come from your doctor, pharmacist or the medicine's leaflet (for the UK, the NHS and the Patient Information Leaflet; check the official source). This page does not suggest or check any dose."
---

A prescription label gives two kinds of timing: "take three times a day" or "take every 8 hours". They sound alike but give different clocks, and when several medicines start at once it is easy to lose track of what is due. This guide explains the difference, how a daily timetable and a tick-box chart are built from your own list, and where people slip up. It is general information, not medical advice: the amount and the timing always come from your doctor, pharmacist or the leaflet in the box. To note how you feel day by day, keep a [[health-log]]; to carry your medicine list to an appointment, make a [[health-summary-card]]; and for fluids, see [[water-intake]].

## What it is

**"Every N hours"** describes an even rhythm around the whole clock, night included. Every 8 hours from 06:00 gives 06:00, 14:00 and 22:00, then 06:00 again. The schedule maker steps from your first dose through one day: 24 ÷ N doses, all the same distance apart.

**"N times a day"** usually means spread over your *waking* day, not around the clock, so you are not woken at night. The schedule maker uses fixed gaps from your first dose: 2 a day 12 hours apart, 3 a day 7 hours apart, 4 a day 5 hours apart, 5 a day 4 hours apart and 6 a day 3 hours apart. That leaves a longer gap overnight than during the day. Whether your medicine needs an even rhythm or a waking-day spread is a question for your pharmacist, because for some medicines the difference matters.

The **tick-box chart** has one row per date and one column per medicine and time. A box appears only where that medicine is due, so courses of different lengths sit together on one page. Ticking each box as you take a dose is the simplest way to answer "did I already take it?".

## How to use it

1. Press **Add a medicine** and type its name as it appears on the label. The dose box is optional free text copied from the label.
2. Choose **Times a day** or **Every N hours**, as the label says, and type the number.
3. Set the first dose time and any food advice from the label.
4. Set the start and end dates of the course.
5. Repeat for each medicine, then check the merged daily timetable and the chart.
6. Download the printable PDF, copy the timetable or save a CSV. Tick **Remember my list** only if you want it kept on this device.

## A worked example

Three made-up medicines (placeholders, not real products), all starting on Monday 7 December 2026:

- **Medicine A**: twice a day with food, first dose 07:30, for 10 days. Times: **07:30 and 19:30**.
- **Medicine B**: every 8 hours, first dose 06:00, for 5 days. Times: **06:00, 14:00 and 22:00**.
- **Medicine C**: once a day at 21:00, for 10 days.

The merged daily timetable reads 06:00 B, 07:30 A, 14:00 B, 19:30 A, 21:00 C, 22:00 B: six times on the busiest days. The chart has **6 columns** and **10 rows** (7 to 16 December). Medicine B's three columns stop after Friday 11 December, so the chart holds 10 × 2 + 5 × 3 + 10 × 1 = **45 boxes** to tick.

## Checked with the tools

The times, the timetable order and the box count above came from the tool's own code (`doseTimes`, `timetable` and `chart` in `src/lib/health/medicine-schedule.ts`), run in Node by the script `scripts/blog-figures/medicine-schedule-guide.mjs`. The chart below uses the same `doseTimes` to show the gaps the "Times a day" setting makes with a first dose at 08:00.

<!-- fig:gaps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Spreading doses over the waking day leaves a longer gap at night: 3 a day from 08:00 gives 7 hours by day and 10 hours overnight." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>"Times a day" from 08:00: daytime gap and overnight gap</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">"Times a day" from 08:00: daytime gap and overnight gap</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="167" y2="167" style="stroke:var(--line)"/><text x="52" y="171" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="102" y2="102" style="stroke:var(--line)"/><text x="52" y="106" text-anchor="end" style="fill:var(--muted)">10</text><line x1="106.8" x2="106.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="106.8" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="204.4" x2="204.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="204.4" y="249" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="399.6" x2="399.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="399.6" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="497.2" x2="497.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="497.2" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Doses a day</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours between doses</text><line x1="58" x2="546" y1="128" y2="128" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="106.8" cy="76" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="141" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="167" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="180" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="193" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="76" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="102" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="115" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="128" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="115" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Between daytime doses</text><circle cx="240.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="251.2" y="40" style="fill:var(--muted)">Overnight, last to first</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Gaps produced by the tool's "Times a day" setting with the first dose at 08:00. The dashed line is 8 hours, the even spacing of "every 8 hours". Your own prescription decides which you need.</figcaption></figure>
<!-- /fig:gaps -->

Three a day from 08:00 gives 08:00, 15:00 and 22:00: 7 hours apart by day and 10 hours overnight. Every 8 hours would instead keep all three gaps at 8 hours, with one dose in the night or very early morning. We also noticed that 5 a day from 08:00 puts the last dose at 00:00, while 4 and 6 a day finish at 23:00. That is how the tool spaces them, so move the first dose earlier if midnight does not suit you.

## Where it is used

- **Short courses**, such as a week of tablets, where a missed dose is easy to forget.
- **Carers** looking after a parent or child, who need a clear list that another carer can pick up.
- **Several medicines at once**, when one merged timetable is easier than several labels.
- **Pharmacy and clinic visits**, where a filled-in chart shows what was actually taken.

## Common mistakes

- **Treating "three times a day" as "every 8 hours".** They give different clocks. Ask your pharmacist which one your medicine needs.
- **Shifting one dose and not the rest.** If you move the first dose later, the others move too. Change the first dose time in the tool rather than editing one time on paper.
- **Stopping when the chart looks finished.** Use the end date from your prescription, not the end of a printed page. Ask before stopping a course early.
- **Typing the dose from memory.** Copy it from the label. The tool never checks or suggests an amount.

## Questions people ask

**What if I miss a dose?** The leaflet in the box usually says what to do. If it does not, ask your pharmacist; do not double up unless told to.

**Can it remind me with an alarm?** No. Print the chart or copy the times into your phone's alarm or calendar.

**Does "with food" mean during a meal?** Usually during or just after eating, but the leaflet for your medicine is the source to follow.
