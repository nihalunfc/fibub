---
title: "How to price handmade items so you actually get paid"
seoTitle: "How to price handmade items"
summary: "Why handmade prices are often too low, what belongs in the cost, how fees change the sum, and what a price really pays you for each hour."
tools: [craft-pricing-calculator, margin-calculator, recipe-cost-calculator]
updated: 2026-12-25
sources:
  - "Plain arithmetic on made-up prices. The fees in the example are not any marketplace's real fees: use the ones on your own account page."
---

Most makers set a price by looking at similar items, taking a little off to be safe, and hoping. The materials are covered, so it feels like profit. The missing cost is time. This guide shows how to build a price from the bottom up and how to check what a given price pays you. Do the sums for your own item with the [[craft-pricing-calculator|craft pricing calculator]]. Food has its own version, the [[recipe-cost-calculator]], and the [[margin-calculator]] turns markup into margin.

## What it is

A fair price has five layers.

1. **Materials**: only the part of each pack that goes into one item.
2. **Time**: minutes per item at a rate you would accept from an employer. Include cutting, finishing, photos and packing.
3. **Overheads**: tools that wear out, stall fees, electricity, spoiled pieces. A percentage on materials and time is simple and good enough.
4. **Profit**: money for the business and not for you. It pays for the next batch and the slow month.
5. **Selling fees**: what the marketplace and the card company keep.

The last layer needs care, because fees are a share of the **final price**, not of your cost. Adding 8% to the cost does not cover an 8% fee. You have to divide:

price = (cost + profit + fixed fee) ÷ (1 − fee % ÷ 100)

You can also run it backwards. Take a price you have seen, subtract the fees, the materials, the packaging and the overheads, and divide what is left by the hours. The answer is your real pay, and it is often a surprise.

## How to use it

1. List the materials with pack price, pack size and the amount used.
2. Time yourself on three items and use the average, not your best run.
3. Pick an hourly rate and do not lower it to make the price look nicer.
4. Add packaging, overheads and profit.
5. Copy the percentage fee and the fixed fee from your sales account.
6. Read the price, then type the price that others charge to see what it would pay you.

## A worked example

A small leather wallet uses $6.00 of leather, $0.36 of thread and one snap at $0.30: $6.66. It takes 50 minutes at $20 an hour, $16.67. Overheads at 15% of both add $3.50 and the box costs $0.90. The wallet costs $27.73 to make.

A 25% profit adds $6.93, and that makes $34.66. The marketplace takes 8% plus $0.30 per sale:

(34.66 + 0.30) ÷ 0.92 = $38.00

Similar wallets sell at $25. At that price you would earn $13.97 an hour, with nothing left for the business. At $30 it is $19.49, just under the $20 you wanted. A shop that buys at half of retail would pay $19.00, and you would lose $8.73 on each one.

What helps is speed. If you cut ten wallets at once and get down to 40 minutes each, the full price drops to $32.79 with the same pay.

## Checked with the tools

These results are from `craftPrice()` and `hourlyAt()` in `src/lib/everyday/craft-pricing-calculator.ts`, which run the page. The chart takes the wallet and shows the pay per hour for prices from $12 to $48.

<!-- fig:hourly -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Pay per hour rises in a straight line from -0.38 at a price of 12 to 39.36 at 48." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What a price really pays you per hour</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What a price really pays you per hour</text><line x1="58" x2="546" y1="249.8" y2="249.8" style="stroke:var(--line)"/><text x="52" y="253.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="205.4" y2="205.4" style="stroke:var(--line)"/><text x="52" y="209.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="116.6" y2="116.6" style="stroke:var(--line)"/><text x="52" y="120.6" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="72.2" y2="72.2" style="stroke:var(--line)"/><text x="52" y="76.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="166.4" x2="166.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="166.4" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="437.6" x2="437.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="437.6" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Price of the wallet ($)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pay per hour ($)</text><path d="M58 251.5L85.1 241.7L112.2 231.9L139.3 222.1L166.4 212.3L193.6 202.5L220.7 192.7L247.8 182.9L274.9 173.1L302 163.3L329.1 153.5L356.2 143.7L383.3 133.9L410.4 124.1L437.6 114.3L464.7 104.4L491.8 94.6L518.9 84.8L546 75" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 161L546 161" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">What you earn</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="193.6" y="40" style="fill:var(--muted)">The $20 you wanted</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>hourlyAt() in src/lib/everyday/craft-pricing-calculator.ts for the wallet in this guide.</figcaption></figure>
<!-- /fig:hourly -->

The line is straight and steep: each extra dollar on the price adds about $1.10 to an hour's pay. Below about $12.35 you pay to work. A $5 discount at a market costs you $5.52 an hour, more than a quarter of the wage.

## Where it is used

- **Market stalls and online shops**, one sheet per product.
- **Custom orders**, where the talking and the changes belong in the minutes.
- **Repairs and alterations**, which are mostly time and little material.
- **School and charity sales**, with the hourly rate set to zero and only the costs covered.

## Common mistakes

- **Paying yourself last.** If wages are what is left over, they will be small. Put them in first.
- **Forgetting unsold and spoiled items.** Put them in the overheads.
- **Copying the cheapest seller.** They may be earning very little, or using a factory.
- **Saying yes to shops too early.** Check the wholesale price first. If it is below your cost, volume makes it worse.

## Questions people ask

**How do I raise prices without losing people?** Start with new designs at the right price, and move the old ones when you restock.

**What hourly rate should I use?** Start with what you would earn in a job with similar skill where you live, then add more as you get faster and better.

**Do odd prices such as 38.99 matter?** Round numbers suit craft fairs, because change is easy. Online, look at what similar shops do.
