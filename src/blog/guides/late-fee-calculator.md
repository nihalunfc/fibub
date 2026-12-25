---
title: "Late payment interest explained: what you can charge"
summary: "How late payment interest and fees on overdue invoices are worked out, the UK 8% plus base rate rule, fixed sums, simple versus compound interest, and caps."
tools: [late-fee-calculator, invoice-maker, credit-note-maker, compound-interest]
updated: 2026-12-08
sources:
  - "UK statutory interest on late business-to-business payments: 8% a year plus the Bank of England base rate, simple interest, daily amount is the annual amount divided by 365: GOV.UK, https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt (checked 2026-12-08)"
  - "Fixed sums for late payment: 40 under 1,000, 70 for 1,000 to 9,999.99, 100 for 10,000 or more, once per late payment: GOV.UK, https://www.gov.uk/late-commercial-payments-interest-debt-recovery/claim-debt-recovery-costs (checked 2026-12-08)"
  - "Which base rate applies (30 June for July to December, 31 December for January to June) comes from the Late Payment of Commercial Debts (Interest) Act 1998; not re-confirmed on the pages opened. Check the official source."
  - "Usury caps differ by state and country and are not covered here. Check the law where you work."
---

A late invoice costs you twice: you wait for the money, and you lose what that money could have done. This guide explains how interest and fees on a late bill are calculated, so the [[late-fee-calculator]] result is no surprise. Once you know the sum, you can add it to a new bill with the [[invoice-maker]], reduce a bill with the [[credit-note-maker]], or compare it with compounding in the [[compound-interest]] calculator.

## What it is

**Late payment interest** is a charge for each day after the due date that an invoice stays unpaid. Most terms use **simple interest**: the rate applies to the original amount only, so interest does not earn interest. The sum is:

interest = amount x yearly rate x days late / 365

A rate quoted per month or per day is first turned into a yearly one: 1.5% a month is 18% a year, and 0.1% a day is 36.5% a year. A **flat fee** is a fixed sum added once on top.

In the UK, for contracts between businesses, a law gives a default if the contract is silent: **8% a year plus the Bank of England base rate**, and a **fixed sum** per late invoice of 40 pounds under 1,000, 70 pounds from 1,000 to 9,999.99 and 100 pounds from 10,000. Interest starts the day after the due date. A contract that sets a different rate overrides this. The rule does not cover consumers. Elsewhere there may be limits on what you may charge, especially in the US where state **usury laws** cap interest, so check the official source first.

## How to use it

1. Enter the invoice amount and its due date.
2. Pick the day you want the total for.
3. Choose the method: UK statutory, or a percent a day, month or year.
4. Type the base rate (for the UK rule) or your agreed rate.
5. Tick the fixed sum or type your own fee.
6. Read the interest, the fees and the total now owed, then copy the result.

## A worked example

An invoice for 1,000 pounds was due on 1 November 2026 and is paid on 21 December, which is 50 days late. With a base rate of 0.5%, the rate is 8.5% a year. Interest is 1,000 x 0.085 x 50 / 365 = **11.64**. Add the 70 fixed sum, and the total is **81.64**, so 1,081.64 is owed. GOV.UK's own example shows 11.50, because it rounds the daily amount to 23p before multiplying. On a 1.5% a month contract with a 25 fee, the same delay costs 24.66 plus 25, which is **49.66**.

## Checked with the tools

The numbers above come from `lateFee()` in `src/lib/everyday/late-fee-calculator.ts`, the code the page runs: 50 days, 8.5% a year, 11.64 interest, a fixed sum of 70 and 1,081.64 owed. The chart uses `series()` from the same file for an invoice of 1,000 over a year at a base rate of 4%, so the statutory rate is 12%. After 91 days the UK rule adds 99.92 with the fixed sum, and interest alone is 29.92; at 1.5% a month it is 44.88. The lines are straight because the interest is simple.

<!-- fig:late -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="After 90 days: UK rule 99.92 with the fixed sum, interest only 29.92; 1.5% a month 44.88. After a year: 188.68, 118.68, 178.03." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Added to a 1,000 invoice by days late</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Added to a 1,000 invoice by days late</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">200</text><line x1="192.2" x2="192.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="192.2" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="327.8" x2="327.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="327.8" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="463.3" x2="463.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="463.3" y="279" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Days late</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Interest and fees added</text><path d="M58 187.5L98.7 177L139.3 166.5L180 156.1L220.7 145.6L261.3 135.2L302 124.7L342.7 114.3L383.3 103.8L424 93.4L464.7 82.9L505.3 72.5L546 62" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 261.7L98.7 251.2L139.3 240.7L180 230.3L220.7 219.8L261.3 209.4L302 198.9L342.7 188.5L383.3 178L424 167.6L464.7 157.1L505.3 146.7L546 136.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 261.5L98.7 245.8L139.3 230.1L180 214.4L220.7 198.7L261.3 183.1L302 167.4L342.7 151.7L383.3 136L424 120.3L464.7 104.7L505.3 89L546 73.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">UK 8% + 4% base, with the 70 fixed sum</text><line x1="357.6" x2="369.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="373.6" y="40" style="fill:var(--muted)">UK 8% + 4% base, interest only</text><line x1="599.6" x2="611.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="615.6" y="40" style="fill:var(--muted)">1.5% a month, no fixed fee</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From series() in the Late fee calculator, base rate 4% as an example (type the current rate on the page). The fixed sum is a one-off step at the start; after that every line grows by the same amount each day, because the interest is simple, not compounded.</figcaption></figure>
<!-- /fig:late -->

## Where it is used

- **Freelancers and small firms.** A clear figure helps when you chase a customer politely.
- **Landlords and suppliers.** Contract terms often set a monthly rate and a fixed fee.
- **Accounts teams.** Interest accrues on every overdue invoice, so a quick check helps with reminders.
- **Disputes.** A claim lists the interest to date and a daily rate going forward.

## Common mistakes

- **Using the wrong base rate.** Under the UK rule the rate is fixed from the reference date, not today's. Check the official source.
- **Charging a consumer.** The UK statutory rule is for business-to-business debts.
- **Stacking fixed sums.** The fixed sum is charged once per late payment.
- **Compounding when the contract is simple.** The statutory rule uses simple interest.
- **Ignoring local caps.** Late fees and rates may be capped by law where you work.

## Questions people ask

**When does interest start?** The day after the due date.

**Do I have to charge interest?** No. It is your choice, and many suppliers waive it to keep a customer, but you can claim it.

**Can I charge both interest and a flat fee?** Under the UK rule you can claim both the interest and the fixed sum, but check your contract and the official source.
