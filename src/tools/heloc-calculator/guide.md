---
name: HELOC calculator
num: 4303
shelf: money
code: T2003
section: mortgages
title: "HELOC calculator: how much can I borrow against my home, and what will it cost?"
summary: "Estimate the limit of a home equity line from your home value, mortgage and lender limits, with the interest-only payment. Canada 65% and 80% rules."
seoDescription: "HELOC calculator: your likely borrowing limit from home value, mortgage and a loan-to-value cap, plus the interest-only payment. Canada and US. Free, private."
status: live
ads: false
order: 4303
icon: bank
works: offline
updated: 2026-12-08
related: [mortgage-calculator, refinance-calculator, home-loan-prepayment-calculator, rent-vs-buy]
sources:
  - "Canada: Financial Consumer Agency of Canada, Home equity line of credit page (canada.ca, opened 2026-12-08): 'you may borrow up to 65% of the value of your home' with a HELOC; it asks for more than 35% equity for a stand-alone HELOC and 20% for one combined with a mortgage. The page does not state the 80% combined figure outright; fibub uses 80% (equity of 20%) as the combined limit. Check the official source (FCAC, OSFI)."
  - "United States: Consumer Financial Protection Bureau, What is a home equity line of credit (consumerfinance.gov, opened 2026-12-08): describes the draw and repayment periods but gives no borrowing cap. The 80% and 85% combined loan-to-value figures are typical lender practice, not law; they are not confirmed from an official page. Lenders set their own limits."
  - "Interest-only payment = amount drawn x rate / 12. Rates are variable and your own input; fibub supplies none."
flow:
  - { icon: coin, label: "Home value" }
  - { icon: percent, label: "Limits" }
  - { icon: calculator, label: "Limit" }
  - { icon: check, label: "Payment" }
---

## What it does

A home equity line of credit (HELOC) lets you borrow against the part of your home you own, up to a limit your lender sets. This calculator estimates that limit from the home value, what you still owe on the mortgage, and two percentages: the most you may owe in total (mortgage plus HELOC) and, in Canada, the most the HELOC alone may be.

It then shows the monthly interest if you pay only interest, and the payment if you repay the balance over a number of years. The percentages are starting points you can change to match your lender. Nothing you type leaves your browser. For your mortgage payment, use the [[mortgage-calculator]]; to compare a HELOC with replacing the whole mortgage, try the [[refinance-calculator]]; and for paying a mortgage down faster, the [[home-loan-prepayment-calculator]].

## How to use it

1. Pick a starting rule: United States 80% or 85%, Canada (65% and 80%), or your own.
2. Type the home value and the mortgage balance.
3. Optionally type the amount you plan to draw. Leave it blank to see the numbers for the full limit.
4. Type the HELOC rate and how many years you would take to repay. Read the limit, the interest-only payment and the repayment payment.

## What each setting does

- **Most you can owe in total**: value x this percent, minus the mortgage, is the room left.
- **Most the HELOC alone can be**: a second cap. In Canada the HELOC itself is limited to 65% of the home's value, so the smaller of the two caps applies.
- **Interest-only payment**: what you pay each month during the draw period if you pay nothing off.
- **Repayment payment**: the level payment if you pay the drawn amount off over the years you type.

## Worked example

A home worth 600,000 with a 300,000 mortgage and an 80% combined limit: 480,000 - 300,000 = 180,000 available. Drawing all 180,000 at 8% costs 180,000 x 0.08 / 12 = 1,200 a month interest-only. Drawing 50,000 costs 333.33. In Canada, if the mortgage is 100,000 on an 800,000 home, the combined limit leaves 640,000 - 100,000 = 540,000, but the 65% cap allows only 520,000, so 520,000 is the answer.

## FAQs

**Is this what the bank will lend?** No. It is the room under the limits you typed. Lenders also check income, credit and the property.

**Are the US limits a law?** No. 80% to 85% is common lender practice and varies.

**Why is the rate not filled in for me?** HELOC rates move with a benchmark rate; type the one your lender quotes.

**What are the risks?** The loan is secured by your home, and a rising rate raises the payment.
