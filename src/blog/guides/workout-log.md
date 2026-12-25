---
title: "Training volume and estimated 1RM: what the numbers in a lifting diary mean"
seoTitle: "Training volume and estimated 1RM explained"
summary: "What volume load and an estimated one-rep max are, how to read them week to week, and why the seven formulas disagree as reps climb. An estimate, not coaching advice."
tools: [workout-log, one-rep-max, heart-rate-zones, calorie-calculator]
updated: 2026-12-06
sources:
  - "Estimated one-rep max uses the same seven published formulas as fibub's One-rep max tool (Epley, Brzycki, Lombardi, O'Connor, Wathan, Mayhew, Lander). They are estimates, most reliable for sets of 10 reps or fewer, and are not medical or coaching advice."
  - "Volume (also called volume load) is weight x reps x sets, the usual way strength training is totalled."
---

Writing down your sets is easy; knowing whether the numbers mean you are getting stronger is harder. This guide explains the two figures a lifting diary can give you, volume and an estimated one-rep max, so you can read your own log with some confidence. It is general information and an estimate, not medical or coaching advice. The estimate comes from the same formulas as the [[one-rep-max]] tool, and for effort and fuel around training see [[heart-rate-zones]] and the [[calorie-calculator]].

## What it is

**Volume load** is the simplest total in strength training:

volume = weight x reps x sets

Three sets of 8 reps with 60 kg is 60 x 8 x 3 = 1,440 kg. It is a rough measure of how much work you did, and it lets you compare one week with another when you change the plan, for example fewer reps with a heavier bar.

**One-rep max (1RM)** is the heaviest weight you could lift once with good form. Testing it is tiring and carries injury risk, so people estimate it from a lighter set done for several reps. A formula such as Epley's says:

1RM = weight x (1 + reps / 30)

A 70 kg set of 5 reps gives 70 x (1 + 5/30) = 81.7 kg. Other formulas (Brzycki, Lombardi, O'Connor, Wathan, Mayhew and Lander) use different curves fitted to different groups of lifters, so they agree at low reps and drift apart as the reps climb. The estimate is best treated as a **trend marker**: a rising number over months means your sets are getting better, even if you never lift a true max.

A log also picks a **best set** for each exercise: the entry with the highest estimated 1RM, not the heaviest bar. That is fairer, because 60 kg for 12 reps can be a stronger set than 65 kg for 4.

## How to use it

1. Choose the unit (kg or lb) before you start. The page does not convert existing numbers.
2. In the [[workout-log|lifting log]], type the exercise, weight, reps, sets and date.
3. Press Add to log. Add one line for each group of sets that used the same weight and reps.
4. Read the summary: total volume, sets, and the best set and estimated 1RM per exercise.
5. Pick a 1RM formula if you want one other than Epley, then download the CSV to keep a copy or open it in a spreadsheet.
6. Tick the keep box only if you want the log saved in this browser. It is never sent anywhere, and Clear removes it.

## A worked example

One bench-press session and one row session:

- Bench press, 60 kg x 8 reps x 4 sets: volume **1,920 kg**; Epley estimate 60 x (1 + 8/30) = **76.0 kg**.
- Bench press, 70 kg x 5 reps x 3 sets: volume **1,050 kg**; Epley estimate 70 x (1 + 5/30) = **81.7 kg**.
- Row, 40 kg x 12 reps x 3 sets: volume **1,440 kg**; Epley estimate **56.0 kg**.

The session totals 10 sets and **4,410 kg** of volume. For the bench press the best set is the 70 kg set of 5, so the log shows an estimated 1RM of **81.7 kg**, even though the 60 kg sets carried more volume. Using Brzycki instead, the 70 kg set gives **78.8 kg** and Lombardi gives **82.2 kg**, a spread of about 3 kg on a single set.

## Checked with the tools

The numbers above were run through the log's own code (`volume()`, `est1rm()`, `summarise()` and `checkEntry()` in `src/lib/everyday/workout-log.ts`): volumes of 1,920, 1,050 and 1,440 kg, a total of 4,410 kg over 10 sets, a best bench set of 70 kg x 5 and estimates of 76.0, 81.7 and 56.0 kg with Epley. Brzycki and Lander return no value at 37 reps (the page shows n/a), and a set of 0 reps is refused with "Reps must be a whole number of 1 or more."

The chart takes one made-up set at 80 kg for 1 to 12 reps and asks `est1rm()` for three of the seven formulas.

<!-- fig:formulas -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="For 80 kg, three formulas agree at 1 rep (80 kg) and spread apart as reps rise; at 12 reps they give about 103 to 115 kg." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Estimated 1RM for one set at 80 kg</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Estimated 1RM for one set at 80 kg</text><line x1="58" x2="546" y1="226.7" y2="226.7" style="stroke:var(--line)"/><text x="52" y="230.7" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="85.3" y2="85.3" style="stroke:var(--line)"/><text x="52" y="89.3" text-anchor="end" style="fill:var(--muted)">120</text><line x1="102.4" x2="102.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="102.4" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="191.1" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="279.8" x2="279.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="279.8" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="368.5" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="457.3" x2="457.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="457.3" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Reps in the set</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Estimated 1RM (kg)</text><path d="M58 226.7L102.4 207.9L146.7 198.4L191.1 188.9L235.5 179.7L279.8 170.1L324.2 160.6L368.5 151.4L412.9 141.9L457.3 132.3L501.6 123.1L546 113.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 226.7L102.4 218.5L146.7 210.1L191.1 200.9L235.5 191.3L279.8 181.1L324.2 170.1L368.5 158.5L412.9 145.8L457.3 132.3L501.6 117.8L546 102.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 226.7L102.4 206.5L146.7 193.8L191.1 184.6L235.5 177.2L279.8 171.2L324.2 165.9L368.5 161.3L412.9 157.1L457.3 153.5L501.6 150L546 146.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Epley</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">Brzycki</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="212.4" y="40" style="fill:var(--muted)">Lombardi</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One set at 80 kg for 1 to 12 reps through est1rm(), the log's own function, for three of its seven formulas. All give 80 kg for a single rep and drift apart as reps rise, which is why the log lets you pick the formula and why sets of 10 reps or fewer are the safer basis.</figcaption></figure>
<!-- /fig:formulas -->

All three give 80 kg for one rep, then separate. At 5 reps they span only about 4 kg, from 90.0 to 94.0 kg, but by 12 reps Brzycki says 115.2 kg while Lombardi says 102.6 kg. That is why sets of 10 reps or fewer give the most trustworthy estimate, and why you should keep to one formula while you watch a trend.

## Where it is used

- **Strength training**: choosing next week's weight from last week's best set.
- **Sports and rehab**: a coach or physio can compare the load and volume across weeks.
- **Spreadsheets**: the CSV of volume and estimated 1RM per line drops into a chart.
- **Comparing exercises**: the best set gives a like-for-like number even when reps differ.

## Common mistakes

- **Reading volume as strength.** More volume can come from more reps at a light weight. Look at the best set too.
- **Mixing kg and lb.** Pick one unit; the page only changes the labels.
- **Switching formulas mid-trend.** A change of formula looks like a change in strength. Choose one.
- **Using high-rep sets for the estimate.** Over about 10 reps the formulas disagree and fatigue matters more.
- **Chasing the number.** Add load gradually, keep good form and ask a qualified coach or doctor if you are unsure.

## Questions people ask

**What if I do not lift weights, only body weight?** Enter 0 for pure body weight, or enter your own weight if you want it counted. Volume then reflects only the weight you typed.

**Why does the same exercise show up once in the summary?** Entries with the same name, in any capitals, are added together.

**How often should I estimate a 1RM?** Whenever you log a hard set. The best set carries over automatically.
