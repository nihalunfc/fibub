---
title: "Night shift pay: how shift differentials and overtime add up"
seoTitle: "Night shift pay: how differentials and overtime add up"
summary: "How night, weekend and holiday pay extras are worked out, flat or percent, how overtime sits on top, and why your effective hourly rate beats your base rate."
tools: [shift-differential-calculator, overtime-calculator, hourly-salary, timesheet]
updated: 2026-12-08
sources:
  - "Plain arithmetic on the numbers you type; no outside rates. How shift extras and overtime combine depends on your country, contract and union agreement. Not re-opened on 2026-12-08: US Department of Labor guidance on the overtime regular rate and your province's or country's employment standards. Check the official source."
---

Two people can have the same base rate and very different pay slips, because one works nights and the other works days. The gap comes from shift differentials, the extra amounts employers add for hours that are harder to staff, and from overtime on top. This guide explains how those extras are built up, so you can check a pay slip or compare two job offers. Use the [[shift-differential-calculator]] to do the sums, the [[overtime-calculator]] for the overtime rules of a place, and [[hourly-salary]] to turn the result into a monthly or yearly figure.

## What it is

A **shift differential** is a premium paid on top of your base hourly rate for certain hours: nights, weekends, public holidays, or a particular unit. It comes in two forms.

- **Flat:** a fixed amount per hour, such as $3.00 more at night. It does not change if your base rate rises.
- **Percent:** a share of the base rate, such as 15% at night. At 100% the hour pays double.

The pay for a shift kind is hours x (base rate + extra). Add the kinds to get **straight pay**. Divide straight pay by all hours to get the **blended rate**. If you work more than the overtime limit (often 40 hours a week), each extra hour earns a premium of (multiplier - 1) x a rate. The question is which rate. In some places the premium is worked from the blended rate, so your shift extras raise it; in others from the base rate. Rules and contracts differ, so check yours.

Your **effective hourly rate** is the weekly total divided by the hours worked. It is the fairest number for comparing jobs.

## How to use it

1. Choose your currency and type the base rate.
2. Type the weekly hours for day, night, weekend and holiday shifts.
3. For each extra, type the amount and choose flat or percent.
4. Type when overtime starts and the multiplier, and tick or untick the blended-rate box to match your contract.
5. Read the weekly pay, the effective rate and the table by shift.
6. Change one input at a time (for example more night hours) to see what it is worth.

## A worked example

A care worker is paid $18.40 an hour, with 15% extra at night. One week has 10 day hours and 38 night hours, 48 in all. Night pay is 38 x ($18.40 + $2.76) = 38 x $21.16 = $804.08, and day pay is 10 x $18.40 = $184.00, so straight pay is **$988.08**. The shift extra is $104.88. With overtime after 40 hours at time and a half, 8 hours are overtime. The blended rate is $988.08 / 48 = $20.585, so the premium is 8 x 0.5 x $20.585 = **$82.34**. The week pays **$1,070.42**, an effective **$22.30** an hour, which is 21% above the base rate.

## Checked with the tools

The numbers above were run through the tool's own maths (`src/lib/money/shift-differential-calculator.ts`) in Node 22 with `shiftPay()`. The chart reruns it for a 40-hour week (no overtime) as night hours go from 0 to 40, once with a 15% night extra and once with a flat $3.00 extra. At a base rate of $18.40, 15% is $2.76, so the percent line sits a little below the flat one.

<!-- fig:shiftrate -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Effective hourly rate rises in a straight line from $18.40 with no night hours to $21.16 (15%) or $21.40 ($3.00 flat) with 40 night hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Effective hourly rate in a 40-hour week</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Effective hourly rate in a 40-hour week</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">18</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">19</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">21</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">22</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Night hours in the week</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Effective rate ($ an hour)</text><path d="M58 231.8L70.2 228.3L82.4 224.8L94.6 221.3L106.8 217.9L119 214.4L131.2 210.9L143.4 207.4L155.6 203.9L167.8 200.4L180 197L192.2 193.5L204.4 190L216.6 186.5L228.8 183L241 179.5L253.2 176L265.4 172.6L277.6 169.1L289.8 165.6L302 162.1L314.2 158.6L326.4 155.1L338.6 151.7L350.8 148.2L363 144.7L375.2 141.2L387.4 137.7L399.6 134.2L411.8 130.7L424 127.3L436.2 123.8L448.4 120.3L460.6 116.8L472.8 113.3L485 109.8L497.2 106.4L509.4 102.9L521.6 99.4L533.8 95.9L546 92.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 231.8L70.2 228L82.4 224.2L94.6 220.4L106.8 216.7L119 212.9L131.2 209.1L143.4 205.3L155.6 201.5L167.8 197.7L180 193.9L192.2 190.1L204.4 186.4L216.6 182.6L228.8 178.8L241 175L253.2 171.2L265.4 167.4L277.6 163.6L289.8 159.8L302 156.1L314.2 152.3L326.4 148.5L338.6 144.7L350.8 140.9L363 137.1L375.2 133.3L387.4 129.5L399.6 125.8L411.8 122L424 118.2L436.2 114.4L448.4 110.6L460.6 106.8L472.8 103L485 99.2L497.2 95.4L509.4 91.7L521.6 87.9L533.8 84.1L546 80.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">15% night extra</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="208" y="40" style="fill:var(--muted)">$3.00 flat night extra</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Effective hourly rate for a 40-hour week at a base rate of $18.40 as night hours grow, from shiftPay() in the shift differential calculator. Every night hour adds its extra to the average.</figcaption></figure>
<!-- /fig:shiftrate -->

## Where it is used

- **Healthcare and care homes:** night and weekend extras are common.
- **Factories and warehouses:** the second and third shifts often carry an extra.
- **Call centres and security:** evening and overnight cover.
- **Transport and hospitality:** holidays and late hours pay more.

## Common mistakes

- **Comparing base rates only.** Compare effective rates for the hours you would really work.
- **Mixing flat and percent.** A flat $3 and 15% are only equal at one base rate.
- **Counting an hour twice.** A night shift on a weekend may get one extra, not both. Read your contract.
- **Assuming overtime ignores your extras.** Check how your employer works the premium.
- **Forgetting tax.** All of this is before tax and deductions.

## Questions people ask

**Is a shift differential the same as overtime?** No. A differential depends on when you work; overtime depends on how many hours you work. They can both apply in one week.

**Can an employer cut the differential?** It depends on your contract and local law. Check the official source or ask your union or HR.

**Do part-timers get it?** Usually yes, if they work those hours, but check your contract.
