---
title: "Biweekly, semi-monthly or monthly pay: what each paycheque schedule really means"
seoTitle: "Biweekly vs semi-monthly vs monthly pay explained"
summary: "How weekly, biweekly, semi-monthly and monthly pay differ, why a 26-cheque year has two three-cheque months, and how to plan around them."
tools: [paycheck-frequency-converter, hourly-salary, salary-breakdown, timesheet]
updated: 2026-12-08
sources:
  - "Standard payroll arithmetic: 52 weekly, 26 every-two-weeks, 24 twice-a-month and 12 monthly cheques a year. Pay dates are counted in whole weeks from a date you give. No outside rates; amounts are before tax. Check the official source or your payslip for your employer's rules."
---

Two jobs can pay the same yearly salary and still feel very different. One lands money every second Friday, the other on the 15th and the last day of the month. This guide explains the four common pay schedules, why the cheque sizes differ, and why some months bring a surprise third cheque. The working tool is the [[paycheck-frequency-converter]]. To start from an hourly rate, use the [[hourly-salary]] converter; to see what remains after tax, the [[salary-breakdown]]; and to total your hours, the [[timesheet]].

## What it is

A pay schedule is how many times a year you are paid.

- **Weekly:** 52 cheques a year.
- **Biweekly (every two weeks):** 26 cheques, always on the same weekday.
- **Semi-monthly (twice a month):** 24 cheques, on fixed dates such as the 15th and the last day.
- **Monthly:** 12 cheques.

The yearly salary does not change. Only the slicing does: a 52,000 salary is 1,000 weekly, 2,000 biweekly, 2,166.67 semi-monthly or 4,333.33 monthly. Biweekly and semi-monthly are often confused. Biweekly cheques are smaller because there are 26 of them, and semi-monthly cheques are larger because there are 24.

## How to use it

1. Type the amount on your payslip and choose how often it comes.
2. Read the table for the other schedules.
3. Pick any pay date from your calendar and the schedule to count how many pay dates fall in each month of that year.
4. Use the months with an extra cheque for a saving, a debt payment or a big bill.

## A worked example

Someone is paid 2,000 every two weeks, with a pay date on 2 January 2026. That is 26 cheques and 52,000 a year. Months have 4.33 weeks, so most months hold two cheques. But 26 pays across 12 months leaves two months with three: January (2, 16 and 30 January) and July. Those two months bring in 6,000 instead of 4,000, and budgeting from a monthly figure of 4,333.33 hides it.

If the same salary were paid semi-monthly, each cheque would be 2,166.67, which is 166.67 more per cheque but with two fewer cheques a year. A weekly worker with the same first date has five cheques in January, May, July and October. The tool shows exactly which months, for any year.

## Checked with the tools

I ran the figures through `convert()`, `payDates()` and `monthCounts()` in `src/lib/everyday/paycheck-frequency-converter.ts`, the tool's own code. Paid every two weeks from 2 January 2026, there are 26 pay dates with three in January and July; paid weekly, 52 dates with a fifth cheque in four months (January, May, July and October). The chart shows both.

<!-- fig:months -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Paid every two weeks from 2 January 2026, January and July get three cheques and every other month two. Paid weekly, January has 5, and months with five are 1, 5, 7, 10." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pay dates in each month of 2026</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pay dates in each month of 2026</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="218.3" y2="218.3" style="stroke:var(--line)"/><text x="52" y="222.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6</text><line x1="78.3" x2="78.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="78.3" y="269" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="119" x2="119" y1="252" y2="256" style="stroke:var(--muted)"/><text x="119" y="269" text-anchor="middle" style="fill:var(--muted)">F</text><line x1="159.7" x2="159.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="159.7" y="269" text-anchor="middle" style="fill:var(--muted)">M</text><line x1="200.3" x2="200.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="200.3" y="269" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="241" x2="241" y1="252" y2="256" style="stroke:var(--muted)"/><text x="241" y="269" text-anchor="middle" style="fill:var(--muted)">M</text><line x1="281.7" x2="281.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="281.7" y="269" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="322.3" x2="322.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="322.3" y="269" text-anchor="middle" style="fill:var(--muted)">J</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">A</text><line x1="403.7" x2="403.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="403.7" y="269" text-anchor="middle" style="fill:var(--muted)">S</text><line x1="444.3" x2="444.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="444.3" y="269" text-anchor="middle" style="fill:var(--muted)">O</text><line x1="485" x2="485" y1="252" y2="256" style="stroke:var(--muted)"/><text x="485" y="269" text-anchor="middle" style="fill:var(--muted)">N</text><line x1="525.7" x2="525.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="525.7" y="269" text-anchor="middle" style="fill:var(--muted)">D</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Month</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cheques in the month</text><circle cx="78.3" cy="151" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="119" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="159.7" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="200.3" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="281.7" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="322.3" cy="151" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="403.7" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="444.3" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="525.7" cy="184.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="78.3" cy="83.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="119" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="159.7" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="200.3" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="241" cy="83.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="281.7" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="322.3" cy="83.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="363" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="403.7" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="444.3" cy="83.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="485" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="525.7" cy="117.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Every two weeks</text><circle cx="197" cy="36" r="4" style="fill:var(--c-tools)"/><text x="208" y="40" style="fill:var(--muted)">Weekly</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From payDates() and monthCounts() in the paycheck frequency converter, with 2 January 2026 as a pay date. Weekly pay has 52 dates and every-two-weeks pay has 26, so the extra cheques land in a few months only.</figcaption></figure>
<!-- /fig:months -->

Months with an extra cheque are a calendar fact, not a bonus. They are why many people budget from two cheques a month and treat the third as savings.

## Planning around three-cheque months

Because the extra cheque is predictable, you can plan for it a year ahead. A simple rule: build your budget on two cheques a month and treat the third as a bonus with a job to do. Common jobs are an extra payment on a loan or credit card, a top-up to an emergency fund, or the annual bills that are due in that month, such as insurance or a subscription renewal. If your rent is paid on the first of the month, check where the pay dates fall relative to it: a month with pay dates on the 2nd, 16th and 30th looks very different from one with pay dates on the 14th and 28th.

If you are comparing two job offers, convert both to a yearly figure first. A weekly rate of 500 and a biweekly rate of 1,000 are the same 26,000 a year, but a monthly 2,200 is 26,400 and so slightly more. The converter makes that comparison in a few seconds, before tax.

## Where it is used

- **Comparing two job offers** that pay on different schedules.
- **Mortgage and rent planning,** when rent is monthly but pay is not.
- **Payroll teams,** checking an annual amount against a schedule.
- **Savings plans,** that use a three-cheque month for an extra deposit.

## Common mistakes

- **Multiplying a biweekly cheque by two for a month.** That gives 24 times the cheque a year, not 26.
- **Dividing a year by 52 for a semi-monthly worker.** Use 24 cheques.
- **Forgetting a 27th pay date.** In some years a biweekly schedule has 27 dates. Count them with a calendar.
- **Planning around gross pay.** Cheques after tax are smaller.

## Questions people ask

**Is biweekly or semi-monthly better?** Neither pays more for the same salary. Semi-monthly dates are steadier for bills; biweekly gives two extra-cheque months.

**Why does my cheque not match the table?** The tool is before tax and deductions, and an employer may use 2,080 hours or another rule for hourly pay. Check the official source or your payslip.

**Do overtime and bonuses change it?** They change the amount, not how many cheques there are.

Not financial advice.
