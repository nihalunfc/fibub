---
name: VAT calculator
num: 3745
shelf: money
code: T1545
section: small-business
title: "VAT calculator: add or remove VAT (UK 20%, 5%, 0% and EU rates)"
summary: "Add VAT to a net price or take it out of a price that includes VAT. Pick UK rates (20, 5, 0) or Germany, France, Ireland, Spain, Italy or the Netherlands, add several lines and see net, VAT and gross."
status: live
ads: true
order: 3745
icon: percent
works: offline
updated: 2026-12-08
related: [sales-tax-calculator, invoice-maker, gst-calculator-india, percentage-calculator]
sources:
  - "GOV.UK, VAT rates (gov.uk/vat-rates, checked 2026-12-08): UK standard rate 20%, reduced rate 5%, zero rate 0%. Check the official source."
  - "Your Europe, VAT rules and rates (europa.eu/youreurope/business/taxation/vat/vat-rules-rates, page dated 2026-07-13, checked 2026-12-08): standard rates Germany 19%, France 20%, Ireland 23%, Spain 21%, Italy 22%, Netherlands 21%. Reduced rates in these countries vary by item: use Other rate. Check the official source."
  - "Each line is rounded to 2 decimals, then lines are added up. Which rate applies to your goods or service is for you or your accountant to confirm."
flow:
  - { icon: percent, label: "Rate" }
  - { icon: pencil, label: "Amounts" }
  - { icon: calculator, label: "Net, VAT" }
  - { icon: check, label: "Total" }
---
## What it does

This calculator adds VAT to a price that does not include it, or removes VAT from a price that does. For every line it shows the net (without VAT), the VAT and the gross (with VAT), then totals all lines. It has the UK rates (20%, 5% and 0%) and the standard rates of Germany, France, Ireland, Spain, Italy and the Netherlands, each with an official source on the page. Any other rate can be typed.

For US, Canadian or Gulf sales taxes, use the [[sales-tax-calculator]]; for Indian GST, use the [[gst-calculator-india]]. To put the figures on a bill, [[invoice-maker]] can help. Nothing you type leaves your browser.

## How to use it

1. Choose "Add VAT" if your amounts are without VAT, or "Remove VAT" if they include it.
2. Pick the country. Each line then offers that country's rates.
3. Type an amount, optionally a description, and choose the rate. Press "Add a line" for more items.
4. Read the table and the total. Use "Copy result" or "Download CSV" to keep it.

## What each setting does

- **Add VAT**: VAT = net x rate / 100, gross = net + VAT.
- **Remove VAT**: net = gross / (1 + rate / 100), VAT = gross - net.
- **Other rate**: type your own rate from 0 to 100, for a reduced rate or another country.
- **Money symbol**: just a label.

## Worked example

A UK item costs 100 without VAT at 20%: VAT is 20.00 and the gross is 120.00. Going the other way, 120.00 including VAT at 20% gives net 120 / 1.2 = 100.00. A second line of 49.99 at 5% has VAT 2.4995, shown as 2.50, so two lines of 100 and 49.99 at 5% total net 149.99, VAT 7.50, gross 157.49.

## FAQs

**What are the UK rates?** GOV.UK lists a standard rate of 20% on most goods and services, a reduced rate of 5% on some (for example children's car seats and home energy) and a zero rate on others (for example most food and children's clothing).

**Which rate should I use?** That depends on what you sell. Check the official source or ask an accountant.

**Why do the cents sometimes differ from my invoice?** Some systems round per invoice instead of per line.
