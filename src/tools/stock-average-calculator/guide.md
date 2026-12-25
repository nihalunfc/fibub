---
name: Stock average
num: 3504
shelf: money
code: T1404
section: investing
status: live
ads: false
order: 3504
icon: sliders
works: offline
updated: 2026-12-07
related: [return-calculator, rebalance-portfolio, dividend-calculator]
title: "Stock Average Calculator: Average Buy Price After Several Buys"
summary: "Add several buys with optional fees to see your average price, how many more shares bring it to a target, and your profit at today's price."
sources:
  - "Weighted average cost: total money spent divided by total shares. Tax rules differ by country, so check the official source. Checked 2026-12-07."
flow:
  - { icon: table, label: "Add buys" }
  - { icon: calculator, label: "Average" }
  - { icon: target, label: "Target" }
---

## What it does

If you buy the same share several times at different prices, your real cost per share is the average. This tool adds up your buys (shares, price each and an optional fee), and shows the average price, total shares and total cost. Fees are included, because they raise what you really paid.

Two extras help you plan. Enter a price you could buy at and a target average, and it tells you how many more shares you need. Enter today's price and it shows your profit or loss and the price you need to break even. See also [[return-calculator]], [[rebalance-portfolio]] and [[dividend-calculator]].

## How to use it

1. Fill in a row for each buy: shares, price each and fee. Use "Add a buy" for more rows.
2. Read the average price.
3. Under "Buy more", enter the price you would buy at and your target average.
4. Under "Profit at a price", enter the current price.

## What each setting does

- **Fee**: the broker fee for that buy in money, added to the cost.
- **Price to buy at**: must be below the target to lower your average.
- **Fee to sell**: taken off the value when working out profit.

## Worked example

You buy 100 shares at 50 and 50 shares at 40. That is 150 shares for 7,000, an average of 46.67. To bring the average to 45 by buying at 40 you need (7,000 - 45 x 150) / (45 - 40) = 50 more shares, costing 2,000. At a price of 55 your 150 shares are worth 8,250, a profit of 1,250 or 17.86%.

## FAQs

**Does averaging down make money?** It lowers your average cost, but the share can still fall. It adds more money to the same bet.

**Why can I not reach my target?** To lower an average you must buy below the target price. Buying above it cannot get you there.

**Are taxes included?** No. Gains tax rules differ by country; check the official source.
