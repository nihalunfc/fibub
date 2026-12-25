---
title: "Systolic and diastolic explained: how blood pressure categories are set"
seoTitle: "Systolic vs diastolic: how BP categories are set"
summary: "What the top and bottom blood pressure numbers measure, why readings are averaged, how the 2025 AHA/ACC categories work and why UK home levels differ."
tools: [blood-pressure-checker, health-log, health-summary-card, body-measures]
updated: 2026-12-07
sources:
  - "Categories (normal under 120 and under 80; elevated 120 to 129 and under 80; stage 1 130 to 139 or 80 to 89; stage 2 140 or more or 90 or more): American Heart Association, Top things to know: 2025 High Blood Pressure Guideline, https://professional.heart.org/en/science-news/2025-high-blood-pressure-guideline/top-things-to-know (checked 2026-12-05)."
  - "UK levels: NHS, High blood pressure diagnosis, https://www.nhs.uk/conditions/high-blood-pressure-hypertension/diagnosis/ (checked 2026-12-05): 140/90 or higher at a clinic, 135/85 or higher at home. NICE guideline NG136 sets these levels for diagnosis; categories differ by country and guideline. Check the official source."
  - "The 180/120 urgent warning and the under 90/60 low level are commonly used thresholds. fibub could not confirm them from an official page on 2026-12-05, so treat them as prompts to ask your doctor, not as diagnoses."
---

A blood pressure reading is two numbers, such as 128/82, and each one tells you something different about how your heart and arteries are working. This article explains what the numbers mean, why one reading is never enough, and how the blood pressure checker turns several readings into an average and a category. It is for adults who measure at home or have been given a number at a pharmacy. It is general information, not medical advice: only a clinician can diagnose high blood pressure. If you have chest pain, trouble speaking, weakness or a sudden severe headache, call your emergency number. To keep your readings over weeks, use the [[health-log]]; to take them to an appointment, make a [[health-summary-card]]; and for weight and waist, see [[body-measures]].

## What it is

Blood pressure is the push of blood against the walls of your arteries, measured in **millimetres of mercury (mmHg)**.

- The **top number, systolic**, is the pressure while the heart squeezes.
- The **bottom number, diastolic**, is the pressure while the heart relaxes between beats.
- The gap between them is the **pulse pressure** (top − bottom).

Pressure changes all day: it rises with stress, caffeine, cold, talking, a full bladder and exercise, and falls during rest and sleep. A single reading is a snapshot. That is why doctors use **several readings on different days** and why home monitoring guidelines ask you to take two or more readings each time and average them.

The **2025 AHA/ACC guideline** (American Heart Association and American College of Cardiology) puts adults into four groups:

| Category | Top (mmHg) | | Bottom (mmHg) |
|---|---|---|---|
| Normal | under 120 | and | under 80 |
| Elevated | 120 to 129 | and | under 80 |
| Stage 1 high | 130 to 139 | or | 80 to 89 |
| Stage 2 high | 140 or more | or | 90 or more |

Note the **"or"**: if the two numbers fall in different groups, the higher group wins. A reading of 124/86 is stage 1, because the bottom number alone puts it there.

Other countries draw the lines elsewhere. In the UK, the NHS and NICE suspect high blood pressure from **140/90 at a clinic** or **135/85 at home**. Home numbers are set lower because readings in a clinic tend to run higher (the "white coat" effect).

The checker also flags very high readings (180 on top or 120 on the bottom) and low ones (under 90/60) as prompts to seek advice. Those two levels are common rules, not confirmed from an official page.

## How to use it

1. Rest seated for five minutes, back supported and arm at heart level, then take the reading.
2. Type it into the box as 120/80. Put each further reading on a new line; a pulse after the numbers ("120/80 pulse 64") is ignored.
3. Read the average, its category, the highest and lowest top numbers and how many readings were used.
4. Look at the table: each reading gets its own category, so you can see which ones pulled the average up.
5. Read the UK comparison line under the results.
6. Press **Copy result** to paste a one-line summary into your notes or a message to your clinic.

## A worked example

Over four mornings Mina writes down 142/88, 136/86, 138/84 and 133/83.

- Average top: (142 + 136 + 138 + 133) ÷ 4 = 137.25, rounded to **137**.
- Average bottom: (88 + 86 + 84 + 83) ÷ 4 = 85.25, rounded to **85**.
- 137 is in the 130 to 139 band and 85 is in the 80 to 89 band, so the average is **stage 1**.
- Alone, the first reading (142/88) would be stage 2; the other three are stage 1. The average is a fairer picture than the worst day.
- Pulse pressure: 137 − 85 = **52 mmHg**.
- UK home level: the average reaches 135/85 on both numbers, so by the NHS home rule it is high enough to raise with a GP, while it is still under the 140/90 clinic level.

## Checked with the tools

The example was run through the checker's own code (`src/lib/health/blood-pressure.ts`) in Node: `parseReadings()` read all four lines (including one with a pulse written after it), `summarise()` gave the 137/85 average, the stage 1 category, the 52 mmHg pulse pressure and the UK home flag, and `category()` gave each single reading's group.

The chart adds the readings one morning at a time and runs `summarise()` after each, to show how the average moves as more readings come in.

<!-- fig:average -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Mina's top readings are 142, 136, 138, 133 and bottom readings 88, 86, 84, 83. After morning 1 the average is 142/88 (stage 2); after morning 4 it is 137/85 (stage 1)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Mina's four mornings and her average so far</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Mina's four mornings and her average so far</text><line x1="58" x2="546" y1="257.2" y2="257.2" style="stroke:var(--line)"/><text x="52" y="261.2" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="79.6" y2="79.6" style="stroke:var(--line)"/><text x="52" y="83.6" text-anchor="end" style="fill:var(--muted)">140</text><line x1="102.4" x2="102.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="102.4" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="213.3" x2="213.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="213.3" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="324.2" x2="324.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="324.2" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="435.1" x2="435.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="435.1" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Morning</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">mmHg</text><line x1="58" x2="546" y1="79.6" y2="79.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="74.6" text-anchor="end" style="fill:var(--muted)">140 top: stage 2</text><line x1="58" x2="546" y1="109.2" y2="109.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="104.2" text-anchor="end" style="fill:var(--muted)">130 top: stage 1</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="222.6" text-anchor="end" style="fill:var(--muted)">90 bottom: stage 2</text><circle cx="102.4" cy="73.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="213.3" cy="91.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="324.2" cy="85.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="435.1" cy="100.3" r="4" style="fill:var(--c-blog);opacity:1"/><path d="M102.4 73.7L213.3 82.6L324.2 82.6L435.1 88.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="102.4" cy="233.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="213.3" cy="239.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="324.2" cy="245.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="435.1" cy="248.3" r="4" style="fill:var(--c-tools);opacity:1"/><path d="M102.4 233.5L213.3 236.5L324.2 239.4L435.1 242.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Top reading</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">Top average</text><circle cx="273.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="284.4" y="40" style="fill:var(--muted)">Bottom reading</text><line x1="395.2" x2="407.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="411.2" y="40" style="fill:var(--muted)">Bottom average</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Mina's readings (dots) and the average of all readings so far (lines), each from summarise() in the Blood pressure checker. Morning 1 alone is stage 2; by morning 4 the average has settled at 137/85, stage 1. An estimate to talk over with a doctor, not medical advice.</figcaption></figure>
<!-- /fig:average -->

## Where it is used

- **Home monitoring.** People asked by a doctor to record a week of readings use the average and the table.
- **Pharmacy checks.** A one-off number can be put into context and repeated.
- **Workplace health days.** Staff can see how their reading compares with both the US and UK levels.
- **Teaching.** Biology and nursing students can see how categories and averaging work.

## Common mistakes

- **Measuring straight after coffee, a walk or a cigarette.** Wait at least 30 minutes and rest for five.
- **Using the wrong cuff size.** A cuff that is too small reads high. Check the range printed on it.
- **Talking or crossing your legs.** Both raise the number. Sit still and quiet.
- **Judging from one high reading.** Repeat it and average several before worrying.
- **Comparing home numbers with clinic levels.** Home cut-offs are lower in the UK; compare like with like.

## Questions people ask

**Which number matters more?** Both. After middle age the top number tends to rise more and is often the one that changes the category.

**Should I measure both arms?** Doctors often check both the first time and then use the arm with the higher reading.

**How often should I measure at home?** Follow your clinician's plan; a common pattern is two readings morning and evening for a week.
