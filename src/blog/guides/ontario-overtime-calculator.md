---
title: "How overtime works in Ontario: the 44-hour week and averaging agreements"
seoTitle: "Ontario's 44-hour overtime rule and averaging explained"
summary: "Why Ontario counts overtime by the week, not the day, how an averaging agreement changes your pay, where the minimum wage fits, and how to check a pay stub."
tools: [ontario-overtime-calculator, overtime-calculator, timesheet, hourly-salary]
updated: 2026-12-06
sources:
  - "Ontario minimum wage from 1 October 2026 (general $17.95, student $16.90, homeworker $19.70; before that $17.60, $16.60, $19.35): Government of Ontario, https://www.ontario.ca/minimumwage (checked 2026-12-05)"
  - "Overtime (over 44 hours a week, 1.5 times the regular rate, averaging over 2 to 4 weeks by written agreement, salary divided by 44): Your guide to the Employment Standards Act, Overtime pay, https://www.ontario.ca/document/your-guide-employment-standards-act-0/overtime-pay (checked 2026-12-05)"
  - "Federal minimum wage $18.15 from 1 April 2026 (federally regulated employers): Employment and Social Development Canada, https://www.canada.ca/en/employment-social-development/news/2026/03/government-of-canada-raises-the-federal-minimum-wage.html (checked 2026-12-05). Hunting, fishing and wilderness guides have block rates not covered here. Check the official source."
---

Ontario's overtime rule fits in one line, yet it surprises many workers: a 12-hour shift is not overtime on its own, and two very different weeks can pay the same. This article explains the 44-hour week, what an averaging agreement does to your pay, how the minimum wage and the federal rate fit in, and how to spot a short pay stub. It is for hourly workers in retail, warehouses, restaurants and care homes, students with part-time jobs, and small employers doing payroll for the first time. For overtime rules outside Ontario, use the general [[overtime-calculator]]; to log your shifts as you go, keep a [[timesheet]]; and to see what a wage adds up to over a year, try [[hourly-salary]]. This is general information, not legal advice: check the official source for your own case.

## What it is

Under Ontario's Employment Standards Act, most employees earn **overtime for every hour over 44 in a work week**, paid at **1.5 times the regular rate**. The count is by week, not by day. Eleven hours on Monday is not overtime by itself; it only counts if the week passes 44 hours. A contract can promise more (for example overtime after 8 hours a day or 40 a week), but never less.

**Regular pay** = regular hours × hourly rate

**Overtime pay** = overtime hours × hourly rate × 1.5

**An averaging agreement** is a written agreement that lets an employer judge overtime across 2, 3 or 4 weeks together. The limit becomes 44 times the number of weeks: 88 hours over two weeks, 132 over three, 176 over four. Hours over that total are overtime, however they are spread. Without one, each week is judged on its own, so an uneven pattern (50 hours, then 38) earns overtime for the busy week. Averaging needs your written agreement; the official guide explains how long one can last and how it can end.

**The minimum wage** is a floor for the regular rate. From 1 October 2026 it is $17.95 an hour for most jobs, $16.90 for students under 18 in limited hours and $19.70 for homeworkers. If your employer is federally regulated (banks, airlines, interprovincial trucking), the federal minimum of $18.15 applies when it is higher.

**Salaried staff** who are not exempt get a regular rate of weekly salary ÷ 44, and overtime is 1.5 times that.

## How to use it

1. Choose the **Kind of job** so the right minimum wage is checked.
2. Type your **Hourly pay ($)**, and change **Overtime pays (times the rate)** only if your contract pays more than 1.5.
3. Pick the number of **Weeks to check** (1 to 4) and type the **Hours worked** in each week.
4. Tick **I have a written averaging agreement** only if you signed one.
5. Optionally type the **Gross pay on your pay stub for these weeks**.
6. Read the split into regular and overtime hours, the expected pay and any warning about the minimum wage or a short stub.

## A worked example

Priya works in a warehouse at **$18.50 an hour**. Over two weeks she works **48 hours** and then **42 hours**. Her stub for the two weeks shows **$1,665.00** gross.

- **Minimum wage check:** $18.50 is above the general Ontario minimum of $17.95 and the federal $18.15. Fine.
- **Week 1:** 48 − 44 = **4 overtime hours**. Week 2 has none.
- **Regular pay:** (44 + 42) = 86 hours × $18.50 = **$1,591.00**.
- **Overtime pay:** 4 hours × $18.50 × 1.5 = 4 × $27.75 = **$111.00**.
- **Expected gross:** $1,591.00 + $111.00 = **$1,702.00**. The stub is **$37.00 short**, which is the overtime paid at the regular rate instead of 1.5 times: 4 × ($27.75 − $18.50) = $37.00.

If Priya had signed an averaging agreement for two-week periods, the limit would be 88 hours: 90 − 88 = 2 overtime hours, so regular pay is 88 × $18.50 = $1,628.00, overtime is 2 × $27.75 = $55.50, and the gross is **$1,683.50**. Even then the stub would be $18.50 short.

## Checked with the tools

A script (`scripts/blog-figures/ontario-overtime-calculator-guide.mjs`) ran the example through the checker's own `ontarioPay()` in `src/lib/money/ontario-pay.ts`. It returned 86 regular and 4 overtime hours, $1,591.00 + $111.00 = $1,702.00, $37.00 short, and with averaging $1,683.50. It then worked out the pay for every week from 30 to 60 hours and for every split of 90 hours over two weeks.

<!-- fig:week -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Pay rises by 18.50 dollars an hour up to 44 hours and by 27.75 dollars an hour after; at 60 hours it is 1,258 dollars instead of 1,110." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One week's gross pay at $18.50 an hour</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One week's gross pay at $18.50 an hour</text><line x1="58" x2="546" y1="218" y2="218" style="stroke:var(--line)"/><text x="52" y="222" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="170" y2="170" style="stroke:var(--line)"/><text x="52" y="174" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="74" y2="74" style="stroke:var(--line)"/><text x="52" y="78" text-anchor="end" style="fill:var(--muted)">1.2e+3</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="139.3" x2="139.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="139.3" y="259" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="220.7" x2="220.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="220.7" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="464.7" x2="464.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="464.7" y="259" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Hours worked in the week</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gross pay ($)</text><line x1="285.7" x2="285.7" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="289.7" y="62" text-anchor="start" style="fill:var(--muted)">44 h</text><path d="M58 228.8L74.3 224.4L90.5 219.9L106.8 215.5L123.1 211L139.3 206.6L155.6 202.2L171.9 197.7L188.1 193.3L204.4 188.8L220.7 184.4L236.9 180L253.2 175.5L269.5 171.1L285.7 166.6L302 160L318.3 153.3L334.5 146.7L350.8 140L367.1 133.3L383.3 126.7L399.6 120L415.9 113.4L432.1 106.7L448.4 100L464.7 93.4L480.9 86.7L497.2 80.1L513.5 73.4L529.7 66.7L546 60.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 228.8L74.3 224.4L90.5 219.9L106.8 215.5L123.1 211L139.3 206.6L155.6 202.2L171.9 197.7L188.1 193.3L204.4 188.8L220.7 184.4L236.9 180L253.2 175.5L269.5 171.1L285.7 166.6L302 162.2L318.3 157.8L334.5 153.3L350.8 148.9L367.1 144.4L383.3 140L399.6 135.6L415.9 131.1L432.1 126.7L448.4 122.2L464.7 117.8L480.9 113.4L497.2 108.9L513.5 104.5L529.7 100L546 95.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">With overtime after 44 h</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="272.8" y="40" style="fill:var(--muted)">All hours at the regular rate</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Gross pay for one week from the checker's ontarioPay() at $18.50 an hour, overtime at 1.5 times after 44 hours, against the same hours all at the regular rate.</figcaption></figure>
<!-- /fig:week -->

<!-- fig:averaging -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="With averaging, 90 hours over two weeks always give 2 overtime hours, 55.50 dollars. Judged week by week, overtime pay grows from 55.50 dollars at a 45 and 45 split to 166.50 dollars at a 50 and 40 split." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Overtime pay for 90 hours over two weeks</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Overtime pay for 90 hours over two weeks</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179" y2="179" style="stroke:var(--line)"/><text x="52" y="183" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="136" y2="136" style="stroke:var(--line)"/><text x="52" y="140" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="93" y2="93" style="stroke:var(--line)"/><text x="52" y="97" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="155.6" x2="155.6" y1="222" y2="226" style="stroke:var(--muted)"/><text x="155.6" y="239" text-anchor="middle" style="fill:var(--muted)">42</text><line x1="253.2" x2="253.2" y1="222" y2="226" style="stroke:var(--muted)"/><text x="253.2" y="239" text-anchor="middle" style="fill:var(--muted)">44</text><line x1="350.8" x2="350.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="350.8" y="239" text-anchor="middle" style="fill:var(--muted)">46</text><line x1="448.4" x2="448.4" y1="222" y2="226" style="stroke:var(--muted)"/><text x="448.4" y="239" text-anchor="middle" style="fill:var(--muted)">48</text><line x1="546" x2="546" y1="222" y2="226" style="stroke:var(--muted)"/><text x="546" y="239" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Hours in week 1 (week 2 is 90 minus this)</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Overtime pay ($)</text><path d="M58 78.8L106.8 102.7L155.6 126.5L204.4 150.4L253.2 174.3L302 174.3L350.8 174.3L399.6 150.4L448.4 126.5L497.2 102.7L546 78.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 174.3L106.8 174.3L155.6 174.3L204.4 174.3L253.2 174.3L302 174.3L350.8 174.3L399.6 174.3L448.4 174.3L497.2 174.3L546 174.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Weeks judged one by one</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="265.6" y="40" style="fill:var(--muted)">Averaging agreement</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The same 90 hours split differently between two weeks, run through ontarioPay() with and without averaging. Judged week by week, whichever week goes over 44 hours earns overtime, so an uneven split pays more.</figcaption></figure>
<!-- /fig:averaging -->

The second chart shows the whole effect of averaging: with an even 45 and 45 split it makes no difference, and the more uneven the weeks, the more overtime pay it removes.

## Where it is used

- **Checking a pay stub** before raising it with a manager or payroll.
- **Small employers** setting up payroll, who need the same split for every worker.
- **Shift planning.** Managers check whether a rota pushes anyone past 44 hours.

## Common mistakes

- **Counting overtime by the day.** Ontario's rule is weekly. Daily overtime only applies if your contract says so.
- **Adding vacation pay or bonuses to the hours.** Overtime is about hours worked. Leave vacation pay, public holiday pay and bonuses out of the hourly check.
- **Assuming averaging applies.** It needs a written agreement. Without one, each week stands alone.
- **Forgetting the exemptions.** Managers, some professionals and several other jobs have different or no overtime rules. Check the official source or contact the Employment Standards Information Centre.

## Questions people ask

**Can I take time off instead of overtime pay?** Yes, if you agree in writing: 1.5 hours off for each overtime hour, normally taken within three months (or twelve if you agree).

**Does unpaid break time count towards 44 hours?** No. Only hours worked count, so an unpaid 30-minute lunch is left out.

**Is overtime taxed more?** No. It is ordinary income. A bigger cheque can have more tax taken off at source, but the yearly tax is worked out on your total income.
