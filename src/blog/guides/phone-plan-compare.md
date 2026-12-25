---
title: "What does a phone plan really cost over the whole contract?"
seoTitle: "What a phone plan really costs over a contract"
summary: "How to find the true cost of a mobile plan: fees, phone payments, up-front costs, extra data and tax over the same months, and why low fees can cost more."
tools: [phone-plan-compare, data-usage-calculator, subscription-tracker, budget-calculator]
updated: 2026-12-08
sources:
  - "Standard arithmetic, no outside rates. Every plan and price in this guide is made up and names no company; check each real offer's terms (the official source) for price rises and fees."
---

Phone offers are built to be compared on the one number that looks best: the monthly fee. The real cost is spread across that fee, the phone payments, anything paid at the start, extra data and tax. This guide shows how to put them on the same footing. To compare your own offers side by side, use the [[phone-plan-compare]] tool; to find how much data you really need, the [[data-usage-calculator]]; and to keep track of the plan you choose, the [[subscription-tracker]].

## What it is

The fair way to compare plans is the total cost of ownership over the same number of months. For each plan:

total = (monthly fee × months) + (extra data a month × months) + (phone payment × months paid) + up-front costs + one-time fees, then tax on top

- **Months** must be the same for every plan, or longer contracts look worse just because they are longer. Use the longest contract, or 24.
- **Extra data a month** = GB you use above the allowance × price per extra GB. A plan with too little data can cost more than one with plenty.
- **Up-front costs** include buying the phone outright if one plan is SIM-only. Without it you are comparing a phone plus a plan against a plan alone.
- **Tax**: in some places prices are shown before tax, in others after. Add it only where it is not already in.

Dividing the total by the months gives the true cost a month. Dividing the monthly service cost by the GB you use gives the cost per GB you actually use, which is fairer than cost per GB of allowance when the allowance is far more than you need.

## How to use it

1. Check the last few months of data use in your phone's settings, and pick the months to compare.
2. For each offer, write down the monthly fee, data, extra-data price, phone payments, up-front price and activation fee from the offer's terms.
3. Type them into the tool as separate plans, with the tax rate (0 if prices include tax).
4. Read the totals, the difference to the cheapest, and any warning that a plan is short of your data.
5. Try a second length (12 or 36 months) to see if the answer changes.

## A worked example

Two made-up offers for the same phone, with 12 GB used a month and prices including tax:

- **Bundle**: 50 a month for 20 GB, phone at 35 a month for 24 months, 40 activation.
- **SIM-only**: 25 a month for 15 GB, and the phone bought outright for 800.

Over 24 months, the bundle is 50 × 24 + 35 × 24 + 40 = 2,080, or 86.67 a month. SIM-only is 25 × 24 + 800 = 1,400, or 58.33 a month. SIM-only saves 680.

Over 12 months the order flips: the bundle has cost 1,060 and SIM-only 1,100, because the phone was paid at the start. If you change plans often, that matters. Over 36 months, once the bundle's phone is paid off, it is 2,680 against 1,700.

## Checked with the tools

The example was run through `planCost()` in `src/lib/everyday/phone-plan-compare.ts` in Node: 1,060 and 1,100 at 12 months, 2,080 and 1,400 at 24 months (86.67 and 58.33 a month), and 2,680 and 1,700 at 36 months. The tool's own test checks its page example (Plan A 2,090.50 with 13% tax).

The chart draws the running total for both plans from month 1 to 36. The lines cross at about 13 months, where 40 + 85 × months equals 800 + 25 × months.

<!-- fig:total -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The SIM-only line starts at 825 because the phone is paid up front, then rises slowly. The bundle starts low and rises at 85 a month until the phone is paid off at 24 months. They cross at about 13 months; at 24 months the bundle is 2,080 and SIM-only 1,400." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Total paid, month by month</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Total paid, month by month</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">36</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Months</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total paid</text><path d="M71.6 262.8L85.1 256.5L98.7 250.2L112.2 243.9L125.8 237.6L139.3 231.3L152.9 225L166.4 218.7L180 212.4L193.6 206.1L207.1 199.9L220.7 193.6L234.2 187.3L247.8 181L261.3 174.7L274.9 168.4L288.4 162.1L302 155.8L315.6 149.5L329.1 143.2L342.7 137L356.2 130.7L369.8 124.4L383.3 118.1L396.9 114.4L410.4 110.7L424 107L437.6 103.3L451.1 99.6L464.7 95.9L478.2 92.2L491.8 88.5L505.3 84.8L518.9 81.1L532.4 77.4L546 73.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M71.6 211L85.1 209.1L98.7 207.3L112.2 205.4L125.8 203.6L139.3 201.7L152.9 199.9L166.4 198L180 196.1L193.6 194.3L207.1 192.5L220.7 190.6L234.2 188.8L247.8 186.9L261.3 185.1L274.9 183.2L288.4 181.4L302 179.5L315.6 177.7L329.1 175.8L342.7 174L356.2 172.1L369.8 170.3L383.3 168.4L396.9 166.6L410.4 164.7L424 162.9L437.6 161L451.1 159.2L464.7 157.3L478.2 155.5L491.8 153.6L505.3 151.8L518.9 149.9L532.4 148.1L546 146.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Bundle</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">SIM-only</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Totals from planCost() in src/lib/everyday/phone-plan-compare.ts for two made-up plans, tax left at 0. No real company or price.</figcaption></figure>
<!-- /fig:total -->

## Where it is used

- **Choosing a new phone**: bundle versus buying outright plus SIM-only.
- **Renewing a contract**: comparing the renewal offer with switching.
- **Family plans**: adding lines and comparing totals, not per-line prices.
- **Business phones**: costing a set of lines over a fixed period.
- **Budgeting**: the monthly figure goes into your [[budget-calculator]].

## Common mistakes

- **Comparing monthly fees only.** Add the phone and fees over the same months.
- **Forgetting what happens after the phone is paid off.** Some plans keep charging the same fee; check and switch if so.
- **Buying data you never use.** Use your real usage, not a guess.
- **Ignoring price rises.** Many contracts allow yearly rises; use the average fee you expect.

## Questions people ask

**Is unlimited data worth it?** Only if your use is near or above the limited plans, or the price gap is small.

**Should I count the phone's resale value?** You can, by taking the expected resale price off the up-front cost of the plan that lets you keep the phone free and clear.

**Does a longer contract save money?** Sometimes, but it locks you in; compare over the same months.
