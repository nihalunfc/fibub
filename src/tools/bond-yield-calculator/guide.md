---
name: Bond yield
num: 3502
shelf: money
code: T1402
section: investing
status: live
ads: false
order: 3502
icon: sliders
works: offline
updated: 2026-12-07
related: [npv-irr-calculator, return-calculator, dividend-calculator]
title: "Bond Yield Calculator: Price, Yield to Maturity and Current Yield"
summary: "Find a bond's price from its yield, or its yield to maturity from its price, with current yield, duration and zero-coupon bonds."
sources:
  - "Bond price and yield to maturity: standard discounted-cash-flow formulas, as in CFA Institute and Fabozzi fixed-income texts and the spreadsheet PRICE and YIELD logic on a coupon date. Checked 2026-12-07."
flow:
  - { icon: sliders, label: "Bond terms" }
  - { icon: percent, label: "Yield, price" }
  - { icon: chart, label: "Read result" }
---

## What it does

A bond pays a fixed coupon each period and returns its face value at the end. Its price today is what those payments are worth when discounted at the yield investors want. This tool goes both ways: give it the yield and it finds the price, or give it the price and it finds the yield to maturity (the yearly return if you hold to the end).

It also shows the current yield (yearly coupon divided by price), whether the bond trades at a premium, discount or par, and its duration, which tells you how much the price moves when yields change. A zero-coupon switch handles bonds that pay nothing until the end. Pair it with [[npv-irr-calculator]], [[return-calculator]] and [[dividend-calculator]].

## How to use it

1. Pick whether to find the price or the yield.
2. Enter face value, coupon rate, years to maturity and coupons per year.
3. Enter the yield (or the price). The other box is worked out.
4. Tick zero-coupon if the bond pays no coupons.

## What each setting does

- **Face value**: what the bond repays at the end.
- **Coupon rate**: the yearly coupon as a percent of face value.
- **Coupons per year**: 2 is common for US bonds, 1 for many others.
- **Yield to maturity**: the yearly return if held to the end.
- **Price**: what you pay now, without accrued interest.

## Worked example

A bond with face value 1,000, a 5% coupon paid twice a year and 10 years left. At a 6% yield it costs 925.61, a discount to face value. The current yield is 50 / 925.61 = 5.40%. A 5-year zero-coupon bond at a 4% yield costs 821.93.

## FAQs

**Why does the price fall when yields rise?** Future payments are discounted at a higher rate, so they are worth less today.

**Is accrued interest included?** No. The price assumes you buy on a coupon date.

**What is the difference between current yield and yield to maturity?** Current yield only looks at the coupon. Yield to maturity also counts the gain or loss as the price moves to face value.
