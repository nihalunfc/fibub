---
name: UAE tax
num: 3212
shelf: money
code: T1193
section: small-business
title: "UAE VAT and corporate tax calculator: add or remove 5% VAT, 9% tax above AED 375,000"
summary: "Add or remove 5% UAE VAT from a price, and work out corporate tax at 9% above AED 375,000, with a note on Small Business Relief."
seoTitle: "UAE VAT and corporate tax calculator"
status: live
ads: false
order: 3212
icon: calculator
works: offline
updated: 2026-12-05
related: [sales-tax-calculator, invoice-maker, gratuity-calculator]
sources:
  - "VAT at 5%: Federal Tax Authority, https://tax.gov.ae/en/taxes/vat.aspx (checked 2026-12-05; the page shows the 5% VAT calculator but fibub could not read registration thresholds or zero-rating from it). Check the official source."
  - "Corporate tax 9% on taxable income above AED 375,000 (0% up to that): Federal Tax Authority, https://tax.gov.ae/en/taxes/corporate.tax.aspx. fibub could not open this page from its checking tool on 2026-12-05, so the rate and threshold are confirmed only from widely published summaries of the Corporate Tax Law; check the official source."
  - "Small Business Relief for annual revenue of AED 3 million or less, for tax periods ending on or before 31 December 2029 (Ministerial Decision No. 131): Ministry of Finance, https://mof.gov.ae/en/news/ministry-of-finance-announces-extension-of-small-business-relief-for-corporate-tax-purposes-until-31-december-2029/ (checked 2026-12-05)."
flow:
  - { icon: coin, label: "Amount" }
  - { icon: percent, label: "VAT" }
  - { icon: calculator, label: "Tax" }
  - { icon: check, label: "Total" }
---

## What it does

Two small calculators in one page for businesses and shoppers in the UAE. The VAT box adds 5% to a price, or takes it out of a price that already includes VAT. The corporate tax box works out 9% tax on the part of your taxable profit above AED 375,000, and tells you when Small Business Relief means no tax is due.

It is for quick checks, invoices and planning, not a filing. Nothing you type leaves your browser. To put the VAT on an invoice use [[invoice-maker]]; for other countries' sales tax see [[sales-tax-calculator]]; and for staff end-of-service pay see [[gratuity-calculator]].

## How to use it

1. VAT: choose Add or Take out, then type the price. Read the net price, the VAT and the total.
2. Corporate tax: type the taxable profit for the year. Profit up to AED 375,000 is taxed at 0%.
3. If your revenue is AED 3 million or less, type it and tick Small Business Relief to see tax of zero. Relief is an election you make, and it has conditions.

## What each setting does

- **Add VAT**: multiplies by 1.05. **Take out VAT**: divides by 1.05, so VAT is a little less than 5% of the total (4.76%).
- **Taxable profit**: your profit after the adjustments the law requires, not just accounting profit.
- **Revenue**: used only to check the AED 3 million limit for Small Business Relief.

## Worked example

A shop sells at AED 1,000 before VAT: VAT is AED 50 and the customer pays AED 1,050. A bill of AED 1,050 contains AED 50 VAT, since 1,050 divided by 1.05 is 1,000. A company with taxable profit of AED 1,000,000 pays 9% of 625,000, which is AED 56,250. With revenue of AED 2.5 million and Small Business Relief, it pays nothing.

## FAQs

**Do I need to register for VAT?** Registration is compulsory above a revenue limit set by the Federal Tax Authority; check the official source for the current limit.

**Is there a 15% rate?** Large multinational groups can owe a top-up tax; this tool does not cover it.

**Are free zone companies different?** Some income of Qualifying Free Zone Persons is taxed at 0%. This tool does not model it.
