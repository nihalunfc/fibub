---
title: "Should you pay in local currency or your own when abroad?"
seoTitle: "Pay in local currency or your own abroad?"
summary: "What card terminals mean by paying in your own currency, where foreign fees hide, and how cash, cards and exchange desks compare on one trip."
tools: [foreign-transaction-fee-calculator, currency-converter, remittance-cost-calculator]
updated: 2026-12-25
sources:
  - "Plain arithmetic on example percentages. They are not any bank's real fees. Your card agreement, the ATM screen and the board at the exchange desk show the real ones."
---

The card machine in a foreign shop asks a friendly question: pay in the local currency or in your own? Your own looks safer, because you know what the number means. It is usually the more expensive answer. This guide explains why, and where the other costs of spending abroad hide. Compare the ways to pay on your own trip with the [[foreign-transaction-fee-calculator|foreign transaction fee calculator]]. The [[currency-converter]] gives the day's rate, and the [[remittance-cost-calculator]] is for sending money to someone.

## What it is

Every conversion starts from the **mid-market rate**, the middle point between what buyers and sellers of a currency offer each other. You will rarely get it. What you pay above it comes from three places.

- **The rate.** Whoever converts your money can use a rate a little worse than the middle. Card networks stay close. Exchange desks and shop terminals can be far away.
- **The percentage fee.** Many banks add a foreign transaction fee to everything bought in another currency.
- **The fixed fee.** Cash machines often charge for each withdrawal, sometimes on both sides.

The question on the terminal is called **dynamic currency conversion**. If you choose your own currency, the shop's payment company converts, at its own rate, and not your card network. The markup is inside the rate, so the receipt shows no fee. If your bank still charges its foreign fee, you pay twice.

cost with your own card = amount × mid-market rate × (1 + network spread) × (1 + card fee)

cost in "your own currency" = amount × mid-market rate × (1 + markup) × (1 + card fee)

The only difference is spread against markup, and the markup is almost always the bigger one.

## How to use it

1. Look up the mid-market rate on the day.
2. Find your card's foreign fee in its agreement or app.
3. Guess what you will spend, and how much of it needs to be cash.
4. Enter the ATM fee and the number of withdrawals.
5. Compare the rows and pick one main way to pay and one as a backup.
6. On the trip, choose the local currency every time you are asked.

## A worked example

You will spend 600 in a currency worth $1.15, so the mid-market value is $690. Your card has a 3% foreign fee, the network's rate is 0.2% above the middle, the terminal's markup is 6%, the ATM takes $5 for each of 2 withdrawals and your bank adds 1%, and an exchange desk is 8% above.

- A card with no foreign fee: $691.38, or $1.38 extra.
- ATM cash: $708.29, or $18.29 extra.
- Your usual card: $712.12, or $22.12 extra.
- Exchange desk: $745.20, or $55.20 extra.
- Your card, "in your own currency": $753.34, or $63.34 extra.

The last two show how cheap a wrong button looks and how much it costs. Saying yes at the terminal adds $41.22 to the same purchase with the same card.

## Checked with the tools

The five totals came from `foreignFees()` in `src/lib/everyday/foreign-transaction-fee-calculator.ts`, the page's own code. The chart keeps the fees and changes the amount from 50 to 2,000.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Card costs stay level at 3.2% and 9.2%. ATM cash falls from 18.6% at 50 to 1.6% at 2,000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Extra cost by how much you spend</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Extra cost by how much you spend</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Spending in the foreign currency</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Extra (%)</text><path d="M70.2 236.4L82.4 236.4L94.6 236.4L106.8 236.4L131.2 236.4L155.6 236.4L204.4 236.4L253.2 236.4L302 236.4L424 236.4L546 236.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M70.2 269.8L82.4 269.8L94.6 269.8L106.8 269.8L131.2 269.8L155.6 269.8L204.4 269.8L253.2 269.8L302 269.8L424 269.8L546 269.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M70.2 65.6L82.4 162.1L94.6 194.3L106.8 210.4L131.2 226.5L155.6 234.5L204.4 242.6L253.2 246.6L302 249L424 252.2L546 253.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M70.2 170.1L82.4 170.1L94.6 170.1L106.8 170.1L131.2 170.1L155.6 170.1L204.4 170.1L253.2 170.1L302 170.1L424 170.1L546 170.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Your card</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">No-fee card</text><line x1="254" x2="266" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="270" y="40" style="fill:var(--muted)">ATM, 2 withdrawals</text><line x1="409.6" x2="421.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="425.6" y="40" style="fill:var(--muted)">Own currency at the till</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>foreignFees() in src/lib/everyday/foreign-transaction-fee-calculator.ts with the fees in this guide.</figcaption></figure>
<!-- /fig:size -->

Percentages stay level whatever you spend. Cash is different, because two fixed fees weigh heavily on a small sum: 18.6% extra on 50, 2.7% on 600 and 1.6% on 2,000. With these fees, cash becomes cheaper than the usual card somewhere between 400 and 600. For a short stop, the card is better. For a long stay, one large withdrawal can win.

## Where it is used

- **Holidays and business trips**, to choose what to pack in the wallet.
- **Online shops in other countries**, which ask the same question at checkout.
- **Living near a border**, where a small percentage every week adds up in a year.
- **Students abroad**, who pay rent and fees from an account at home.

## Common mistakes

- **Trusting "0% commission".** Look at the rate on the board, not the sign above it.
- **Taking out a little cash many times.** Each visit pays the fixed fee again.
- **Using a credit card at an ATM.** Interest can start on the first day.
- **Travelling with one card.** Cards get lost or blocked. Keep a second one somewhere else.

## Questions people ask

**What if the shop chose for me?** Ask them to cancel and run it again in the local currency before you accept.

**Is it ever right to pay in my own currency?** Only if the total shown is lower than what your card would charge, which is rare.

**Should I buy cash before I leave?** A small amount for the first day is useful. For the rest, compare the rate with an ATM on arrival.
