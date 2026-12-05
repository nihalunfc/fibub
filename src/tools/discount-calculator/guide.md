---
name: Discount calculator
num: 3128
shelf: money
code: T1109
section: shopping
title: "Discount calculator: sale price, % off, stacked discounts and buy X get Y"
summary: "Take a percentage or amount off a price, stack several discounts, work out buy-one-get-one and buy X get Y offers, add tax after the discount, and see the final price and what you save."
status: live
ads: false
order: 3128
icon: sliders
works: offline
updated: 2026-12-05
related: [percentage-calculator, sales-tax-calculator, unit-price]
sources:
  - "Percentage and tax arithmetic by fibub. Sales tax and VAT rates differ by country, region and item: type your own rate and check the official source of your tax authority."
flow:
  - { icon: percent, label: "Price" }
  - { icon: sliders, label: "Discounts" }
  - { icon: calculator, label: "Tax" }
  - { icon: check, label: "You pay" }
---

## What it does

This calculator answers the question every shopper asks: what will I actually pay? Enter the original price and a discount, as a percentage or a fixed amount, and it shows the sale price and the money you save. It can stack up to three discounts (for example a 20% sale plus a 10% coupon plus 5 off), and a second mode works out "buy X get Y" offers such as buy 2 get 1 free or buy 1 get 1 half price.

If tax is added at the till, type the rate and the tool adds it after the discount, which is how shops normally do it. Check a percentage on its own with [[percentage-calculator]], see how tax is built up with [[sales-tax-calculator]], or compare pack sizes with [[unit-price]].

## How to use it

1. Type the original price. For a multi-buy offer, switch to "Buy X get Y" and type the price of one item.
2. In "% or amount off", fill Discount 1 and choose % or amount. Add Discount 2 and 3 if you have them.
3. Add a tax rate if tax is charged on top. Read the price you pay, the saving and the effective discount.

## What each setting does

- **% or amount**: a percentage takes that share of the running price; an amount takes a fixed sum.
- **Stacked discounts**: each one applies to what is left, so 20% then 10% is 28% off, not 30%.
- **Buy X get Y**: buy X items at full price and get Y more at the "% off" you choose (100% means free).
- **Tax rate**: added after all the discounts.

## Worked example

A jacket costs 100. A 20% sale takes it to 80, then a 10% coupon makes 72. You saved 28, which is 28% off. With 10% tax added after the discount you pay 79.20. Separately, buy 2 get 1 free on items of 50 each costs 100 for 3 items, so each is 33.33 and the offer is worth 33.33% off.

## FAQs

**Why isn't 20% plus 10% equal to 30%?** The second discount is taken from the already reduced price, so it removes less than 10% of the original.

**Is tax worked before or after the discount?** Most places charge tax on the discounted price. Some coupons are different (a manufacturer's coupon can leave tax on the full price). Check the shop's terms.

**What if the discount is more than the price?** The price stops at zero and the tool says so.

**Does anything get uploaded?** No. Everything is worked out in your browser.
