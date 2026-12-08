---
title: "How a home equity line of credit limit is worked out"
summary: "Why lenders cap a HELOC by loan-to-value, how Canada's 65% and combined limits differ from typical US rules, and what the interest-only payment hides."
tools: [heloc-calculator, mortgage-calculator, refinance-calculator, home-loan-prepayment-calculator]
updated: 2026-12-08
sources:
  - "Financial Consumer Agency of Canada, Home equity line of credit page (canada.ca, opened 2026-12-08): up to 65% of the home's value; more than 35% equity for a stand-alone HELOC, 20% when combined with a mortgage. Check the official source."
  - "Consumer Financial Protection Bureau, What is a HELOC (consumerfinance.gov, opened 2026-12-08): draw and repayment periods; no borrowing cap stated. The 80% to 85% US figures are typical lender practice, not confirmed from an official page."
---

A HELOC is a credit line secured on your home, and its limit is not a free choice by you or the bank: it comes from a few percentages. This article explains them. The [[heloc-calculator]] applies them to your numbers, the [[mortgage-calculator]] works out the mortgage that comes first, and the [[refinance-calculator]] helps you decide between a HELOC and replacing the whole loan.

## What it is

Your **equity** is the home's value minus what you owe on it. A lender lets you borrow only part of the equity, because the home could sell for less than its value and the lender wants a cushion. The cushion is set with **loan-to-value (LTV)** limits.

**Combined LTV (CLTV)** counts everything secured on the home: (mortgage + HELOC) ÷ value. If the maximum is 80%, the room for the HELOC is value × 80% − mortgage.

**Canada** adds a second cap. The Financial Consumer Agency of Canada says you may borrow up to 65% of the value of your home with a HELOC, and asks for more than 35% equity for a stand-alone line and 20% when it is combined with a mortgage. So the limit is the smaller of: value × 65%, and value × 80% − mortgage. The 80% is the equity-of-20% rule; the page does not state "80%" in words.

**In the United States** the borrowing cap is set by each lender, commonly 80% to 85% combined, so the tool lets you choose.

During the **draw period** you can borrow and repay freely, often paying only interest. After it, the **repayment period** begins and the balance is paid down, so the payment jumps. The rate is usually variable.

## How to use it

1. Pick a starting rule (US 80%, US 85%, Canada, or your own).
2. Type the home value and mortgage balance.
3. Type the amount you plan to draw, or leave it blank for the full limit.
4. Type the rate and repayment years.
5. Read the limit, which cap applied, and the two payments.

## A worked example

A home worth 600,000 with a 300,000 mortgage and an 80% limit: 600,000 × 0.80 = 480,000, minus 300,000 = **180,000**. Drawing 50,000 at 8% is 50,000 × 0.08 ÷ 12 = **333.33** a month interest-only. Repaying 50,000 over 20 years costs **418.22**. Drawing the whole 180,000 interest-only is **1,200** a month, and repaying it over 20 years is **1,505.59**.

In Canada, an 800,000 home with a 100,000 mortgage has 640,000 − 100,000 = 540,000 of combined room, but 65% × 800,000 = 520,000, so the **520,000** cap applies. With a 600,000 home, the same mortgage gives 380,000 combined room and the combined limit applies, below the 390,000 cap.

## Checked with the tools

The numbers above were run through `src/lib/everyday/heloc-calculator.ts` (function `heloc()`) in Node. The chart varies the mortgage balance on a 600,000 home and plots the limit under the US 80% rule and the Canadian rule.

<!-- fig:limit -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With no mortgage the Canadian limit is 390000 against 480000 for an 80% rule; the lines meet at a mortgage of 90,000 and then fall together to 0 at 480,000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>HELOC limit on a 600,000 home</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">HELOC limit on a 600,000 home</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0k</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">100k</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">200k</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">300k</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">400k</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">500k</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0k</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">100k</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">200k</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">300k</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">400k</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">500k</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">600k</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Mortgage balance</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">HELOC limit</text><path d="M58 58.5L98.7 79.7L139.3 100.9L180 122.1L220.7 143.3L261.3 164.5L302 185.7L342.7 206.9L383.3 228.1L424 249.3L464.7 262L505.3 262L546 262" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 96.6L98.7 96.6L139.3 100.9L180 122.1L220.7 143.3L261.3 164.5L302 185.7L342.7 206.9L383.3 228.1L424 249.3L464.7 262L505.3 262L546 262" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">US style: 80% combined</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="258.4" y="40" style="fill:var(--muted)">Canada: 65% cap, 80% combined</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From heloc() in the HELOC calculator. The limit is the smaller of the 65% cap (390,000 here, Canada only) and 80% of value minus the mortgage. Above a 90,000 mortgage both rules give the same answer.</figcaption></figure>
<!-- /fig:limit -->

## Where it is used

- **Renovations** paid out over months, borrowing only what is spent.
- **Emergency cushions** kept unused until needed.
- **Bridging** between buying and selling a home.

## Common mistakes

- **Treating the limit as a target.** You only pay interest on what you draw; the rest is available, not owed.
- **Ignoring rate rises.** A variable rate can raise the payment.
- **Forgetting the repayment jump.** When the draw period ends, the payment can rise a lot.
- **Using the HELOC for spending that does not build value.** The home is the security.

## Questions people ask

**Does a HELOC affect my mortgage?** It sits behind it; the combined total is what the lender limits.

**Is the tool's number what I will get?** No. Income, credit and the lender's valuation also count.

**What if my home value falls?** The lender can lower or freeze the limit.
