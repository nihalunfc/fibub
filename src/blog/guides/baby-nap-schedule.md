---
title: "How wake windows shape a baby's day, from newborn to toddler"
seoTitle: "Baby wake windows by age: how naps and bedtime fit together"
summary: "What a wake window is, why it grows with age, how many naps babies usually have, and how the numbers decide bedtime. A rough guide, not medical advice."
tools: [baby-nap-schedule, baby-feeding-log, baby-growth-percentile, sleep-calculator]
updated: 2026-12-08
sources:
  - "Wake windows by age are not an official standard. fibub uses the midpoints of ranges commonly published by paediatric sleep guides (60 minutes for newborns up to 5.5 hours at 2 to 3 years). Not confirmed against a single official source (checked 2026-12-08)."
  - "Total sleep per 24 hours: National Sleep Foundation, Hirshkowitz M et al., Sleep Health 1(1) 2015, 40-43: newborns 14 to 17 h, infants 4 to 11 months 12 to 15 h, toddlers 1 to 2 years 11 to 14 h. Check the official source and ask your health professional."
---

New parents are told to watch the baby and not the clock, and that is good advice, but a few typical numbers can still help you see the shape of a day. This guide explains wake windows, how they grow with age, and how they decide nap times and bedtime. It is general information, an estimate and not medical advice. Keep notes of what really happens with the [[baby-feeding-log]], check growth with [[baby-growth-percentile]], and use [[sleep-calculator]] for the adults' bedtime.

## What it is

A **wake window** is the time a baby can comfortably stay awake between sleeps. Past it, many babies become overtired, fussy and then harder to settle. The window is short for a newborn, about an hour, and grows steadily: roughly 2 hours at 4 to 6 months, 3 hours at 10 to 14 months, and 4.5 to 5.5 hours for a toddler on one nap.

Naps follow the same pattern. Newborns nap four or five times, babies of 4 to 8 months usually three, 8 to 15 months two, and from around 15 to 18 months one. Total sleep in 24 hours slowly shrinks, from 14 to 17 hours at the start to 11 to 14 hours at one to two years (National Sleep Foundation ranges).

Once you know the window and the number of naps, the day is arithmetic. Start at the wake-up time and add a window, then a nap, and repeat. The last window before bed is usually a little longer than the rest, and the first of the day a little shorter.

## How to use it

1. Enter your baby's age in months or weeks.
2. Set the time your baby woke for the day.
3. Read the nap times, lengths and bedtime. Move them to suit your day: a nap that starts 15 minutes late is fine.
4. If your baby is changing from three naps to two, change the nap count in the box and see how the day stretches.
5. Compare with real life using a log for a week before changing anything.

## A worked example

A baby of 12 months wakes at 7:00 am. The typical window is 3 hours, with two naps of 90 minutes. The first window is 15 minutes shorter, so nap 1 starts at 9:45 am and ends at 11:15 am. After 3 more hours, nap 2 runs 2:15 to 3:45 pm. The last window is 30 minutes longer, 3 hours 30 minutes, so bedtime is 7:15 pm. Naps add up to 3 hours, leaving roughly 9 to 12 hours of night sleep in the 12 to 15 hours suggested for the age. Wake the same baby at 6:00 am and everything moves one hour earlier.

## Checked with the tools

Every time above was run through the planner's own code (`src/lib/everyday/baby-nap-schedule.ts`) in Node: `schedule()` for 12 months and a 7:00 am start gives naps at 9:45 and 14:15 and bedtime at 19:15, and for 6 months naps at 9:00, 12:30 and 16:00 with bedtime at 19:15.

The first chart shows the typical wake window the planner uses at each age; the second shows the bedtime it produces for a 7:00 am wake-up. Bedtime does not rise smoothly. It dips each time a nap is dropped, because the rest of the day then has to be covered by longer windows and the plan lands a little earlier before stretching again.

<!-- fig:window -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The typical wake window grows from 1 hour for a newborn to 5.5 hours at 2 to 3 years, in steps." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Typical wake window by age</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Typical wake window by age</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="166.7" y2="166.7" style="stroke:var(--line)"/><text x="52" y="170.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="99.3" y2="99.3" style="stroke:var(--line)"/><text x="52" y="103.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="195.5" x2="195.5" y1="234" y2="238" style="stroke:var(--muted)"/><text x="195.5" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="332.9" x2="332.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="332.9" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="470.4" x2="470.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="470.4" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Age (months)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours awake between sleeps</text><path d="M58 200.3L64.9 200.3L71.7 200.3L78.6 200.3L85.5 191.9L92.4 191.9L99.2 183.5L106.1 183.5L113 166.7L119.9 166.7L126.7 166.7L133.6 166.7L140.5 158.3L147.4 158.3L154.2 158.3L161.1 158.3L168 141.4L174.8 141.4L181.7 141.4L188.6 141.4L195.5 133L202.3 133L209.2 133L216.1 133L223 133L229.8 133L236.7 133L243.6 133L250.5 133L257.3 133L264.2 82.5L271.1 82.5L277.9 82.5L284.8 82.5L291.7 82.5L298.6 82.5L305.4 65.7L312.3 65.7L319.2 65.7L326.1 65.7L332.9 65.7L339.8 65.7L346.7 65.7L353.5 65.7L360.4 65.7L367.3 65.7L374.2 65.7L381 65.7L387.9 48.8L394.8 48.8L401.7 48.8L408.5 48.8L415.4 48.8L422.3 48.8L429.2 48.8L436 48.8L442.9 48.8L449.8 48.8L456.6 48.8L463.5 48.8L470.4 48.8L477.3 48.8L484.1 48.8L491 48.8L497.9 48.8L504.8 48.8L511.6 48.8L518.5 48.8L525.4 48.8L532.3 48.8L539.1 48.8L546 48.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The typical wake window the planner uses at each age (a step each time the age band changes).</figcaption></figure>
<!-- /fig:window -->

<!-- fig:bedtime -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="With a 7:00 am wake-up the plan puts bedtime between about 5:45 pm and 7:45 pm, changing each time the number of naps changes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Bedtime if the day starts at 7:00 am</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Bedtime if the day starts at 7:00 am</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="193.6" y2="193.6" style="stroke:var(--line)"/><text x="52" y="197.6" text-anchor="end" style="fill:var(--muted)">17</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">18</text><line x1="58" x2="546" y1="112.8" y2="112.8" style="stroke:var(--line)"/><text x="52" y="116.8" text-anchor="end" style="fill:var(--muted)">19</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">21</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="195.5" x2="195.5" y1="234" y2="238" style="stroke:var(--muted)"/><text x="195.5" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="332.9" x2="332.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="332.9" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="470.4" x2="470.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="470.4" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Age (months)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Bedtime (24-hour clock)</text><path d="M58 163.3L64.9 163.3L71.7 163.3L78.6 163.3L85.5 193.6L92.4 193.6L99.2 143.1L106.1 143.1L113 143.1L119.9 143.1L126.7 143.1L133.6 143.1L140.5 102.7L147.4 102.7L154.2 102.7L161.1 102.7L168 133L174.8 133L181.7 133L188.6 133L195.5 102.7L202.3 102.7L209.2 102.7L216.1 102.7L223 102.7L229.8 102.7L236.7 102.7L243.6 102.7L250.5 102.7L257.3 102.7L264.2 143.1L271.1 143.1L277.9 143.1L284.8 143.1L291.7 143.1L298.6 143.1L305.4 102.7L312.3 102.7L319.2 102.7L326.1 102.7L332.9 102.7L339.8 102.7L346.7 102.7L353.5 102.7L360.4 102.7L367.3 102.7L374.2 102.7L381 102.7L387.9 82.5L394.8 82.5L401.7 82.5L408.5 82.5L415.4 82.5L422.3 82.5L429.2 82.5L436 82.5L442.9 82.5L449.8 82.5L456.6 82.5L463.5 82.5L470.4 82.5L477.3 82.5L484.1 82.5L491 82.5L497.9 82.5L504.8 82.5L511.6 82.5L518.5 82.5L525.4 82.5L532.3 82.5L539.1 82.5L546 82.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The bedtime the planner gives for a 7:00 am wake-up. It jumps down when a nap is dropped and the longer windows start. An estimate from typical wake windows, not a medical rule.</figcaption></figure>
<!-- /fig:bedtime -->

## Where it is used

- **Parents and carers** planning outings around naps.
- **Childminders and nurseries** lining up several babies of similar age.
- **Night-time routines.** A bedtime that matches the last window can make settling easier.
- **Changing routines.** Seeing the day laid out helps when dropping a nap or when clocks change.
- **Explaining the day** to grandparents or a new carer.

## Common mistakes

- **Treating the numbers as rules.** They are averages with wide ranges. Your baby may need an hour either side.
- **Counting a night waking as the wake-up.** Use the time your baby gets up for the day.
- **Pushing a baby to stay awake until the clock says so.** Sleepy signs, such as rubbing eyes or going quiet, come first.
- **Dropping a nap too early.** Short or refused naps for a few days are common and not always a sign of readiness.
- **Ignoring illness and growth spurts.** Sleep changes then; go back to normal when your baby is well.

## Questions people ask

**What if my baby naps for only 30 minutes?** Short naps are common under about 6 months. The plan assumes longer ones, so shorten the nap length and expect another sleep sooner.

**Does it work for premature babies?** Use age counted from the due date and ask your health professional, since the typical numbers describe full-term babies.

**Should bedtime be earlier than 7 pm?** Sometimes. Many babies do well with an early bedtime. Follow what works for yours.
