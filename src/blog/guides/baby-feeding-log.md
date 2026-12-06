---
title: "Why keep a baby feeding and nappy diary, and how the daily totals add up"
seoTitle: "Why track baby feeds, sleep and nappies?"
summary: "What a newborn diary of feeds, sleeps and wet or dirty nappies is for, how the day's totals are counted (including sleep across midnight), and how to share it."
tools: [baby-feeding-log, baby-growth-percentile, sleep-calculator, health-log]
updated: 2026-12-06
sources:
  - "Totals are simple counts and sums of what you log. Millilitres to US fluid ounces uses 1 US fl oz = 29.5735295625 ml (NIST Handbook 44, appendix C)."
  - "No feeding amounts, sleep targets or nappy counts are judged here: ask your health visitor or doctor what is right for your baby. Not medical advice."
---

In the first weeks with a new baby, a midwife, health visitor or doctor will often ask simple questions that are surprisingly hard to answer at 3 a.m.: how many feeds since yesterday, how many wet nappies (diapers), how long did the baby sleep? A short diary turns those guesses into counts. This article explains what such a diary is for, exactly how the Baby log adds up each day, and how to read the totals sensibly. It is a counting tool, not medical advice, and every number in it is an estimate from what you tap in: ask your health professional what is right for your baby. To see how weight and length compare with growth charts, use [[baby-growth-percentile]]; to plan your own rest around night feeds, try the [[sleep-calculator]]; and for your own symptoms or medicines, keep notes in the [[health-log]].

## What it is

A feeding and nappy diary is a list of timed entries. Each entry is one of four kinds:

- **Breastfeed**: the time, the side (left or right) and the minutes.
- **Bottle**: the time and the amount in millilitres (or ounces).
- **Sleep**: the time the baby fell asleep and the time they woke.
- **Nappy**: wet, dirty, or both.

From that list the log builds **daily totals** for one calendar day at a time, from midnight to midnight on your device's clock:

- **Feeds** = breastfeeds + bottles. Breast minutes and bottle millilitres are added up separately.
- **Ounces** are shown by dividing millilitres by 29.57 (one US fluid ounce is 29.5735 ml). The log always stores millilitres, so switching units never changes the record.
- **Sleep** is the time between "fell asleep" and "woke up". A sleep that crosses midnight is **split at midnight**: the part before counts on the first day and the part after on the next, so no hours are counted twice.
- **Nappies** are counted once each, but a nappy marked "both" adds one to the wet count *and* one to the dirty count. That is why wet + dirty can be more than the number of nappies.

Why count at all? Professionals use feeds and nappies as everyday signs of whether a baby is getting enough milk, alongside weight checks. Only they can say what your baby's numbers mean; the diary simply makes the numbers accurate.

## How to use it

1. Tap **Breast: left** or **Breast: right** after a feed. Set **Breastfeed minutes** first if it was not the usual length.
2. For a bottle, set the **Bottle amount** in ml or oz, then tap **Bottle**.
3. At a change, tap **Nappy: wet**, **Nappy: dirty** or **Nappy: both**.
4. Tap **Fell asleep** when the baby drops off; the button turns into **Woke up** for the end.
5. Forgot an entry? Type the **Time** first, then tap the button.
6. Use the arrows to see other days, and **Download CSV** or **Print summary** before an appointment.

## A worked example

Here is a made-up second day from a three-day log (example numbers, not targets):

- Sleeps: from the night before, 22:00 to 03:00; then 04:00 to 07:00, 10:00 to 11:15, 14:00 to 16:30, and 21:30 to 01:30 the next night.
- Feeds: a bottle of 120 ml at 03:10, right breast 14 minutes at 07:15, a bottle of 150 ml at 12:00, left breast 20 minutes at 18:30.
- Nappies: wet at 03:30, dirty at 12:20, wet at 19:00.

The totals for that day are **Feeds 4 (breast 2, 34 min; bottle 2, 270 ml)**, which is 9.1 oz, **Sleep 12 h 15 min** and **Nappies 3 (wet 2, dirty 1)**.

The sleep needs care. The night sleep from 22:00 to 03:00 lasts 5 hours, but only the **3 hours after midnight** belong to this day; the other 2 hours were counted on day 1. Likewise, of the 21:30 to 01:30 sleep, only the **2.5 hours before midnight** count today. So the day's sleep is 3 + 3 + 1.25 + 2.5 + 2.5 = 12.25 hours.

## Checked with the tools

The three-day log was run through `totals()` and `hm()` from `src/lib/everyday/babylog.ts`, the code behind the Baby log, by `scripts/blog-figures/baby-feeding-log-guide.mjs` (with the clock set to UTC so midnight is fixed). It gave the day-2 totals above, plus 11 h 30 min of sleep on day 1 and 12 h 30 min on day 3. The chart shows how much of each day's sleep came from a sleep that began the evening before.

<!-- fig:sleep -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="Sleep counted per day: 11.5, 12.25, 12.5 hours, of which 0, 3, 1.5 hours came from a sleep that started before midnight." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Sleep counted on each day of a made-up 3-day log</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Sleep counted on each day of a made-up 3-day log</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="168.3" y2="168.3" style="stroke:var(--line)"/><text x="52" y="172.3" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="114.5" y2="114.5" style="stroke:var(--line)"/><text x="52" y="118.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="60.8" y2="60.8" style="stroke:var(--line)"/><text x="52" y="64.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="98.7" x2="98.7" y1="222" y2="226" style="stroke:var(--muted)"/><text x="98.7" y="239" text-anchor="middle" style="fill:var(--muted)">Day 1</text><line x1="302" x2="302" y1="222" y2="226" style="stroke:var(--muted)"/><text x="302" y="239" text-anchor="middle" style="fill:var(--muted)">Day 2</text><line x1="505.3" x2="505.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="505.3" y="239" text-anchor="middle" style="fill:var(--muted)">Day 3</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Day</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours of sleep</text><path d="M98.7 98.4L302 90.3L505.3 87.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 222L302 189.8L505.3 205.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="98.7" cy="98.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="90.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="87.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="98.7" cy="222" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="189.8" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="505.3" cy="205.9" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">All sleep counted that day</text><line x1="271.2" x2="283.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="287.2" y="40" style="fill:var(--muted)">Part from a sleep that began the night before</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up 3-day log run through totals() from the Baby log. A night sleep that crosses midnight is split: the hours after midnight count on the next day, so no day gets them twice. Example data, not a target for any baby.</figcaption></figure>
<!-- /fig:sleep -->

## Where it is used

- **Newborn check-ups.** Feeds and nappies over the last day or two are common questions in the first weeks.
- **Shared night shifts.** The parent taking over can see when the last feed was and which side.
- **Appointments for a concern.** A printed week of entries is clearer than memory. If you are worried about your baby, contact a health professional straight away rather than waiting to log more.

## Common mistakes

- **Forgetting to tap Woke up.** The sleep keeps running and the day's sleep total grows. Tap it, or delete the entry and add it again with the right times.
- **Logging a past entry at the current time.** Set the Time box first, then tap.
- **Comparing with someone else's baby.** Numbers vary widely between healthy babies. Ask your own health visitor or doctor.
- **Closing the tab without keeping it.** Entries live only in the tab unless you tick **Keep on this device**. Download the CSV if you need a copy.

## Questions people ask

**Why does a day show sleep before the first "Fell asleep" of that day?** It is the part after midnight of a sleep that started the evening before.

**Is the bottle amount what the baby drank or what was made up?** Whatever you type. Many parents log what was actually drunk; just be consistent.

**Can I log expressed milk or formula separately?** The log has one bottle type. Use the CSV in a spreadsheet and add a note column if you need to split them.
