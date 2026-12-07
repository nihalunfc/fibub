---
name: Marketplace profit
num: 3509
shelf: money
code: T1409
section: small-business
title: "Marketplace Profit: profit per sale after commission, fees, shipping and returns"
summary: "See what you really keep from each marketplace sale after commission, fixed fee, payment fee, tax on fees, shipping, ads and returns, plus the break-even price and the price for your target margin."
status: live
ads: false
order: 3509
icon: coin
works: offline
updated: 2026-12-07
related: [margin-calculator, commission-calculator, pricing-recommender]
sources:
  - "Fee rates are typed by you from your marketplace's own fee page; fibub holds none. The two presets are made-up examples. Profit = price - cost - fees - tax on fees - shipping - ads, averaged with returns. Worked by fibub, checked 2026-12-07. Check the official source for your fees and tax."
flow:
  - { icon: pencil, label: "Type fees" }
  - { icon: calculator, label: "Profit" }
  - { icon: target, label: "Best price" }
  - { icon: copy, label: "Copy" }
---

## What it does

Selling on a marketplace means the listed price is not what you keep. A commission comes off, there may be a fixed fee per order and a payment fee, tax can be charged on those fees, and you still pay for the product, shipping and ads. Returns make it worse.

You type the fees from your seller dashboard, and the tool shows profit per sale, the margin, the price where you break even and the price that gives a margin you choose. No platform rates are built in because they change often. Compare with plain markup using [[margin-calculator]], check what a sales agent earns with [[commission-calculator]], and pick prices with [[pricing-recommender]].

## How to use it

1. Optionally start from an example, then replace the numbers with your marketplace's fees.
2. Type the selling price, product cost, shipping and ad cost per order.
3. Type the share of orders returned and the money you lose on each return.
4. Set a target margin and read the break-even price and target price.

## What each setting does

- **Commission and payment fee**: percent of the price.
- **Fixed fee**: a flat amount per order.
- **Tax on the fees**: percent added on top of the fees themselves, for example 18% GST on commission in some countries. It is not tax on your sale.
- **Money lost on each return**: return shipping, fees you do not get back and stock you cannot resell. A returned order earns nothing, so profit is averaged over all orders.

## Worked example

Price 1,000, cost 400, commission 10%, fixed fee 20, payment fee 2%, 18% tax on fees, shipping 60, ads 30, no returns.

Fees are 100 + 20 + 20 = 140, tax on fees 25.20, so you keep 1,000 - 400 - 165.20 - 60 - 30 = 344.80 (34.5%). Break-even price is 598.32. For a 20% margin the price is 780.07.

## FAQs

**Why no real platform rates?** Rates and rules change often and differ by category and country. Use the numbers on your own fee page.

**Is the selling price with or without sales tax?** Without. Sales tax you collect goes to the tax office.

**What does the target price mean?** The price at which expected profit per order equals your margin target, with fees and returns included.

**Why is there no break-even price?** Fees and returns take more than the whole price, so no price covers them.

**Does it send my numbers anywhere?** No.
