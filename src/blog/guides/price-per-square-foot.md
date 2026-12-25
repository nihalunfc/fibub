---
title: "Is a lower cost per square foot really a better deal?"
summary: "What price per square foot tells you about a home, what it hides, why garages and lots skew it, and how to compare two listings fairly."
tools: [price-per-square-foot, square-footage-calculator, mortgage-calculator, rent-vs-buy]
updated: 2026-12-08
sources:
  - "Conversion: 1 foot = 0.3048 m exactly, so 1 m² = 10.7639104 sq ft. Standard arithmetic, no outside rates."
  - "Garage, lot and basement values are your own estimates; no outside figures are used."
---

Listings are full of big numbers, and dividing the price by the floor area is the quickest way to make two homes comparable. This article explains what that single figure means and where it misleads. To do the sums, open the [[price-per-square-foot|price per square foot tool]]; to check an area figure, use the [[square-footage-calculator]]; and to see what the price means monthly, try the [[mortgage-calculator]].

## What it is

Price per square foot is the asking or sale price divided by the floor area: **price ÷ area**. A 420,000 home with 1,800 sq ft costs 233.33 per sq ft. In countries that use metric, the same idea is price per square metre, and the two are linked by 1 m² = 10.7639 sq ft, so 233.33 per sq ft is the same as 2,512 per m².

The figure works as a yardstick because bigger homes usually cost more in total but less per unit of space. A few extra rooms add less than the first rooms did, since the kitchen, bathrooms and land are already paid for.

Three things distort it:

- **What is in the price.** A garage, a large lot, a pool or a finished basement raise the price without adding living area.
- **What is in the area.** Some listings count the garage, a basement or the walls; others do not.
- **Where the home is.** A small flat in a busy centre can cost three times per sq ft of a larger house outside town.

## How to use it

1. Pick square feet or square metres.
2. Type the price and floor area of the first home.
3. Type what you think its garage, big lot or finished basement is worth in "take off for extras".
4. Type a second listing in Home B for a head-to-head percentage.
5. Add a monthly rent if the home is rented out, to see rent per sq ft and the rent as a share of the price.
6. Press **Copy result** to share the numbers.

## A worked example

You are choosing between two homes. Home A asks 450,000 for 1,800 sq ft, and you think its garage adds 30,000. Home B asks 520,000 for 2,200 sq ft with no extras to take off.

- Home A: (450,000 - 30,000) / 1,800 = **233.33 per sq ft** (2,512 per m²).
- Home B: 520,000 / 2,200 = **236.36 per sq ft**.
- A is (233.33 - 236.36) / 236.36 = **1.3% cheaper** per sq ft.

If Home A rents for 2,400 a month, rent is 28,800 a year: **16.00 per sq ft**, **6.4%** of the 450,000 price, and the price is **15.6 years** of rent. That gross yield ignores tax, repairs and empty months.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/price-per-square-foot.ts`, function `perArea()`) in Node: 233.33, 2,511.58 per m², 236.36, 16.00, 6.4% and 15.625. The chart asks the same function what 420,000 costs per sq ft as the area changes.

<!-- fig:area -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 1,800 sq ft a 420,000 home costs 233.33 per sq ft; at 2,200 sq ft a 520,000 home costs 236.36." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Same price, more space: cost per sq ft</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Same price, more space: cost per sq ft</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="102.4" y2="102.4" style="stroke:var(--line)"/><text x="52" y="106.4" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">2.5e+3</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Floor area (sq ft)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Price per sq ft</text><path d="M58 94.9L106.8 121.1L155.6 139.8L204.4 153.8L253.2 164.7L302 173.4L350.8 180.6L399.6 186.5L448.4 191.6L497.2 195.9L546 199.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 57.5L106.8 89.9L155.6 113.1L204.4 130.4L253.2 143.9L302 154.7L350.8 163.6L399.6 170.9L448.4 177.2L497.2 182.5L546 187.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">420,000 home (Home A after the garage)</text><line x1="357.6" x2="369.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="373.6" y="40" style="fill:var(--muted)">520,000 home (Home B)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From perArea() in the price per square foot tool. For a fixed price the cost per sq ft falls as the area grows, so two listings are only comparable at similar sizes. The worked example sits at 1,800 sq ft (233.33) and 2,200 sq ft (236.36).</figcaption></figure>
<!-- /fig:area -->

## Where it is used

- **Buyers** shortlist listings and spot ones that look cheap or dear for their size.
- **Investors** compare rent per sq ft and the price-to-rent ratio across properties.
- **Appraisers and agents** use sales of similar homes nearby ("comps") to suggest a price.
- **Builders** compare the cost per sq ft of a build against buying existing.

## Common mistakes

- **Comparing different measurements.** Ask whether the area includes the garage or basement, and use the same rule for each home.
- **Ignoring the lot.** A home on a large lot will look expensive per sq ft; take off a fair value for the extra land.
- **Comparing across areas.** Use homes in the same neighbourhood and of similar age.
- **Treating the number as the deal.** Condition, layout and noise matter. It is a filter, not a verdict.

## Questions people ask

**What is a good price per square foot?** There is no universal number. It depends on the town, the year and the type of home, so compare nearby sales.

**Should I use gross or net area?** Use whatever the listing states, but make sure both homes use the same rule.

**Does a lower number mean a better investment?** Not by itself. Rent, costs and growth matter more; use the [[rent-vs-buy]] tool for the long view.
