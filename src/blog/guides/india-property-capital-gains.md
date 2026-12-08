---
title: "Capital gains on selling a house in India: long-term vs short-term, indexation and Section 54"
seoTitle: "India house sale capital gains: LTCG, indexation, 54"
summary: "How profit from selling a house in India is taxed: the 24 month rule, 12.5% or 20% with indexation, and saving under Sections 54 and 54EC."
tools: [india-property-capital-gains, india-income-tax, capital-gains, dividend-calculator]
updated: 2026-12-08
sources:
  - "Long-term gains on immovable property taxed at 12.5% without indexation, with a choice of 20% with indexation for individuals and HUFs on property bought before 23 July 2024 (Finance (No. 2) Act, 2024); more than 24 months is long-term; Sections 54 and 54EC (₹50 lakh cap) and 50C (110% tolerance): rules as known to the builder, not re-opened on 2026-12-08; check the official source, https://incometaxindia.gov.in and https://www.incometax.gov.in."
  - "Cost Inflation Index table: the official Income Tax Department notification was not opened on 2026-12-08 (the page checked listed only titles), so the tool has no built-in table. You type the index for each year; the example numbers 254 (2015-16) and 363 (2024-25) are only an example."
---

Selling a house in India can leave you with a large tax bill, and the rules changed in July 2024. This guide explains the logic behind the [[india-property-capital-gains]] estimate. For your yearly tax on pay use [[india-income-tax]]; shares and other assets are handled with the [[capital-gains]] tool; and if you reinvest, the [[dividend-calculator]] can show what a payout might earn.

## What it is

A **capital gain** is the sale price minus what the property cost you, including improvements and selling costs. The rate depends on how long you held it.

- **Short-term**: held 24 months or less. The gain is added to your income and taxed at your slab rate.
- **Long-term**: held more than 24 months. Since 23 July 2024 the rate is **12.5% with no indexation**.
- **Choice for older purchases**: an individual or HUF who bought before 23 July 2024 may pay **20% with indexation** instead. Indexation raises the cost by the ratio of the Cost Inflation Index (CII) of the sale year to that of the buying year, so the gain shrinks. The tax is worked out both ways and the lower figure is taken.

On top come a **4% cess**, and a **surcharge** at high incomes. If the stamp duty value is more than 110% of your price, the stamp duty value is used as the sale price (Section 50C).

Two reliefs apply to long-term gains: **Section 54** (put the gain into another house) and **Section 54EC** (specified bonds, up to ₹50 lakh). Both have time limits and conditions.

## How to use it

1. Enter the dates and prices, plus improvements and selling costs.
2. For a pre-July 2024 purchase, type the official index for each year.
3. Add savings under Section 54 or 54EC if you plan them.
4. Read the tax and the working.

## A worked example

A flat bought on 10 May 2015 for ₹50,00,000 is sold on 15 January 2025 for ₹1,50,00,000, with ₹1,00,000 of selling costs. It was held 9 years 8 months. Without indexation, the gain is ₹99,00,000 and tax is ₹12,37,500; with cess, **₹12,87,000**. With indexation (example indices 254 and 363) the gain is about ₹77,54,331 and tax ₹15,50,866, so the 12.5% route is cheaper here. Putting ₹50 lakh into 54EC bonds leaves ₹49,00,000 taxable and about ₹6,37,000 tax.

## Checked with the tools

The numbers come from `indiaGains()` in `src/lib/money/india-property-capital-gains.ts`, run in Node, which returns ₹12,87,000 for the example, ₹15,50,866 for the indexed route, and ₹6,37,000 after 54EC. Index values were typed in as examples because the official table was not opened.

The chart varies the sale price for a ₹50 lakh purchase. Both lines start at zero at the purchase price. With these example indices the lines cross near ₹107 lakh: below it, indexation gives less tax; above it the flat 12.5% is cheaper. At ₹150 lakh the tax is ₹12.5 lakh against ₹15.71 lakh.

<!-- fig:routes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Bought for ₹50 lakh in May 2015 and sold in January 2025, using example index values 254 and 363. At ₹150 lakh the tax is ₹12.5 lakh without indexation and ₹15.71 lakh with it; the lines cross near ₹107 lakh." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Long-term gains tax: two routes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Long-term gains tax: two routes</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180.5" y2="180.5" style="stroke:var(--line)"/><text x="52" y="184.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="98.9" y2="98.9" style="stroke:var(--line)"/><text x="52" y="102.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="180" x2="180" y1="262" y2="266" style="stroke:var(--muted)"/><text x="180" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="424" x2="424" y1="262" y2="266" style="stroke:var(--muted)"/><text x="424" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Sale price (₹ lakh)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Tax before cess (₹ lakh)</text><line x1="197.6" x2="197.6" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="201.6" y="62" text-anchor="start" style="fill:var(--muted)">routes equal</text><path d="M58 262L70.2 256.9L82.4 251.8L94.6 246.7L106.8 241.6L119 236.5L131.2 231.4L143.4 226.3L155.6 221.2L167.8 216.1L180 211L192.2 205.9L204.4 200.8L216.6 195.7L228.8 190.7L241 185.5L253.2 180.5L265.4 175.3L277.6 170.3L289.8 165.1L302 160.1L314.2 154.9L326.4 149.9L338.6 144.7L350.8 139.7L363 134.6L375.2 129.5L387.4 124.4L399.6 119.3L411.8 114.2L424 109.1L436.2 104L448.4 98.9L460.6 93.8L472.8 88.7L485 83.6L497.2 78.5L509.4 73.4L521.6 68.3L533.8 63.2L546 58.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L70.2 262L82.4 262L94.6 262L106.8 262L119 256.2L131.2 248.1L143.4 239.9L155.6 231.7L167.8 223.6L180 215.4L192.2 207.3L204.4 199.1L216.6 191L228.8 182.8L241 174.7L253.2 166.5L265.4 158.4L277.6 150.2L289.8 142.1L302 133.9L314.2 125.7L326.4 117.6L338.6 109.4L350.8 101.3L363 93.1L375.2 85L387.4 76.8L399.6 68.7L411.8 60.5L424 52.4L436.2 44.2L448.4 36.1L460.6 27.9L472.8 19.7L485 11.6L497.2 3.4L509.4 -4.7L521.6 -12.9L533.8 -21L546 -29.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">12.5% no indexation</text><line x1="220.8" x2="232.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="236.8" y="40" style="fill:var(--muted)">20% with indexation</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From indiaGains() in the India property gains tool: ₹50 lakh bought, example index values 254 and 363 (type the official ones), no selling costs. Indexation only wins when the price is below the crossing point, here about ₹107 lakh.</figcaption></figure>
<!-- /fig:routes -->

Why does indexation sometimes lose? Indexation only adds the general rise in prices to your cost. If the property has gone up by much more than inflation, the old 20% rate bites a bigger gain than the flat 12.5% route, and the lower rate wins. When prices rose only a little more than inflation, 20% on a small gain beats 12.5% on a larger one. The chart shows where the break-even sits for one example. Because the real Cost Inflation Index comes from an official notification, type in those figures yourself and check the official source before you file.

## Where it is used

- **Sellers of an old flat** deciding which route to take.
- **Families planning a move** to see how much to reinvest.
- **Buyers of inherited property**, though this needs the original owner's dates.

## Common mistakes

- **Using the new rate for a sale before 23 July 2024.** Older rules apply then.
- **Forgetting selling costs and improvements.** They cut the gain.
- **Counting 24 months wrongly.** It must be more than 24 months.
- **Assuming 54EC is unlimited.** It is capped at ₹50 lakh.

## Questions people ask

**Can a company use indexation?** The choice is for individuals and HUFs only.

**What about land bought before 2001?** Special rules apply; this estimate does not cover them.

**Is this advice?** No. Check the official source or ask a chartered accountant.
