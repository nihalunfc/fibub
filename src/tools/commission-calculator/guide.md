---
name: Commission
num: 3188
shelf: money
code: T1169
section: pay
title: "Commission calculator: tiered, flat and base plus commission"
summary: "Work out sales commission under a flat rate, tiers where each slice has its own rate, or tiers where the whole amount gets the rate reached. Add base pay or a draw, and find the sales you need for a target pay."
status: live
ads: false
order: 3188
icon: percent
works: offline
updated: 2026-12-05
related: [hourly-salary, revenue-dashboard, discount-calculator, budget-calculator]
sources:
  - "Fibub's own arithmetic from the rates and tier edges you type: marginal tiers pay each slice of sales at its tier's rate; whole-amount tiers pay the single rate of the highest tier reached on all sales. Plans differ by employer, so use the figures in your own contract or pay plan."
flow:
  - { icon: wallet, label: "Sales" }
  - { icon: percent, label: "Rates" }
  - { icon: calculator, label: "Commission" }
  - { icon: target, label: "Target" }
---

## What it does

Sales jobs pay commission in different ways, and the difference can be large. This calculator works out your commission for the period under three common plans: one flat percent, marginal tiers (each slice of sales earns its own rate, like income tax brackets) and whole-amount tiers (reaching a tier pays that tier's rate on all your sales). You can add base pay and a draw, and see the sales needed to hit a pay target.

Nothing you type leaves your browser, and amounts can be in any currency. To turn pay into an hourly figure, use [[hourly-salary]]; to track what sales brought in, try [[revenue-dashboard]]; to check the pay against your spending, open [[budget-calculator]].

## How to use it

1. Type the sales for the period and choose how commission works.
2. For tiers, set each tier's starting sales amount and its rate; add or remove tiers. For a flat plan type one rate.
3. Add base pay if you get one. Read the commission, the effective rate and the breakdown table.
4. Type the pay you want to see the sales needed. Open "Draw against commission" if you receive an advance.

## What each setting does

- **Marginal tiers**: sales up to the next tier edge earn the lower rate; only the slice above an edge earns the higher one.
- **Whole-amount tiers**: once sales reach a tier's start, every sale earns that tier's rate. Pay can jump at the edge.
- **Flat rate**: one percent of all sales.
- **Base pay**: a fixed amount added to commission for total pay.
- **Draw**: an advance paid regardless of sales; commission first covers it, only the excess is paid on top, and a shortfall is shown.

## Worked example

Sales 30,000 with tiers 0 at 3%, 10,000 at 5% and 25,000 at 8%. Marginal: 10,000 × 3% = 300, plus 15,000 × 5% = 750, plus 5,000 × 8% = 400, so commission is 1,450 (an effective 4.83%). Whole-amount: the 25,000 tier applies to everything, 30,000 × 8% = 2,400. A flat 5% gives 1,500. For total pay of 3,000 with the marginal tiers you need 25,000 sales (1,050 commission) plus 1,950 ÷ 8% = 24,375 more, so sales of 49,375.

## FAQs

**Which tier style is better for me?** Whole-amount tiers pay more once you pass an edge, but the jump can create odd incentives; marginal tiers are smoother.

**What is a draw?** A pay advance against future commission. With a recoverable draw a shortfall carries into the next period; with a non-recoverable draw it does not.

**Are taxes included?** No. Commission is gross, before tax; check your local tax rules.

**What if my plan pays on profit or has quotas?** Enter the amount your plan pays on as "sales" and set the tiers to match the quota edges.
