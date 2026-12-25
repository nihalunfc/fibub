---
title: "Margin vs markup: what each means and why they are never the same number"
seoTitle: "Margin vs markup: the difference, explained"
summary: "Why a 50% markup is only a 33.3% margin, how to turn one into the other, and how sales tax fits in, with a worked shop example checked step by step."
tools: [margin-calculator, percentage-calculator, sales-tax-calculator, break-even]
updated: 2026-12-07
sources:
  - "Margin and markup are standard definitions (margin = profit ÷ price, markup = profit ÷ cost), worked by fibub. Sales tax rates differ by country and item: use your own rate and check the official source (for example your tax authority's website)."
---

Shop owners, market traders, freelancers who resell materials and business students all meet the same two percentages: margin and markup. They come from the same three numbers, cost, selling price and profit, but they divide by different things, so they never match. This guide explains both, shows how to switch between them, and works through a real pricing question. The margin calculator does the sums for you once you know which number you have. For the step before pricing, find how many sales cover your fixed costs with [[break-even]]; to put tax on top of a price, use [[sales-tax-calculator]]; and for any other percentage question, [[percentage-calculator]].

## What it is

Start with three amounts:

- **Cost (C)**: what you paid for the item, or what it cost to make.
- **Price (P)**: what you sell it for, before any sales tax.
- **Profit**: P − C.

**Markup** compares the profit with the cost: markup = (P − C) ÷ C × 100. It answers "how much did I add on top of what I paid?"

**Margin** compares the profit with the price: margin = (P − C) ÷ P × 100. It answers "how much of every sale do I keep?"

Because the price is always bigger than the cost (when you make a profit), margin is always the smaller percentage. You can turn one into the other without knowing any amounts:

- margin = markup ÷ (100 + markup) × 100
- markup = margin ÷ (100 − margin) × 100

So a 50% markup gives 50 ÷ 150 = 33.3% margin, and a 50% margin needs a 100% markup. A 100% markup (doubling the cost) gives only a 50% margin. Margin can never reach 100%, because that would mean the item cost nothing.

Sales tax (GST, VAT or HST) sits outside all of this. The tax is collected for the government, so margin and markup are always worked on the price without tax.

## How to use it

1. Decide which two numbers you already know: two money amounts (such as cost and price), or one money amount and one percentage.
2. Type them into the matching boxes. The other three boxes fill in and show a dashed border, so you can see which ones were worked out.
3. If you change your mind, type into a dashed box. It becomes one of your two known numbers and the oldest one is worked out instead.
4. If your price includes tax, open the sales tax section, type the rate and choose "Tax included". The tool takes the tax off before working out the margin.
5. Look at the two tables underneath to compare common markups and margins on your own cost, then copy the result for your notes.

## A worked example

A small bakery buys a cake stand for 240 and sells it for 320 before tax.

- Profit = 320 − 240 = **80**.
- Markup = 80 ÷ 240 = **33.33%**.
- Margin = 80 ÷ 320 = **25%**.

The owner wants a 35% margin instead, on the same 240 cost. Price = 240 ÷ (1 − 0.35) = **369.23**. The profit is 129.23, which is a **53.85%** markup. Notice that 35% added on top of the cost (324) would have given only a 25.9% margin, which is the classic slip.

Now say the till price on the shelf, with 13% sales tax included, is 361.60. Before tax that is 361.60 ÷ 1.13 = **320**, so the margin is back to 25%. Typing 361.60 with "Tax included" gives the same 25% as typing 320 with "Before tax".

## Checked with the tools

Every number above was run through the margin calculator's own code (`src/lib/money3/margin.ts`) with Node: cost 240 and price 320 gave profit 80, margin 25% and markup 33.33%; cost 240 and margin 35% gave price 369.23 and markup 53.85%; a pre-tax price of 361.60 ÷ 1.13 gave 320 and the same 25% margin. The conversion helpers return 33.33% margin for a 50% markup and 100% markup for a 50% margin, matching the formulas in this guide.

The chart turns every margin from 0% to 75% into the markup it needs, so you can see how far apart the two numbers drift.

<!-- fig:markup -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Markup needed: 25 % margin needs 33.33 %, 35 % margin needs 53.85 %, 50 % margin needs 100 %; a 75 % margin needs 300 % markup." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The markup you need for a given margin</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The markup you need for a given margin</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0 %</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">100 %</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">200 %</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">300 %</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0 %</text><line x1="188.1" x2="188.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="188.1" y="269" text-anchor="middle" style="fill:var(--muted)">20 %</text><line x1="318.3" x2="318.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="318.3" y="269" text-anchor="middle" style="fill:var(--muted)">40 %</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">60 %</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Margin (profit as % of price)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Markup (profit as % of cost)</text><path d="M58 252L64.5 251.3L71 250.6L77.5 249.9L84 249.2L90.5 248.5L97 247.7L103.5 246.9L110.1 246.1L116.6 245.3L123.1 244.5L129.6 243.7L136.1 242.8L142.6 241.9L149.1 241L155.6 240.1L162.1 239.2L168.6 238.2L175.1 237.2L181.6 236.2L188.1 235.2L194.6 234.1L201.1 233L207.7 231.9L214.2 230.7L220.7 229.6L227.2 228.3L233.7 227.1L240.2 225.8L246.7 224.5L253.2 223.1L259.7 221.7L266.2 220.3L272.7 218.8L279.2 217.3L285.7 215.7L292.2 214.1L298.7 212.5L305.3 210.7L311.8 209L318.3 207.1L324.8 205.2L331.3 203.2L337.8 201.2L344.3 199.1L350.8 196.9L357.3 194.6L363.8 192.3L370.3 189.8L376.8 187.3L383.3 184.7L389.8 181.9L396.3 179.1L402.9 176.1L409.4 173L415.9 169.7L422.4 166.3L428.9 162.7L435.4 159L441.9 155.1L448.4 151L454.9 146.7L461.4 142.1L467.9 137.4L474.4 132.3L480.9 127L487.4 121.3L493.9 115.3L500.5 108.9L507 102.1L513.5 94.9L520 87.1L526.5 78.9L533 70L539.5 60.4L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L546 201.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="220.7" cy="229.6" r="4.5" style="fill:var(--ink);opacity:1"/><circle cx="285.7" cy="215.7" r="4.5" style="fill:var(--ink);opacity:1"/><circle cx="383.3" cy="184.7" r="4.5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Markup needed</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="193.6" y="40" style="fill:var(--muted)">Markup = margin</text><circle cx="316.6" cy="36" r="4" style="fill:var(--ink)"/><text x="327.6" y="40" style="fill:var(--muted)">Cake stand</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The markup that gives each margin, from marginToMarkup() in the Margin calculator; the dots are solve() with the cake stand's cost of 240. The gap between the two lines is the classic slip: at small margins the two are close, but a 50 % margin already needs a 100 % markup and the curve climbs faster from there.</figcaption></figure>
<!-- /fig:markup -->

## Where it is used

- **Retail pricing.** Shops often set prices by adding a markup to the supplier's cost, then report results as margin in their accounts.
- **Wholesale and distribution.** Suppliers quote "keystone" (100% markup) or a target margin, and buyers need to know which one is meant.
- **Freelance and trade quotes.** A plumber or designer adding a percentage to materials is using markup; their accountant will talk about margin.
- **Online selling.** Marketplace fees come off the price, so sellers work back from a target margin to the price they must list.
- **Business studies.** Margin and markup are core ideas in accounting and economics courses.

## Common mistakes

- **Adding the margin to the cost.** A 30% "margin" added to cost is really a 30% markup, which is only a 23.1% margin. Divide by (1 − margin) instead.
- **Working margin on a tax-included price.** The tax is not yours. Take it off first, or the margin looks bigger than it is.
- **Comparing a margin with a markup.** Two suppliers quoting "40%" may mean different things. Ask which one.
- **Forgetting other costs.** Margin here is gross margin on one item. Rent, wages and fees come out later; [[break-even]] helps with those.
- **Rounding the price too early.** Round the final shelf price, not the steps in between.

## Questions people ask

**Is a higher markup always better?** Not by itself. A high markup on items that rarely sell can earn less than a small markup on items that sell every day.

**Which do accountants use?** Margin. Income statements show gross profit as a share of sales, which is margin.

**Can markup be more than 100%?** Yes. Selling something for three times its cost is a 200% markup, which is a 66.7% margin.

**What does a negative margin mean?** The price is below the cost, so each sale loses money.
