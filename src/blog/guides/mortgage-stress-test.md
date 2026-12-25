---
title: "Why Canadian lenders test you at a higher rate, and what GDS and TDS mean"
seoTitle: "Why Canada tests your mortgage at a higher rate"
summary: "What the mortgage stress test is for, how GDS and TDS are counted, why the qualifying rate has a 5.25% floor, and how the limits cap the mortgage you can get."
tools: [mortgage-stress-test, mortgage-calculator, debt-to-income, land-transfer-tax-calculator]
updated: 2026-12-08
sources:
  - "Minimum qualifying rate: the greater of the contract rate plus 2% or 5.25%: OSFI, https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages (page modified 2026-01-29, checked 2026-12-08)"
  - "GDS 39%, TDS 44% and what each includes: CMHC, Calculating GDS and TDS, https://www.cmhc-schl.gc.ca/en/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/calculating-gds-tds (checked 2026-12-08)"
  - "Lenders can set stricter limits of their own. Mortgage insurance premiums are not included. Check the official source."
---

When you ask a Canadian bank for a mortgage, it does not only ask whether you can afford the rate on offer. It asks whether you could still pay if rates rose. This article explains why that "stress test" exists, how the two ratios behind it are worked out, and what they mean for the size of loan you can get. It is general education, not financial advice. To try your own numbers, open the [[mortgage-stress-test]] tool; to see the payment on a loan, use the [[mortgage-calculator]]; and to look at debts on their own, try [[debt-to-income]].

## What it is

Mortgage rates in Canada are usually fixed for a term of one to ten years, and then they reset. A borrower who barely affords today's payment may struggle at the next renewal. Regulators therefore require a buffer. For federally regulated lenders, the minimum qualifying rate is **the greater of your contract rate plus 2 percentage points, or 5.25%**. CMHC applies the same rate to insured mortgages. You still pay your contract rate; the higher rate is only used to decide whether you qualify.

Two ratios are then checked against your gross (before-tax) income:

- **GDS**, gross debt service, is your housing cost divided by income. Housing cost is mortgage principal and interest at the qualifying rate, property tax, heating, and half of any condo fees. The limit is **39%**.
- **TDS**, total debt service, adds every other debt payment, such as car loans, credit cards and lines of credit. The limit is **44%**.

In symbols, with M the monthly income, H the monthly housing cost other than the mortgage and D other monthly debts: the mortgage payment may be at most 0.39 M - H and at most 0.44 M - H - D. Whichever is smaller sets your limit. That payment, converted to a loan at the qualifying rate over the amortisation, is the largest mortgage. Canadian mortgages compound twice a year, so the monthly rate is (1 + r/2)^(1/6) - 1.

## How to use it

1. Gather your yearly household income before tax, your monthly debt minimums, and estimates of property tax, heating and condo fees.
2. Enter the contract rate you were offered, the amortisation and your down payment.
3. Read the largest mortgage and the price it supports.
4. Enter a specific home price to see its GDS and TDS and whether it passes.
5. Change the rate to see how a better or worse offer moves the limit.

## A worked example

A couple earns $120,000 together, pays $500 a month toward debts, and expects $350 of property tax and $120 of heating, with $100,000 down and a 4.5% rate over 25 years. The qualifying rate is 4.5% + 2% = **6.5%**, above the 5.25% floor. Monthly income is $10,000, so GDS allows 0.39 x $10,000 - $470 = **$3,430** for the mortgage, and TDS allows 0.44 x $10,000 - $470 - $500 = **$3,430** as well. At 6.5% over 25 years that payment supports a loan of **$512,074.98**, so a home near **$612,074.98**. At the real 4.5% rate the payment is only **$2,834.20**, about $596 below the test payment.

A $700,000 home needs a $600,000 loan, a test payment of $4,018.94 and ratios of 44.9% GDS and 49.9% TDS. It fails both limits.

## Checked with the tools

Every number above was run through the tool's own maths (`src/lib/money/mortgage-stress-test.ts`) in Node 22: `stress()` for the qualifying rate, the payment room and the loan, and `checkHome()` for the $700,000 home. The chart reruns `stress()` for contract rates from 2% to 8%, once with the test and once with the rate and floor set to zero. Below 3.25% the 5.25% floor applies, so the tested line is flat. Above it, the test costs about the same share of the loan at each rate.

<!-- fig:rate -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For income of $120,000 the largest mortgage at a 4.5 % contract rate is $512.1k with the test and $619.7k without it; at 2 % the test is the 5.25 % floor, giving $575.6k against $810k." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Largest mortgage by contract rate</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Largest mortgage by contract rate</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="207.1" y2="207.1" style="stroke:var(--line)"/><text x="52" y="211.1" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="162.2" y2="162.2" style="stroke:var(--line)"/><text x="52" y="166.2" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">2 %</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">3 %</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4 %</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">5 %</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">6 %</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">7 %</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">8 %</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Contract rate</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Largest mortgage ($ thousands)</text><path d="M58 122.8L98.7 122.8L139.3 122.8L180 125.9L220.7 131.7L261.3 137.1L302 142.1L342.7 146.8L383.3 151.1L424 155.2L464.7 159L505.3 162.6L546 165.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 70.2L98.7 80.1L139.3 89.3L180 97.8L220.7 105.6L261.3 112.9L302 119.6L342.7 125.9L383.3 131.7L424 137.1L464.7 142.1L505.3 146.8L546 151.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">With the stress test</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="244" y="40" style="fill:var(--muted)">Without it</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Largest mortgage for the worked example (income $120,000, $500 of debts, $470 a month of tax and heat, 25 years) at contract rates from 2 % to 8 %, from stress() in the stress test tool. The solid line qualifies you at the greater of the rate plus 2 % or 5.25 %, so it is flat below 3.25 % where the floor applies. The dashed line tests the same limits at the contract rate itself. Limits and rules can change: check the official source.</figcaption></figure>
<!-- /fig:rate -->

## Where it is used

- **Before house hunting.** Set a price ceiling that a lender will accept, so you do not fall in love with a home you cannot finance.
- **Renewal or switching.** A new lender often tests you again, so see whether you would still qualify.
- **Choosing the amortisation.** A 30-year amortisation lowers the test payment and raises the limit, at the price of more interest over time.
- **Paying off debts first.** A car loan counts in TDS, so clearing it can raise the mortgage you qualify for.

## Common mistakes

- **Using the contract rate for the test.** The lender uses the higher rate, so your limit is lower than a simple payment calculation suggests.
- **Forgetting property tax and heat.** They count in both ratios and can shave tens of thousands off the limit.
- **Counting full condo fees.** Only half counts, but your own budget should still include all of it.
- **Treating the limit as a target.** Being allowed to borrow the maximum does not mean it fits your budget.
- **Ignoring mortgage insurance.** With less than 20% down the premium is added to the loan, which this test does not include.

## Questions people ask

**Does the rule change?** The regulator reviews the minimum qualifying rate at least once a year. Check the official source for today's figure.

**Do I need the stress test if I put 20% or more down?** Federally regulated lenders apply it to uninsured mortgages too. Some other lenders use their own rules, so ask.

**Why a floor of 5.25%?** It stops the buffer shrinking to almost nothing when rates are low.
