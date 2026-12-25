---
name: DCF valuation
num: 3503
shelf: money
code: T1403
section: investing
status: live
ads: false
order: 3503
icon: sliders
works: offline
updated: 2026-12-07
related: [npv-irr-calculator, return-calculator, dividend-calculator]
title: "DCF Valuation Calculator: Value a Business From Its Future Cash Flows"
summary: "Discount forecast cash flows and a terminal value to a present value, then get value per share and a sensitivity grid of rate against growth."
sources:
  - "Discounted cash flow, Gordon growth terminal value and exit multiple method: standard corporate finance texts (for example Damodaran, Investment Valuation). Checked 2026-12-07."
flow:
  - { icon: table, label: "Cash flows" }
  - { icon: percent, label: "Rate, growth" }
  - { icon: target, label: "Value" }
---

## What it does

A discounted cash flow (DCF) says a business is worth the cash it will produce, brought back to today's money. This tool takes your forecast cash flows (typed in, or grown from year 1 at a steady rate), a discount rate and a value for the years after the forecast, and gives the enterprise value, the equity value after net debt, and the value per share.

The table shows each year's discount factor and present value. The sensitivity grid shows how the answer changes with the discount rate and the long-run growth rate, which is where most of the uncertainty hides. It is a learning tool, not advice. Related tools are [[npv-irr-calculator]], [[return-calculator]] and [[dividend-calculator]].

## How to use it

1. Type the cash flows for years 1, 2, 3 and so on, or choose "start from year 1 and grow it".
2. Enter the discount rate, the return you need.
3. Choose the value after the forecast: grows forever (Gordon), exit multiple, or ignore it.
4. Add net debt and the number of shares for a per-share value.

## What each setting does

- **Discount rate**: higher means future cash is worth less today.
- **Gordon growth**: last cash flow x (1 + growth) / (rate - growth). The rate must be above the growth.
- **Exit multiple**: last cash flow x the multiple, as if the business were sold.
- **Net debt**: debt minus cash, taken off the enterprise value.

## Worked example

Cash flows 100, 110 and 121 at a 10% rate with 2% long-run growth. The three years are worth 272.73 today. The terminal value is 121 x 1.02 / 0.08 = 1,542.75, worth 1,159.08 today. Enterprise value is 1,431.81. With net debt 200 and 50 shares, the value is 24.64 a share.

## FAQs

**Why is the terminal value so large?** It stands for all years after the forecast, so it often makes up most of the value. Check its share in the result.

**What rate should I use?** A return that matches the risk, often 8% to 12%. Try a few using the grid.

**Why does it refuse my numbers?** With Gordon growth the rate must be higher than the growth, or the value has no end.
