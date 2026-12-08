---
title: "How are monthly milk, newspaper and house help bills worked out?"
seoTitle: "How milk, newspaper and house help bills are worked out"
summary: "How a month of daily deliveries and house help adds up: units times rate, skipped and extra days, paid leave and the daily rate for help."
tools: [daily-delivery-bill, budget-calculator, expense-tracker, bill-calendar]
updated: 2026-12-08
sources:
  - "Standard arithmetic, no outside rates: units x rate; monthly pay less unpaid leave days at pay / days in the month. All prices in this guide are made-up examples."
---

Many homes pay for things that come every day: milk at the door, a newspaper, drinking water cans, and someone who helps with cleaning or cooking. At the end of the month a bill or a pay day arrives, and the question is always the same: which days were skipped? This guide explains how these monthly amounts are worked out, so you can check them calmly. To keep the month on a calendar and get the totals, use the [[daily-delivery-bill]]; to fit them into your spending, the [[budget-calculator]]; and to log what you paid, the [[expense-tracker]].

## What it is

There are two kinds of daily charge.

**Paid per unit.** Milk packets, newspapers and water cans are billed by how many came:

amount = units delivered × price per unit

Units delivered = the normal units for the month − units skipped + extra units. A newspaper that comes Monday to Saturday has fewer normal days than a 31-day month: December 2026 has 4 Sundays, so 27 papers.

**Paid by the month.** House help, a cook or a driver is usually paid a fixed monthly amount with some days off allowed. When more days are taken, a share is often deducted, and extra days may be paid. The share needs a daily rate, and there are several common rules:

- pay ÷ days in the month (28 to 31), which is what fibub's tool uses;
- pay ÷ 30, the same every month;
- pay ÷ working days, if the help has a weekly day off.

None of these is "the" rule. What matters is that both sides agree it before the month starts.

With 2 paid days off, the deduction is:

deduction = (days off − 2) × daily rate, if days off is more than 2

## How to use it

1. Pick the month in the tool and change the example items to yours, with their price or monthly pay.
2. Set the days each item normally comes (every day, Monday to Saturday or Monday to Friday).
3. As the month goes, tap each day that was skipped, or had an extra delivery. Tick "Remember" if you want to mark days over the month on the same device.
4. At month end, read each item's total and the month's total.
5. Copy the short bill text and send it to the person you pay, so both of you see the same numbers.

## A worked example

February 2027 has 28 days. One litre of milk comes every day at 60, and the house help is paid 4,200 a month with 2 paid days off.

- Milk: the family travels for 4 days and skips milk. 28 − 4 = 24 litres, 24 × 60 = 1,440.
- Help: 5 days off this month, so 5 − 2 = 3 unpaid days. The daily rate is 4,200 ÷ 28 = 150. Deduction 3 × 150 = 450, pay 4,200 − 450 = 3,750.
- The month: 1,440 + 3,750 = 5,190.

With the "÷ 30" rule instead, the daily rate would be 140 and the pay 3,780, which shows why agreeing the rule matters.

## Checked with the tools

The example was run through `itemBill()` in `src/lib/everyday/daily-delivery-bill.ts` in Node: milk with 4 skipped days gave 1,440, and help with 5 days off and 2 paid gave 3,750 (no deduction at 0 or 2 days off: 4,200). The tool's own test checks its page example for December 2026 (4,561.45).

The chart asks `itemBill()` how both amounts change as days are skipped. Milk falls in even steps from the first day; the help's pay stays flat for the paid days off, then falls by the daily rate.

<!-- fig:skip -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Milk falls by 60 for every skipped day, from 1,680. House help stays at 4,200 for the first 2 days off, then falls by 150 (4,200 / 28) for each further day, to 3,000 at 10 days." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>February 2027 bill as days are skipped</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">February 2027 bill as days are skipped</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Days skipped or off in the month</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Amount</text><path d="M58 64.8L106.8 64.8L155.6 64.8L204.4 72.2L253.2 79.6L302 87L350.8 94.4L399.6 101.8L448.4 109.2L497.2 116.6L546 124" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 189.1L106.8 192.1L155.6 195L204.4 198L253.2 201L302 203.9L350.8 206.9L399.6 209.8L448.4 212.8L497.2 215.8L546 218.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">House help (2 paid days off)</text><line x1="285.6" x2="297.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="301.6" y="40" style="fill:var(--muted)">Milk, 1 litre a day</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Amounts from itemBill() in src/lib/everyday/daily-delivery-bill.ts for February 2027 (28 days). Prices are made-up examples.</figcaption></figure>
<!-- /fig:skip -->

## Where it is used

- **Families**: checking the milk and paper bill against a calendar instead of memory.
- **Shared flats**: dividing a water-can or cook bill, which the [[bill-splitter]] can then share.
- **Small offices**: daily tea, milk or water deliveries billed monthly.
- **Employers of household help**: a clear record of leave and extra days, shared in writing.
- **Budgeting**: seeing how much daily items cost over a year.

## Common mistakes

- **Counting a full month for a six-day delivery.** Leave out the days it never comes.
- **Forgetting extras.** Guests or festivals often mean extra packets; mark them the same day.
- **Different daily rates on each side.** Agree days-in-month, 30 or working days before you start.
- **Marking from memory at month end.** Tap the day as it happens; it takes seconds.

## Questions people ask

**What if the price changes mid-month?** Split the item in two, one at each price, and mark the days each applies.

**Should paid leave carry over?** That is between you and the person you employ. The tool counts one month at a time.

**Is a written record useful?** Yes. A shared, simple bill avoids most disagreements, and many people find it fairer for both sides.
