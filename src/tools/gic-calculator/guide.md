---
name: GIC calculator
num: 4274
shelf: money
code: T1974
section: interest
title: "GIC calculator: how much will my Canadian GIC earn?"
summary: "Work out the interest and maturity value of a Canadian GIC from your amount, rate and term, with yearly, monthly, daily, simple or paid-out interest, and plan a GIC ladder."
seoDescription: "Interest and maturity value of a Canadian GIC from amount, rate and term: yearly, monthly, daily, simple or paid-out interest, plus a GIC ladder."
status: live
ads: false
order: 4274
icon: bank
works: offline
updated: 2026-12-08
related: [fd-calculator, compound-interest, deposit-compare, apr-calculator]
sources:
  - "CDIC (cdic.ca home page opened 2026-12-08): coverage is free and automatic at member institutions; the page gave no dollar limit or product list. Check the official source for the current limit per category and for which GICs are covered. The calculator does not use any CDIC figure."
  - "Interest maths is standard arithmetic: A = P (1 + r/n)^(n t) for compounding, P (1 + r t) for simple interest. Rates are what you type; there are no live rates."
flow:
  - { icon: wallet, label: "Amount" }
  - { icon: percent, label: "Rate" }
  - { icon: calendar, label: "Term" }
  - { icon: check, label: "Maturity" }
---

## What it does

This calculator shows what a Canadian guaranteed investment certificate (GIC) pays. Type the amount, the rate your bank or credit union quotes, the term in years and how the interest works: compounded yearly, twice a year, monthly or daily, simple interest paid at maturity, or paid out to you every year. You see the maturity value, the interest, the effective yearly rate and a year by year table.

A second panel plans a GIC ladder: one sum split equally into 1, 2, 3 ... year GICs so one matures every year. Rates are only the ones you type, so you can copy them from any bank's page. It works well with [[fd-calculator]] for fixed deposits elsewhere and [[compound-interest]] for longer plans, and [[deposit-compare]] helps pick between offers.

## How to use it

1. Type the amount and the quoted yearly rate.
2. Type the term in years (0.5 is six months).
3. Choose how the interest works. Read it on the GIC's terms: many non-registered GICs compound yearly, some pay interest out each year or only at maturity.
4. Read the big maturity number, then the table.
5. In the ladder panel, type a total and one rate for each term, separated by commas.
6. Press Copy result to paste the numbers into a note.

## What each setting does

- **Compounded yearly, twice a year, monthly, daily**: interest earns interest at that frequency. More frequent compounding gives a slightly higher effective rate.
- **Simple interest paid at maturity**: interest is not added to the balance along the way; you get principal plus rate x years.
- **Interest paid out every year**: you receive the interest each year and the principal at the end, so there is no compounding.
- **Ladder rates**: one rate per rung, for 1, 2, 3 ... years.

## Worked example

$10,000 at 4.5% for 3 years, compounded yearly: $10,000 x 1.045^3 = $11,411.66, so interest is $1,411.66. Compounded monthly it is $11,442.48; simple interest at maturity gives $11,350.00; paid out yearly you receive $450 a year. A $50,000 ladder with rates 3.9, 4.0, 4.1, 4.2 and 4.3% for 1 to 5 years earns $2,050 in the first year, a blended 4.10%.

## FAQs

**Is my GIC covered by deposit insurance?** Possibly. CDIC insures eligible deposits at member banks up to a limit per category, and credit unions have provincial plans. The rules change, so check the official source (cdic.ca) and ask your institution.

**Is GIC interest taxable?** Outside a TFSA or RRSP it is normally taxable income, even if it compounds and you do not receive it until maturity. Check the official source or a tax adviser.

**Why does my bank's figure differ by a few cents?** Banks may round each period or count days differently. Use this as a close estimate.

**Does it use today's rates?** No. Rates are not fetched; type the quote you have.
