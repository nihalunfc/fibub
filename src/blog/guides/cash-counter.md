---
title: "How to balance a cash drawer: float, takings and counting by denomination"
seoTitle: "How to balance a cash drawer: float, takings, over and short"
summary: "Why cash is counted note by note, what a float is, how to work out takings and over or short, and why a few big notes carry most of the value."
tools: [cash-counter, invoice-maker, currency-converter, fd-calculator]
updated: 2026-12-06
sources:
  - "Denominations in circulation: Reserve Bank of India (rbi.org.in, banknotes and coins), Bank of Canada (bankofcanada.ca, bank notes), US Federal Reserve (federalreserve.gov, currency), Bank of England (bankofengland.co.uk, banknotes), Central Bank of the UAE (centralbank.ae). Checked 2026-12-05. Banks change what they accept, so check the official source or your bank."
  - "Bundle size: 100 notes is the usual banded bundle (a strap) in India, Canada, the US, the UK and the Gulf; banks may ask for a different size, so you can change it."
---

At the end of a shift, the money in a till has to match what the sales say should be there. Getting that right is less about fast fingers and more about a routine: count each denomination separately, take the float out, and compare what is left with the sales record. This article explains that routine for shop staff, market stall holders, treasurers of clubs and anyone counting a collection box. It is general information, not accounting advice. Once the cash is counted, bill a customer with the [[invoice-maker]], change a foreign-currency count with the [[currency-converter]], or see what spare cash would earn in a [[fd-calculator|fixed deposit]].

## What it is

**Counting by denomination** means sorting the cash into piles of the same note or coin, counting how many are in each pile, and multiplying:

amount for a denomination = face value × number of pieces

The total is the sum of those amounts. Doing it this way is slower than adding notes as they come, but every pile can be recounted on its own, and a mistake shows up in one line instead of somewhere in the whole total.

**Float.** A till starts each day with a fixed amount of change, the float, so the first customers can be given change. The float is not takings. At closing:

takings = counted total − float

**Over and short.** Compare the takings with the cash sales on the till report or sales book:

difference = takings − cash sales

A positive difference is an **overage** (more cash than expected), a negative one a **shortage**. Small differences come from wrong change; a large or regular one is worth looking into.

**Bundles.** Banks like notes faced the same way and banded in hundreds. A bundle of 100 notes of one value is easy to check by weight or by a quick count, and the count of full bundles tells you how many bands you need.

**Rounding to 5 cents.** Canada stopped making the 1-cent coin in 2013, so cash totals there are rounded to the nearest 5 cents, which is why the Canadian list in the counter has no 1-cent coin.

## How to use it

1. Choose the **Currency**. Pick "custom" and type your own list if your notes are not shown.
2. Type how many of each note and coin you have next to its value. Leave the rest blank.
3. Read the total, the number of notes and coins, and how much of the total is in notes and in coins.
4. Set **Notes in one bundle** to your bank's size (100 is usual), or 0 to hide bundles.
5. Add the date or an account note, then **Copy result**, **Download CSV** or **Print deposit slip**.

## A worked example

A café in Canada starts the day with a $200.00 float. At closing the till holds:

- notes: 3 × $50, 11 × $20, 9 × $10, 14 × $5
- coins: 6 × $2, 17 × $1, 23 × 25¢, 18 × 10¢, 12 × 5¢

Line by line: $150.00 + $220.00 + $90.00 + $70.00 = **$530.00 in 37 notes**, and $12.00 + $17.00 + $5.75 + $1.80 + $0.60 = **$37.15 in 76 coins**. The total is **$567.15**, in 113 pieces.

Take out the float: $567.15 − $200.00 = **$367.15** in takings. If the till report shows $369.40 of cash sales, the drawer is **$2.25 short**, about the size of one wrong-change mistake. For tomorrow's float, leave $200 made of small notes and coins, and bank the rest.

No pile reaches 100 notes, so there are no full bundles here.

## Checked with the tools

The totals were worked out with the counter's own code (`src/lib/money/cash-counter.ts`) in Node: `tally()` with the Canadian list from `CASH` gave 56,715 cents, 37 notes worth 53,000 cents and 76 coins worth 3,715 cents, and zero bundles. The counter works in cents throughout, so 23 quarters come to exactly 575 cents with no rounding drift. The chart uses the same `tally()` lines, adding denominations from the largest down.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="After the $50 and $20 notes, 65.2% of the money is counted but only 12.4% of the pieces." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Counting from the largest note down: money vs pieces</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Counting from the largest note down: money vs pieces</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.6" y2="203.6" style="stroke:var(--line)"/><text x="52" y="207.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="165.2" y2="165.2" style="stroke:var(--line)"/><text x="52" y="169.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="126.8" y2="126.8" style="stroke:var(--line)"/><text x="52" y="130.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="75" x2="75" y1="242" y2="246" style="stroke:var(--muted)"/><text x="75" y="259" text-anchor="middle" style="fill:var(--muted)">$50</text><line x1="131.8" x2="131.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="131.8" y="259" text-anchor="middle" style="fill:var(--muted)">$20</text><line x1="188.5" x2="188.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="188.5" y="259" text-anchor="middle" style="fill:var(--muted)">$10</text><line x1="245.3" x2="245.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="245.3" y="259" text-anchor="middle" style="fill:var(--muted)">$5</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">$2</text><line x1="358.7" x2="358.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="358.7" y="259" text-anchor="middle" style="fill:var(--muted)">$1</text><line x1="415.5" x2="415.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="415.5" y="259" text-anchor="middle" style="fill:var(--muted)">25¢</text><line x1="472.2" x2="472.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="472.2" y="259" text-anchor="middle" style="fill:var(--muted)">10¢</text><line x1="529" x2="529" y1="242" y2="246" style="stroke:var(--muted)"/><text x="529" y="259" text-anchor="middle" style="fill:var(--muted)">5¢</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Counted up to and including</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Running share (%)</text><path d="M75 191.3L131.8 116.8L188.5 86.3L245.3 62.7L302 58.4L358.7 52.7L415.5 50.8L472.2 50.2L529 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M75 236.8L131.8 218.2L188.5 202.8L245.3 179.2L302 168.8L358.7 140L415.5 100.9L472.2 70.4L529 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Share of the money</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="229.6" y="40" style="fill:var(--muted)">Share of the pieces</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The made-up café till from the worked example ($567.15 in 113 pieces), counted with the cash counter's tally() from the largest denomination down. The solid line is the running share of the money, the dashed line the running share of notes and coins.</figcaption></figure>
<!-- /fig:share -->

The $50 and $20 notes are 12% of the pieces but 65% of the money; the coins are two thirds of the pieces and under 7% of the money. That is why counting starts with the big notes, and why a miscount there matters far more than one in the 10-cent pile.

## Where it is used

- **Shops and cafés.** Opening and closing counts, and a mid-shift "skim" that moves big notes to the safe.
- **Market stalls and events.** A simple check that a day's cash matches the sales sheet.
- **Clubs, schools and charities.** Two people count a collection or fundraiser together and both sign the slip.
- **Banks and cash offices.** Notes are faced, bundled in hundreds and recorded by denomination on deposit.

## Common mistakes

- **Counting the float as takings.** Always subtract it, and keep the same float every day so the sums stay simple.
- **Mixing denominations in a pile.** One $10 note in the $20 pile is a $10 error that is hard to find later. Sort first, count second.
- **Counting once.** Count each pile twice, or have a second person do it, before you write it down.
- **Forgetting cash paid out.** Money taken from the till for supplies needs a receipt in the drawer, or the count will look short.

## Questions people ask

**How big should a float be?** Big enough for the first hour's change. Many small shops keep one or two of each note below the most common payment, plus a roll of each coin, and keep the amount the same every day.

**Why count in cents?** Computers store 0.1 and 0.2 inexactly, so adding them can give 0.30000000000000004. Counting in whole cents avoids that.

**Do old notes still count?** Often they remain legal tender even when no longer printed, but shops and banks may treat them differently. Check the official source or your bank.
