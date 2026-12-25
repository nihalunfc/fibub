---
name: Home appreciation
num: 4305
shelf: money
code: T2005
section: mortgages
title: "Home appreciation calculator: what will my home be worth, or how fast did it grow?"
summary: "Find a home's future value at a yearly growth rate, or the yearly growth rate between two prices, with the value in today's money after inflation."
seoDescription: "Home appreciation calculator: future value at a growth rate, or yearly growth (CAGR) between two sale prices, with inflation-adjusted value. Free, private."
status: live
ads: false
order: 4305
icon: chart
works: offline
updated: 2026-12-08
related: [mortgage-calculator, inflation-calculator, rent-vs-buy, price-per-square-foot]
sources:
  - "Standard compound-growth arithmetic: future value = value x (1 + rate)^years; yearly growth = (later / earlier)^(1 / years) - 1; real rate = (1 + nominal) / (1 + inflation) - 1. No outside rates: growth and inflation are your own inputs."
flow:
  - { icon: coin, label: "Price" }
  - { icon: percent, label: "Growth" }
  - { icon: chart, label: "Value" }
  - { icon: check, label: "Real value" }
---

## What it does

This calculator does two jobs. Give it today's value, a yearly growth rate and a number of years, and it shows what the home could be worth. Or give it what a home sold for and what it sold for later, and it works out the average yearly growth (the compound annual growth rate, CAGR).

Either way it also shows the result in today's money using an inflation rate you choose, so you can see whether the home grew faster than prices in general. Nothing you type leaves your browser. For what a purchase costs each month, use the [[mortgage-calculator]]; for the effect of inflation alone, the [[inflation-calculator]]; and to compare with renting, [[rent-vs-buy]].

## How to use it

1. Choose **Future value** or **Yearly growth**.
2. Type the value, then the growth rate and years (or the later price and years).
3. Set an inflation rate to see the real value.
4. Read the result, the growth after inflation and how long it takes to double. Open **Year by year** for the table.

## What each setting does

- **Growth a year**: your guess for average yearly growth. Real markets go up and down.
- **Inflation a year**: used to express the future value in today's money, and to work out growth after inflation.
- **Years**: can be a part year such as 7.5 for the yearly-growth mode.

## Worked example

A 400,000 home growing 4% a year for 10 years: 400,000 x 1.04^10 = 592,098. With 2.5% inflation that is worth 462,546 in today's money, and the real growth rate is 1.04 / 1.025 - 1 = 1.46% a year. At 4% a home doubles in about 17.7 years. Going the other way: a home that sold for 400,000 and later for 520,000 ten years on grew (520,000 / 400,000)^(1/10) - 1 = 2.66% a year, and only 0.15% a year after 2.5% inflation.

## FAQs

**Is past growth a good forecast?** Not reliably. Use a modest rate and try a few.

**Does this include what I spend on the home?** No. Taxes, repairs, interest and selling costs are not counted.

**What if the price fell?** The yearly growth shows as negative.
