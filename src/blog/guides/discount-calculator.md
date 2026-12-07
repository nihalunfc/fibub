---
title: "Why two discounts don't add up: stacked sales, coupons and BOGO explained"
seoTitle: "Why stacked discounts don't add up, explained"
summary: "Why 30% off plus 15% off is not 45% off, why the order of a coupon matters, what buy 3 get 1 half price is really worth, and where tax comes in."
tools: [discount-calculator, percentage-calculator, sales-tax-calculator, unit-price]
updated: 2026-12-05
sources:
  - "Percentage and tax arithmetic by fibub. Sales tax and VAT rates differ by country, region and item: type your own rate and check the official source of your tax authority."
---

Sale signs are written to sound bigger than they are. "Extra 15% off sale prices" and "buy 3, get 1 half price" both hide a sum that most shoppers never do at the till. This guide explains how stacked discounts really work, why the order of a fixed-amount coupon changes the final price, how to turn a multi-buy offer into a plain percentage, and where sales tax fits in. The discount calculator does each of these sums for you. Before you buy, compare pack sizes fairly with [[unit-price]]; to see how the tax part is built, use [[sales-tax-calculator]]; and for any other "what percent is this" question, [[percentage-calculator]].

## What it is

A **percentage discount** takes a share of the current price: new price = price × (1 − d ÷ 100), where d is the discount in percent.

When discounts are **stacked**, each one is taken from what is left after the one before. Two discounts d₁ and d₂ give:

final = price × (1 − d₁ ÷ 100) × (1 − d₂ ÷ 100)

So the combined discount is 1 − (1 − d₁/100)(1 − d₂/100), always a little less than d₁ + d₂. 20% then 10% is 28%, not 30%. For percentages alone, the order makes no difference, because multiplication can be done in any order.

A **fixed-amount** discount (5 off) behaves differently: it removes the same money whatever the price. Mixed with percentages, its place in the line matters. Taken last, it removes the full 5; taken first, the later percentages shrink the 5 too, so you save less.

A **buy X get Y** offer gives Y extra items at some discount (100% means free). The real discount is the money saved divided by the full price of all X + Y items.

**Sales tax** is usually charged on the price after the discounts, so it is added last.

## How to use it

1. Choose "% or amount off" for a sale or coupon, or "Buy X get Y" for a multi-buy offer.
2. Type the original price (or the price of one item for a multi-buy). Add a currency symbol if you like.
3. For discounts, fill Discount 1 and pick % or amount; add Discount 2 and 3 in the order the shop applies them.
4. For a multi-buy, type how many you buy, how many you get, and how much off the extra items are.
5. Type a tax rate if tax is added at the till. Read the price you pay, each step, the saving and the overall percentage off, then copy the result.

## A worked example

A pair of trainers costs 80. The shop has 30% off, the app gives an extra 15% off sale prices, and a voucher takes 5 off.

- 30% off 80: 80 − 24 = **56**.
- 15% off 56: 56 − 8.40 = **47.60**.
- 5 off: **42.60**.

You save 37.40, which is **46.75%** off the 80. Adding the percentages (30 + 15 = 45%) and then the 5 would have suggested 39, which is wrong.

If the till takes the 5 off first: 75, then 52.50, then **44.63**. The same three discounts cost you 2.03 more, just from the order.

With 8% sales tax after the discounts, the 42.60 becomes 42.60 + 3.41 = **46.01**.

Now a multi-buy: socks at 12 a pair, buy 3 get 1 half price. Without the offer, 4 pairs cost 48. With it you pay 3 × 12 + 6 = **42**, so each pair costs 10.50 and the deal is **12.5%** off. "Half price" on one item out of four is a much smaller saving than it sounds.

## Checked with the tools

These numbers were run through the discount calculator's own code (`src/lib/money3/discount.ts`) with Node. The stack of 30%, 15% and 5 off 80 gave steps 56, 47.60 and 42.60, a saving of 37.40 and an effective 46.75%; with the 5 first it gave 75, 52.50 and 44.625 (shown as 44.63). Tax at 8% on 42.60 gave 3.408 and a total of 46.008 (46.01). Buy 3 get 1 at 50% off on 12 gave 4 items, 42 to pay, 10.50 each and 12.5% off.

## Where it is used

- **Shopping.** Checking whether "extra 20% off" on clearance beats a rival's flat price.
- **Retail and e-commerce.** Shop staff set stacked promotions and need to know the real price floor so they do not sell below cost.
- **Procurement.** Buyers compare a trade discount plus an early-payment discount from one supplier with a single discount from another.
- **Restaurants and services.** Happy-hour and loyalty discounts stack the same way.
- **School maths.** Successive percentage change is a common exam topic, and stacked discounts are its friendliest example.

## Common mistakes

- **Adding percentages.** Two discounts never add up; multiply the "what is left" parts instead.
- **Ignoring the order of a fixed coupon.** If you can choose, use the fixed amount last.
- **Reading "get 1 free" as 50% off.** Buy 1 get 1 free is 50% off, but buy 2 get 1 free is only 33.3%, and buy 3 get 1 half price is 12.5%.
- **Adding tax before the discount.** Most shops tax the reduced price. Some manufacturer coupons are taxed on the full price, so check the receipt.
- **Buying the extra item you did not need.** A multi-buy only saves money if you would have bought all the items anyway.

## Questions people ask

**Is 50% off and then another 50% off free?** No. Half of a half is a quarter, so you pay 25% of the price: 75% off in total.

**Is a percentage coupon better than a fixed one?** It depends on the price. 10% beats 5 off on anything over 50, and loses below it.

**Can I work backwards from a sale price?** Yes: divide the sale price by (1 − d ÷ 100). A 56 price after 30% off came from 80.
