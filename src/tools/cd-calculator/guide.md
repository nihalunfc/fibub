---
name: CD calculator
num: 4275
shelf: money
code: T1975
section: interest
title: "CD calculator: what will my certificate of deposit be worth?"
summary: "Find the maturity value of a US certificate of deposit from the APY or APR, compounding and term, see an early withdrawal penalty, and plan a CD ladder."
status: live
ads: false
order: 4275
icon: bank
works: offline
updated: 2026-12-08
related: [fd-calculator, compound-interest, deposit-compare, apr-calculator]
sources:
  - "FDIC, Deposit insurance (fdic.gov/resources/deposit-insurance, opened 2026-12-08): standard insurance amount $250,000 per depositor, per insured bank, per ownership category. That page did not mention CDs by name; the fdic.gov/deposit-insurance page could not be opened. Check the official source. Credit unions are insured by the NCUA, not opened."
  - "APY = (1 + APR/n)^n - 1; balance = deposit x (1 + APY)^(years). The early withdrawal penalty is months x APR / 12 x deposit, which is an example: real penalties are in your CD agreement. Rates are what you type; there are no live rates."
flow:
  - { icon: wallet, label: "Deposit" }
  - { icon: percent, label: "APY or APR" }
  - { icon: calendar, label: "Term" }
  - { icon: check, label: "Value" }
---

## What it does

This calculator shows what a US certificate of deposit (CD) will be worth. Type the deposit, the rate, whether that rate is an APY (the yearly yield after compounding) or an APR (the stated rate before compounding), how often it compounds and the term in months. It shows the maturity value, the interest, and both the APY and the APR, so you can compare CDs on equal terms.

It also shows what happens if you take the money out early, using a penalty you type in months of interest, and plans a CD ladder. Rates are only what you enter. It works well with [[fd-calculator]], [[compound-interest]] and [[deposit-compare]].

## How to use it

1. Type the deposit and the rate from the bank's page.
2. Choose APY or APR. If it is an APR, choose how often it compounds.
3. Type the term in months.
4. Open Early withdrawal, type the penalty (months of interest) from the CD's terms and the month you might withdraw.
5. Read maturity value, interest, penalty and what you would get back.
6. In the ladder panel, type a total and one APY per year of term.

## What each setting does

- **APY or APR**: APY already includes compounding, so it is the number to compare between banks. An APR must be compounded to get the yield.
- **Compounded**: daily, monthly, quarterly or yearly; only used with an APR.
- **Penalty months**: interest charged for leaving early, here worked out on the deposit at the APR.
- **Withdraw month**: shows interest earned so far, the penalty and what you receive.

## Worked example

$10,000 at 4.5% APY for 12 months matures at $10,450.00. Three months of interest as the penalty is $110.05 (the APR is 4.40%). Leaving at month 6, you have earned $222.52, so you receive $10,112.48; interest first covers the penalty in month 3. A $50,000 ladder with APYs 4.4, 4.3, 4.2, 4.1 and 4.0% earns $2,100 in year one, a blended 4.20%.

## FAQs

**Are CDs insured?** At FDIC-insured banks, deposits are insured up to $250,000 per depositor, per bank, per ownership category; credit unions use NCUA. Check the official source.

**Is the interest taxed?** Usually as income in the year it is credited, even if you leave it in. Check the official source.

**What if my penalty is different?** Many banks charge a fixed number of days of interest, or more on long terms. Type the months from your agreement; it can be a decimal such as 1.5.

**Does it use live rates?** No, type the rate you were quoted.
