---
name: Reorder point
num: 3506
shelf: money
code: T1406
section: small-business
title: "Reorder Point: economic order quantity, safety stock and reorder point calculator"
summary: "Work out how much to order (EOQ), when to reorder, how much safety stock to hold and what ordering and holding cost you a year, from your own sales, costs and lead time."
status: live
ads: false
order: 3506
icon: sliders
works: offline
updated: 2026-12-07
related: [break-even, margin-calculator, cash-runway]
sources:
  - "Economic order quantity EOQ = square root of (2 x yearly demand x cost per order / holding cost per unit per year), Harris 1913, a standard operations-management formula. Safety stock = z x standard deviation of daily demand x square root of lead time, with z from the normal distribution. Worked by fibub, checked 2026-12-07."
flow:
  - { icon: sliders, label: "Your numbers" }
  - { icon: calculator, label: "Work out" }
  - { icon: check, label: "Reorder at" }
---

## What it does

Ordering stock is a balance. Order small and often and you pay for every order, order big and rarely and you pay to store, insure and tie up cash in things that sit on a shelf. The economic order quantity (EOQ) is the order size where those two yearly costs are equal, which is where their total is lowest.

This tool also tells you when to order. The reorder point is the demand you expect during the supplier's lead time plus safety stock, a cushion for busy days and late deliveries. When your stock, counting what is already on order, drops to that number, place the next order. After this, check what the stock earns with [[margin-calculator]], the sales you need with [[break-even]], and whether the cash is there with [[cash-runway]].

## How to use it

1. Type the units you sell in a year, what one order costs you to place (admin, delivery fee, handling) and the cost of one unit.
2. Type the holding cost, either as a percent of the unit cost per year or as money per unit per year.
3. Type the lead time in days and how many days a year you sell.
4. Pick a safety stock method: service level (needs the spread of your daily demand) or the simple max minus average method.
5. Read the order size, reorder point, orders per year and yearly cost. Copy the result if you need it.

## What each setting does

- **Holding cost**: what keeping one unit for a year costs you: space, insurance, spoilage, and the interest on money tied up. 15% to 30% of the unit cost is common.
- **Service level**: the chance you do not run out during a lead time. 95% means about one cycle in twenty may run short. Higher levels need much more safety stock.
- **Spread of daily demand**: the standard deviation of units sold per day. A steady seller has a small spread. Work it out from your own daily sales in a spreadsheet.
- **Max minus average method**: safety stock is your busiest day times your longest lead time, minus average day times average lead time. Easy to explain, and often more stock than needed.

## Worked example

A shop sells 12,000 units a year. An order costs 50 to place and a unit costs 12, with holding at 20% of the unit cost, so 2.40 per unit per year.

EOQ = square root of (2 x 12,000 x 50 / 2.40) = 707.1 units. That is 16.97 orders a year, about every 21.5 days. Ordering costs 848.53 a year and holding costs 848.53 a year, 1,697.06 in all.

Daily demand is 12,000 / 365 = 32.9 units and the lead time is 7 days, so lead time demand is 230.1 units. With a 95% service level (z = 1.645) and a daily spread of 5 units, safety stock = 1.645 x 5 x square root of 7 = 21.8 units. The reorder point is about 252 units.

## FAQs

**Does EOQ work if my price changes with order size?** Not directly. EOQ assumes one price. If your supplier gives a discount for bigger orders, work out the total cost at each price break and compare.

**Why is the holding cost so important?** It sits under the square root, so a holding cost four times as large halves the best order size. Be honest about it.

**What if my demand is seasonal?** Use the demand for the season you are planning for, and redo it when the season changes.

**Does this look anything up or send my numbers?** No. All of it happens on this page.

**Is the reorder point the same as the order quantity?** No. The reorder point says when to order (a stock level), the EOQ says how much.
