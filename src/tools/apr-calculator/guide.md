---
name: APR calculator
num: 3500
shelf: money
code: T1400
section: loans
status: live
ads: false
order: 3500
icon: sliders
works: offline
updated: 2026-12-07
related: [loan-comparison, emi-calculator, credit-card-payoff]
title: "APR Calculator: Find the Real Yearly Cost of a Loan With Fees"
summary: "Enter the amount, rate, term and any fees to see the true yearly cost (APR), the monthly payment and what the loan really costs in total."
sources:
  - "APR as the rate that equates the discounted payments to the amount received: US Regulation Z (12 CFR 1026, Appendix J) and the UK and Canadian lending rules use the same idea. Check the official source for your country; checked 2026-12-07."
  - "Loan payment formula: standard annuity formula, matches the PMT function of spreadsheets. Checked 2026-12-07."
flow:
  - { icon: sliders, label: "Enter loan" }
  - { icon: coin, label: "Add fees" }
  - { icon: percent, label: "See APR" }
---

## What it does

A loan that says "6%" can cost far more once fees are added. The APR (annual percentage rate) is the yearly rate that includes those fees, so you can compare offers fairly. This tool works it out for you: put in the amount, the plain interest rate, the number of months and the fees, and it shows the APR, the monthly payment, the total you pay back and the total cost.

It handles two kinds of fee. A fee taken from the loan means you receive less cash than you borrowed. A fee added to the loan means you borrow more and pay interest on it. The APR is found by searching for the rate at which all your payments, discounted back to today, equal the cash you actually receive. Compare offers with [[loan-comparison]], or see plain payments with the [[emi-calculator]] and [[credit-card-payoff]].

## How to use it

1. Type the loan amount, the yearly interest rate and the term in months.
2. Add any fee that is taken from the loan (for example an arrangement fee deducted when the money is paid out).
3. Add any fee that is added to the loan (it is financed and charged interest).
4. Read the APR and total cost. Copy the result if you want to keep it.

## What each setting does

- **Loan amount**: the sum you ask for.
- **Yearly interest rate**: the plain rate the lender quotes, before fees.
- **Term in months**: how many equal monthly payments you make.
- **Fee taken from the loan**: reduces the cash you receive; payments stay the same.
- **Fee added to the loan**: raises the loan, so payments and interest go up.

## Worked example

A loan of 10,000 at 6% for 36 months with a 300 fee taken from the loan. The payment is 304.22 a month and you pay back 10,951.90 in total. You only receive 9,700, so the cost is 1,251.90 and the APR is about 8.06%, not 6%. With no fees the APR equals the 6% rate.

## FAQs

**Why is the APR higher than the rate?** Fees raise what you pay for the cash you receive. The APR spreads that extra cost over the life of the loan.

**Is APR the same as the interest rate?** No. The rate is the interest only. The APR also includes fees, so it is the better number for comparing loans.

**Which APR does this show?** The monthly rate that discounts the payments to the cash received, multiplied by 12 (the usual lender method). The yearly compounded version is shown too. Rules differ by country, so check the official source.

**Does it cover credit cards or variable rates?** No. It assumes a fixed rate and equal monthly payments.
