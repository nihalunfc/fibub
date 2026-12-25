---
name: Remittance cost
num: 3190
shelf: money
code: T1171
section: shopping
title: "Remittance cost calculator: compare money transfer fees and exchange rates"
summary: "Compare the real cost of sending money abroad: for each provider you type, the fee and the exchange rate it offers against the mid-market rate. See what the recipient gets, the hidden margin and the best option. No live rates are fetched."
status: live
ads: false
order: 3190
icon: currency
works: offline
updated: 2026-12-05
related: [currency-converter, unit-price, budget-calculator, discount-calculator, foreign-transaction-fee-calculator]
sources:
  - "Fibub's own arithmetic. Hidden FX margin % = (mid-market rate − offered rate) ÷ mid-market rate × 100. Real cost = what you pay − (what the recipient gets ÷ mid-market rate). You type the mid-market rate and every provider's quote; no rates are fetched. Quotes change by the minute: check the official source of each provider."
flow:
  - { icon: currency, label: "Amount" }
  - { icon: bank, label: "Providers" }
  - { icon: calculator, label: "True cost" }
  - { icon: check, label: "Best" }
---

## What it does

A transfer abroad has two costs: the fee you can see and the exchange-rate margin you can't. A provider that says "no fee" may give a worse rate than the mid-market rate (the rate banks trade at between themselves), and that gap is paid by you. This calculator compares as many providers as you type: for each it shows what you pay, what the recipient gets, the fee, the hidden margin in percent and the real cost in your currency.

It never looks up rates; you enter the mid-market rate yourself from a source you trust, and each provider's quote. Nothing you type leaves your browser. To convert an amount on the day's rates, use [[currency-converter]]; to fit the transfer into your plan, open [[budget-calculator]]; to compare price per unit elsewhere, try [[unit-price]].

## How to use it

1. Type the amount to send, the two currency codes and the mid-market rate (units of the receiving currency for 1 of yours).
2. Choose whether the fee is added on top of the amount or taken out of it. Check each provider's quote to see which it does.
3. Edit the three example providers or add your own with their fee and the rate they offer.
4. Read the best option, the table of real cost and the extra amount the recipient gets. Copy the result or download the table as a CSV.

## What each setting does

- **Mid-market rate**: the fair reference rate you enter. Margins are measured against it.
- **Fee added on top**: you pay the amount plus the fee; the recipient gets the amount at the offered rate.
- **Fee taken out**: you pay exactly the amount; the recipient gets the amount minus the fee at the offered rate.
- **Rate they offer**: the provider's own rate, quoted the same way round as the mid-market rate.

## Worked example

Send 1,000 CAD to India with a mid-market rate of 83. The bank charges 15 and offers 81.2: you pay 1,015, they get 81,200 INR, the margin is 2.17% and the real cost is 36.69 CAD (3.61%). An app charges 3.99 and offers 82.5: you pay 1,003.99, they get 82,500 and the real cost is 10.01 CAD (1.00%). An agent charges nothing and offers 81.9: real cost 13.25 CAD. The app wins, and for the same spend the recipient gets 2,180.80 INR more than from the bank.

## FAQs

**Where do I find the mid-market rate?** Use a search engine's converter or a central bank page, and note the time. It moves during the day.

**Why does "no fee" cost money?** The provider earns through the exchange-rate margin instead of a fee.

**Are there limits or taxes?** Possibly. Each country and provider has its own rules; check the official source.

**Can a margin be negative?** Only if you typed the offered rate above the mid-market rate, usually a sign the rates are the wrong way round.
