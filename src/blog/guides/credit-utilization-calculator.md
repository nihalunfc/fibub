---
title: "What is a good credit utilization rate? How much of your credit limit to use"
seoTitle: "What is a good credit utilization rate?"
summary: "What credit utilization means, why under 30% and under 10% are common rules of thumb, and when to pay so a lower balance is the one reported."
tools: [credit-utilization-calculator, credit-card-payoff, debt-to-income]
updated: 2026-12-08
sources:
  - "Utilization is balance divided by credit limit: plain arithmetic. The 30% and 10% levels are common rules of thumb, not official score cut-offs, and scoring models differ. Not re-opened on an official page on 2026-12-08: check the official source, such as your credit bureau or consumer finance regulator."
---

You do not need a high balance to look risky to a lender, only a high balance compared with your limit. That ratio is called credit utilization, and it is one of the parts of a credit score you can change in a single month. This guide explains it, with the [[credit-utilization-calculator]] as the tool. To plan how to clear the balances, use the [[credit-card-payoff]] calculator, and to see how your debt compares with your income, the [[debt-to-income]] calculator.

## What it is

**Utilization** = balance / credit limit. A 1,500 balance on a 5,000 limit is 30%. It is worked out two ways: for each card, and for all your cards together (total balances divided by total limits).

Rules of thumb say to keep it under 30%, and under 10% if you want to look your best. These are not official thresholds. Scoring models differ, and the general idea is that a lower figure is better and a figure near 100% looks worst. Your issuer usually reports your balance once a month, on your statement closing date, so that is the balance the score sees, not the one you carry after you pay on the due date.

## How to use it

1. Enter each card's current balance and limit.
2. Leave the targets at 30% and 10%, or set your own.
3. Look at the overall percent and each card's percent.
4. Pay the amount shown, before the statement closes, on the cards that matter most.

## A worked example

Visa 2,400 of 5,000, a store card 600 of 1,500 and a Mastercard 300 of 8,000. Together, 3,300 on 14,500: 22.8% overall, already under 30%. But the Visa is at 48% and the store card is at 40%.

- To get each card under 30%: pay 900 on the Visa and 150 on the store card, 1,050 in all.
- To get the overall figure to 10%: 3,300 - 1,450 = 1,850.
- To get the overall figure to 20%: 3,300 - 2,900 = 400.

## Checked with the tools

The figures were run through `utilization()` in `src/lib/everyday/credit-utilization-calculator.ts`, the tool's own code: 22.76% overall, 900 and 150 to bring the two cards to 30%, 1,850 for 10% overall. The chart shows overall utilization as the balance falls.

<!-- fig:paydown -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="With 3,300 owed on 14,500 of limits you start at 22.76% and reach 10% after paying 1850." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Overall utilization as you pay down 3,300 of balances</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Overall utilization as you pay down 3,300 of balances</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0%</text><line x1="58" x2="546" y1="193.6" y2="193.6" style="stroke:var(--line)"/><text x="52" y="197.6" text-anchor="end" style="fill:var(--muted)">5%</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">10%</text><line x1="58" x2="546" y1="112.8" y2="112.8" style="stroke:var(--line)"/><text x="52" y="116.8" text-anchor="end" style="fill:var(--muted)">15%</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">20%</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">25%</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="139.3" y="251" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="302" x2="302" y1="234" y2="238" style="stroke:var(--muted)"/><text x="302" y="251" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="464.7" x2="464.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="464.7" y="251" text-anchor="middle" style="fill:var(--muted)">2.5e+3</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Total paid before the statement closes</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Overall utilization</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="148.2" text-anchor="end" style="fill:var(--muted)">10% rule of thumb</text><path d="M58 50.1L98.7 64.1L139.3 78L180 91.9L220.7 105.9L261.3 119.7L302 133.7L342.7 147.6L383.3 161.5L424 175.5L464.7 189.4L505.3 203.4L546 217.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From utilization() in the credit utilization calculator: 3,300 owed across three cards with 14,500 of limits. Each 145 paid lowers the overall figure by one percentage point, and 1,850 reaches 10%. The overall figure starts below 30%, which is why the per-card view matters: two cards are still above it.</figcaption></figure>
<!-- /fig:paydown -->

The line is straight because the limits do not change: each payment of 145 lowers utilization by exactly one point.

## Timing a payment

Many people pay their card in full on the due date and are surprised that their utilization still looks high. The reason is the order of events: the statement closes first, the issuer reports that balance, and the due date comes a few weeks later. A payment made before the closing date lowers the reported balance, while one made after it only clears the debt. If you use a card for most of your spending, you can make a payment a few days before the statement closes to keep the reported figure low, and a second payment on the due date to avoid interest. Your card's app or statement shows both dates.

Which card you pay first matters too. The tool shows how much each card needs to reach your target, so you can put the money where one card is close to its limit before touching a card that is nearly empty. Paying a card that is already under your target changes the overall number but not the per-card one.

## Where it is used

- **Before applying for a mortgage or car loan,** when a small paydown can help.
- **After a holiday spend,** to plan what to pay before the statement.
- **When opening or closing a card,** to see how limits change the ratio.
- **For students and new borrowers,** with one low-limit card.

## Common mistakes

- **Paying on the due date only.** The reported balance may already be set by the statement.
- **Closing an old card.** Your total limit falls, so utilization rises.
- **Looking only at the overall figure.** One maxed-out card can still count against you.
- **Chasing 0%.** Keeping a small balance on a card is not necessary, but a low figure is the goal.
- **Treating 30% as a law.** It is a rule of thumb.

## Questions people ask

**Does utilization use my limit or my balance after payment?** The balance your issuer reports, usually the statement balance.

**Is paying in full every month enough?** It avoids interest, but if the statement is high, a high figure may still be reported.

**Does a limit increase help?** Yes, if your spending stays the same, because the ratio falls.

Not financial advice. Check the official source.
