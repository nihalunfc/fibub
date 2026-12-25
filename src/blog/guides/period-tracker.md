---
title: "How period prediction works: cycle length, averages and the fertile window"
seoTitle: "How period prediction works: cycle length and averages"
summary: "How a period date is predicted from your own history, what cycle length means, why one missed log can throw it off, and how the fertile window is estimated."
tools: [period-tracker, ovulation-calendar, due-date-calculator, health-log]
updated: 2026-12-07
sources:
  - "Cycle length is counted from the first day of one period to the first day of the next, as defined by the NHS and ACOG (nhs.uk, acog.org, checked 2026-12-05). Ovulation is taken as about 14 days before the next period, and the fertile window as the 5 days before ovulation plus the day after (about six days ending the day after ovulation), the same rule used by common fertility guidance. Prediction is fibub's own arithmetic: the average of your last 6 cycles. Estimates only; not contraception advice and not medical advice."
---

A period prediction is an average of your own dates, not a reading of your body. This article explains that arithmetic: how cycle length is counted, why an average of recent cycles is used, how the fertile window is placed, and where the method goes wrong. The period tracker does exactly this sum, on your device. It is general health information, not medical advice, and not a method of contraception. For a closer look at fertile days, use the [[ovulation-calendar]]; if you become pregnant, the [[due-date-calculator]] takes over from the first day of your last period.

## What it is

**Cycle length** is the number of days from the **first day of one period to the first day of the next**. The NHS and the American College of Obstetricians and Gynecologists both count it this way. An average cycle is about 28 days, but cycles anywhere from about 21 to 35 days are common, and many people vary by a few days from month to month.

**The prediction.** Given a list of start dates, the tracker:

1. Works out each cycle length between one start and the next.
2. Averages the **last 6** cycles (or all of them, if there are fewer). Recent cycles let the average follow slow changes.
3. Adds the rounded average to the last start date to get the next period, then adds it again for the two after that.
4. Uses the average length of your logged periods (rounded) to mark how long each predicted period lasts.

**Next start = last start + average cycle**

**The fertile window.** Ovulation usually happens about **14 days before the next period starts**. That part of the cycle (the luteal phase) varies less than the part before ovulation, so counting back works better than counting forward. Sperm can survive several days, so the fertile window is placed from **5 days before** the estimated ovulation day to **the day after** it.

**How rough is it?** If your recent cycles differ by more than 7 days from shortest to longest, the tracker says the dates are only rough. With irregular cycles an average hides a wide spread, and the fertile window estimate is even less certain.

## How to use it

1. Pick the first day of a period, type how many days it lasted (1 to 14) and press **Add this period**.
2. Add past periods as well, at least two, so there is at least one full cycle to measure.
3. Read your average cycle and period length, the next three predicted periods and fertile windows, and the cycles the average used.
4. Flip through the calendar with the arrows: logged periods, predicted periods and fertile days are marked in different styles.
5. To keep your dates, tick **Keep my dates on this device** (off by default), or download your data as a JSON file and load it later. **Clear everything** removes it all.

## A worked example

Priya logs four periods in 2026:

| Started | Lasted |
|---|---|
| 3 August | 5 days |
| 2 September | 4 days |
| 4 October | 5 days |
| 1 November | 5 days |

- Cycle lengths: 3 Aug to 2 Sep is **30 days**, 2 Sep to 4 Oct is **32 days**, 4 Oct to 1 Nov is **28 days**.
- Average cycle: (30 + 32 + 28) ÷ 3 = **30 days**. The spread is 32 − 28 = 4 days, so no "rough" warning.
- Average period: (5 + 4 + 5 + 5) ÷ 4 = 4.75, rounded to **5 days**.
- Next period: 1 November + 30 days = **1 December 2026**, marked to 5 December. Then **31 December** and **30 January 2027**.
- Ovulation for the December period: 1 December − 14 days = **17 November**, so the fertile window is **12 to 18 November**.

**One missed log.** Had she forgotten to log 4 October, the tracker would see cycles of 30 and **60** days, average 45, and predict mid-December. It would also show the "rough" warning, because 60 − 30 is far more than 7. A sudden very long cycle in your list is often a missing entry.

## Checked with the tools

The example was run through the tracker's own code (`src/lib/everyday/period.ts`) in Node: `analyse()` returned cycles of 30, 32 and 28 days, an average of 30, a period length of 4.75, the three predicted starts, ovulation on 17 November and a fertile window of 12 to 18 November. With the October entry removed it returned cycles of 30 and 60, an average of 45, and the irregular flag.

The chart shows the cycles the tracker sees in both versions of Priya's log. The two cycles on either side of the missing entry merge into one 60-day cycle, which lifts the average from 30 to 45 days and moves the next predicted start from 1 to 16 December.

<!-- fig:missed -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="With all four starts logged the cycles are 30, 32, 28 days, average 30; leaving out 4 October gives 30 and 60 days, average 45, and the irregular warning." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What one missing log does to the average cycle</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What one missing log does to the average cycle</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="191.6" y2="191.6" style="stroke:var(--line)"/><text x="52" y="195.6" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="151.1" y2="151.1" style="stroke:var(--line)"/><text x="52" y="155.1" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="155.6" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="253.2" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="350.8" y="249" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="448.4" y="249" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Days since 3 August 2026 (cycle ending)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cycle length (days)</text><line x1="58" x2="546" y1="191.6" y2="191.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="186.6" text-anchor="end" style="fill:var(--muted)">average 30 days</text><line x1="58" x2="546" y1="130.9" y2="130.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="125.9" text-anchor="end" style="fill:var(--muted)">average 45 days</text><circle cx="204.4" cy="191.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="360.6" cy="183.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="199.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="191.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="70.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">All four periods logged</text><circle cx="254.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="265.6" y="40" style="fill:var(--muted)">4 October left out</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Priya's log run through analyse() twice. Each dot is one cycle, placed at the day it ended. An estimate, not medical advice.</figcaption></figure>
<!-- /fig:missed -->

## Where it is used

- **Planning ahead**: travel, exams and long shifts.
- **Noticing change**: a cycle that suddenly gets much longer or shorter is easy to spot in the list, and worth mentioning to a doctor.
- **Trying to conceive**: the fertile window shows when chances are highest, though ovulation tests are more precise.
- **Medical appointments**: doctors often ask for the first day of your last period and your usual cycle length; keep notes alongside in [[health-log]].

## Common mistakes

- **Logging the last day instead of the first.** Always log the day bleeding starts.
- **Missing a month.** As above, one gap doubles a cycle. Add the missing date, even if approximate.
- **Using it as contraception.** Ovulation can come early or late in any cycle. A calendar estimate cannot prevent pregnancy.
- **Trusting it with very irregular cycles.** Use the dates as a rough guide only, and talk to a doctor if cycles are often under 21 or over 35 days.

## Questions people ask


**Does a short period change the prediction?** No. Only start dates set the next start; period length only sets how many days are marked.

**When should I see a doctor?** If periods stop for several months when you are not pregnant, are very heavy or painful, or bleeding happens between periods. This is not medical advice.
