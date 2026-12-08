---
name: SWP calculator
num: 4444
shelf: money
code: T2144
section: investing
title: "SWP calculator: how long mutual fund withdrawals last"
summary: "See how long a systematic withdrawal plan from a mutual fund lasts, the balance by year and an estimate of the tax on the gains, in rupees."
seoTitle: "SWP calculator: mutual fund withdrawal plan"
status: live
ads: false
order: 4336
icon: wallet
works: offline
updated: 2026-12-08
related: [sip-calculator, fd-calculator, retirement-planner, compound-interest]
sources:
  - "Standard compound-growth arithmetic on the numbers you type; the return is your assumption, not a promise."
  - "Tax presets (equity fund long-term gains above Rs 1.25 lakh a year at 12.5%, short-term at 20%, debt funds bought after 1 April 2023 taxed at the investor's slab) follow the July 2024 Budget changes as understood; not re-opened on incometax.gov.in on 2026-12-08. Check the official source or a tax adviser, and edit the two tax boxes."
flow:
  - { icon: wallet, label: "Invested" }
  - { icon: coin, label: "Per month" }
  - { icon: curve, label: "Balance" }
  - { icon: check, label: "How long" }
---

## What it does

A systematic withdrawal plan (SWP) lets you take a fixed amount from your mutual fund every month, while the rest stays invested and keeps growing. It is the opposite of a SIP: people use it for a steady income in retirement or between jobs. The question is how long the money lasts. This calculator takes the amount invested, the monthly withdrawal and an expected return, and shows when the fund runs out, or what is left after the years you choose, with a table for each year.

To build the pot first, try the [[sip-calculator]]; to compare with a bank deposit, the [[fd-calculator]]; and for the wider plan, the [[retirement-planner]].

## How to use it

1. Type the amount invested and the monthly withdrawal in rupees.
2. Type the return you expect each year, and, if you want, a yearly raise in the withdrawal.
3. Choose the number of years for the table and whether you withdraw at the start or end of the month.
4. Pick the kind of fund to fill in the tax boxes, and change them if yours differ.
5. Read how long it lasts, the balance, the tax estimate and the table; copy or download the CSV.

## What each setting does

- **Expected return:** the yearly growth is turned into a monthly rate. Real funds go up and down, so try a lower number too.
- **Raise the withdrawal:** increases the monthly amount by this percent every 12 months, to keep up with prices.
- **Start or end of month:** a withdrawal at the start leaves less money growing, so it is the more careful choice.
- **Tax on gains and tax-free gains:** each withdrawal is part your own money and part gain. The gain part is taxed at your rate after the yearly tax-free amount. These are assumptions you edit.
- **Steady monthly amount:** the withdrawal that only uses the month's growth, so the fund never shrinks.

## Worked example

You invest Rs 50,00,000 and withdraw Rs 40,000 at the start of every month, with a 10% return and no raise. After 20 years you have taken out Rs 96 lakh and still hold about Rs 46.78 lakh. The fund lasts about 47 years 3 months, because Rs 40,000 is a little above the steady amount of about Rs 39,871. At Rs 60,000 a month, the money lasts 11 years 4 months.

## FAQs

**Is the return guaranteed?** No. A fund that falls early while you withdraw can run out much sooner than an average-return table shows; this is the main risk of an SWP.

**How is SWP taxed?** Each withdrawal is treated as selling some units, so only the gain part is taxed, under the rules for your type of fund. Rates changed in the 2024 Budget; check the official source.

**Are exit loads and fund costs included?** No. Use a return after the fund's expenses.
