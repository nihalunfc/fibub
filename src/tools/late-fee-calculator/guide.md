---
name: Late fee calculator
num: 4321
shelf: money
code: T2021
section: small-business
title: "Late fee calculator: interest and fees on an overdue invoice"
summary: "Work out late payment interest on an overdue invoice by the day, month or year, add a flat fee, or use the UK 8% plus base rate and fixed sums."
seoTitle: "Late fee calculator: interest on overdue invoices"
status: live
ads: false
order: 4321
icon: calendar
works: offline
updated: 2026-12-08
related: [invoice-maker, credit-note-maker, compound-interest, business-days-calculator]
sources:
  - "UK statutory interest on late business-to-business payments: 8% a year plus the Bank of England base rate, simple interest, daily amount is the annual amount divided by 365: GOV.UK, https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt (checked 2026-12-08)"
  - "Fixed sums for late payment: 40 for debts under 1,000, 70 for 1,000 to 9,999.99, 100 for 10,000 or more, once per late payment: GOV.UK, https://www.gov.uk/late-commercial-payments-interest-debt-recovery/claim-debt-recovery-costs (checked 2026-12-08)"
  - "Which base rate applies (the rate on 30 June for debts that fall due from July to December, 31 December for January to June) comes from the Late Payment of Commercial Debts (Interest) Act 1998; the GOV.UK pages opened did not state it: not re-confirmed, check the official source. The base rate is a box you type: the current Bank of England rate is not looked up."
  - "Usury caps: many US states and other countries limit late fees and interest on consumer debts; this tool does not know them. Check the law where you work."
flow:
  - { icon: wallet, label: "Invoice" }
  - { icon: calendar, label: "Dates" }
  - { icon: percent, label: "Rate" }
  - { icon: coin, label: "Total" }
---

## What it does

When a customer pays late you may be owed more than the invoice. This calculator takes the invoice amount, the due date and the date you are working out to, and adds up the interest and any fixed fee. Pick how you charge: a percent a day, a percent a month, a percent a year, or the **UK statutory rule** for business-to-business debts.

The UK rule is 8% a year plus the Bank of England base rate, worked as simple interest by the day, plus a fixed sum of 40, 70 or 100 pounds depending on the size of the debt. Interest starts the day after the due date. The base rate is typed by you, so it stays right when the rate changes, and every rate can be edited. Check the official source before you charge.

Once you know the figure, add it with a new invoice from the [[invoice-maker]], or cancel part of a bill with the [[credit-note-maker]]. To count only working days, the [[business-days-calculator]] helps.

## How to use it

1. Type the invoice amount and its due date.
2. Choose the date to work out to (or press Use today's date).
3. Pick how interest is charged and type the rate. For the UK rule type the base rate.
4. Add any extra fixed fee your terms allow, then press Copy result.

## What each setting does

- **UK statutory**: premium 8% plus the base rate you type, as a yearly rate, plus the fixed sum if the box is ticked.
- **A percent per month**: yearly rate is the monthly rate times 12.
- **A percent per day**: yearly rate is the daily rate times 365.
- **Fixed fee**: added once on top, in your own currency.

## Worked example

An invoice for 1,000 pounds fell due on 1 November 2026 and is paid on 21 December, so 50 days late. With a base rate of 0.5%, the yearly rate is 8.5%. That is 85 a year, about 0.23 a day, and **11.64** of interest over 50 days (GOV.UK's own example shows 11.50 because it rounds the daily amount to 23p first). Add the 70 fixed sum for a debt between 1,000 and 9,999.99, and the total is **81.64**, so 1,081.64 is owed. At 1.5% a month with a 25 fee the same invoice gives 24.66 plus 25, which is 49.66.

## FAQs

**Does the UK rule apply to everyone?** No. It covers business-to-business contracts for goods and services, not payments by people for personal use, and a contract that sets a different rate overrides it (GOV.UK).

**Is there a cap on late fees?** Often. Many US states and other countries limit late fees and rates, especially for consumers. Check the official source where you work.

**Does interest compound?** Not here. Statutory late interest is simple interest.
