---
name: GST calculator
num: 3127
shelf: money
code: T1108
section: small-business
title: "GST calculator India: add or remove GST, with CGST, SGST and IGST"
summary: "Add GST to a price or take it out of a GST-inclusive price, with the rates in force since 22 September 2025. Several line items, CGST and SGST or IGST split, copy, CSV and print."
seoTitle: "GST calculator India: add or remove GST"
status: live
ads: true
order: 3127
icon: percent
works: offline
updated: 2026-12-05
related: [sales-tax-calculator, invoice-maker, india-income-tax, salary-breakdown]
sources:
  - "GST Council, 56th meeting (3 September 2025) and CBIC rate notifications dated 17 September 2025 (Central Tax (Rate) Nos. 9/2025 to 17/2025 and the matching Integrated Tax (Rate) notifications), in force from 22 September 2025: cbic-gst.gov.in, checked 2026-12-05. Most goods and services moved to 5% or 18%, with 40% for a few sin and luxury goods. Check the official source for the rate on your HSN or SAC code."
  - "Intra-state supplies carry CGST and SGST in equal halves; inter-state supplies carry IGST at the full rate (CGST Act 2017, IGST Act 2017). Rounding to the paisa on each line is fibub's choice; invoices may round differently."
flow:
  - { icon: calculator, label: "Amount" }
  - { icon: percent, label: "Pick rate" }
  - { icon: check, label: "See split" }
  - { icon: copy, label: "Copy" }
---

## What it does

This GST calculator for India adds GST to a price, or takes GST out of a price that already includes it. You pick the rate, type the amount, and it shows the price without GST, the GST, the total, and how the GST splits into CGST and SGST (a sale inside one state) or IGST (a sale to another state). You can add several lines with different rates, which is how a real invoice works, and see the GST added up for each rate.

Since 22 September 2025 most goods and services sit at 5% or 18%, with 40% for a few sin and luxury goods and nil for exempt items. The old 12% and 28% rates stay in the list so you can check an older bill. Which rate applies to your item depends on its HSN or SAC code, so check the official source or ask your accountant. To make a proper bill from the result, use [[invoice-maker]]; for a sales tax outside India, try [[sales-tax-calculator]].

## How to use it

1. Choose "Add GST to a price" if your price is before GST, or "Take GST out of a price" if it already includes GST.
2. Choose inside one state (CGST plus SGST) or to another state (IGST).
3. Type the amount, pick the rate, and add more lines if the bill has items at different rates.
4. Read the totals, then use Copy result, Download CSV or Print.

## What each setting does

- **Add or take out**: adding multiplies by the rate; taking out divides the price by 1 plus the rate.
- **Inside one state or to another**: only changes the split. The total GST is the same.
- **Rate**: 0%, 0.25%, 3%, 5%, 18%, 40%, and the old 12% and 28%.
- **Line items**: each line has its own rate, and the table groups the GST by rate, like a GST invoice summary.

## Worked example

You sell goods for ₹1,000 at 18% inside your state. GST is ₹180, so the total is ₹1,180, split into CGST ₹90 and SGST ₹90. Going the other way, a price of ₹1,180 that includes 18% GST is ₹1,000 plus ₹180. A price of ₹999.99 at 5% has GST of ₹49.9995, shown as ₹50.00.

## FAQs

**Is GST 12% and 28% gone?** For most items, yes, from 22 September 2025: they moved to 5% or 18%. The old rates remain here only for checking older bills.

**What is the difference between CGST, SGST and IGST?** Inside a state the tax is split half to the Centre (CGST) and half to the state (SGST). Between states one IGST is charged at the full rate.

**Can I claim input tax credit with this?** This tool only does the arithmetic. Credit rules depend on your registration; ask your accountant.
