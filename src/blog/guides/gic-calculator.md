---
title: "How GICs pay interest, and how a GIC ladder works"
summary: "How compounding, simple and paid-out interest change what a Canadian GIC earns, why the posted rate is not the whole story, and how a GIC ladder works."
tools: [gic-calculator, fd-calculator, compound-interest, deposit-compare]
updated: 2026-12-08
sources:
  - "CDIC (cdic.ca home page opened 2026-12-08): coverage is free and automatic at member institutions; the page gave no dollar limit or product list. Check the official source for the current limit and covered products."
  - "Standard arithmetic: A = P (1 + r/n)^(n t), simple interest P (1 + r t). Rates are whatever you type; no live rates."
---

A guaranteed investment certificate (GIC) is a deal with a bank or credit union: you lend it money for a fixed term and it pays you a fixed rate. The headline rate is only half the story, because how the interest is paid changes your result. This article explains the options for anyone comparing GICs. To run your own numbers use the [[gic-calculator]]; for fixed deposits elsewhere try the [[fd-calculator]], and to compare several offers side by side use [[deposit-compare]].

## What it is

A GIC locks your money for a term, often from 3 months to 5 years, in return for a rate that is fixed at purchase. There are three common ways interest is handled.

**Compounding.** Interest is added to the balance, and later interest is earned on it too. With rate r, n compounding periods a year and t years, the maturity value is A = P (1 + r/n)^(n t), where P is the amount you invest. Compounding more often gives a slightly higher yield: 4.5% compounded daily is about 4.60% a year, against exactly 4.5% when compounded once a year.

**Simple interest at maturity.** Interest is not added along the way. You receive P (1 + r t) at the end. It is always a little lower than compounding for terms over a year.

**Paid out.** The interest is sent to you every year (or month) and the principal comes back at maturity. Nothing compounds inside the GIC, but you can spend or invest the payments.

A **ladder** splits one sum into GICs of different lengths, say 1, 2, 3, 4 and 5 years. Each year one matures, so you can spend it or renew it at the longest term at the then-current rate. It balances access to cash against the higher rates often offered on longer terms.

## How to use it

1. Type the amount and the quoted rate.
2. Type the term in years.
3. Choose how the interest is handled, as written in the GIC's terms.
4. Read the maturity value, the interest and the yearly table.
5. For a ladder, type the total and one rate for each term.
6. Compare the blended rate of a ladder with a single long GIC.

## A worked example

You invest $10,000 at 4.5% for 3 years. Compounded yearly, you end with $10,000 x 1.045^3 = $11,411.66, so the interest is $1,411.66. Compounded monthly it is $11,442.48. With simple interest at maturity it is $11,350.00. If the interest is paid out, you receive $450 a year for three years and $10,000 back.

A ladder of $50,000 in five rungs of $10,000 at 3.9, 4.0, 4.1, 4.2 and 4.3% for 1 to 5 years earns $2,050 in the first year, a blended 4.10%.

## Checked with the tools

The numbers above and the chart come from `gic()` in `src/lib/everyday/gic-calculator.ts`, the same code the calculator page runs. The chart asks it for the interest on $10,000 at 4.5% over 1 to 5 years under three rules.

<!-- fig:terms -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="After 5 years, simple interest gives 2250, yearly compounding 2461.82 and daily compounding 2523.05." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Interest on 10,000 at 4.5%</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Interest on 10,000 at 4.5%</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Term (years)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Interest earned</text><path d="M58 219.5L180 187.1L302 154.6L424 122.1L546 89.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 219.5L180 185.6L302 150.2L424 113.1L546 74.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 218.8L180 184.1L302 147.7L424 109.7L546 70" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Simple, paid at maturity</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="272.8" y="40" style="fill:var(--muted)">Compounded yearly</text><line x1="405.2" x2="417.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="421.2" y="40" style="fill:var(--muted)">Compounded daily</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From gic() in the GIC calculator: 10,000 at 4.5%. After 3 years yearly compounding gives 1,411.66 against 1,350.00 for simple interest. The gap widens with every extra year.</figcaption></figure>
<!-- /fig:terms -->

The lines start together and fan out: the longer you hold, the more compounding is worth.

## Where it is used

- **Emergency and short-term savings.** Cashable GICs let you hold money for a known goal, like a down payment in two years.
- **Retirement accounts.** Many people hold GICs inside an RRSP, RRIF or TFSA, where the interest is sheltered from tax.
- **Retirees needing income.** Paid-out GICs create regular cash flow.
- **Businesses and charities.** Ladders match maturities to known bills.

## Common mistakes

- **Comparing a posted rate across different compounding.** Convert to the effective yearly rate first; the calculator shows it.
- **Forgetting terms.** Non-redeemable GICs lock money until maturity. A cashable one often pays a lower rate.
- **Ignoring tax.** Outside a registered account interest is normally taxable, including interest that has only compounded. Check the official source.
- **Assuming every deposit is insured.** Limits, categories and covered products change, so check cdic.ca or your credit union's plan.
- **Putting everything in one term.** A ladder can reduce the regret of locking in just before rates rise.

## Questions people ask

**Is a longer GIC always better?** No. Longer terms often pay more, but you give up access and may miss rises in rates.

**What happens at maturity?** Many institutions renew automatically at the then-current rate, so note the date and decide beforehand.

**Can I lose money in a GIC?** The principal and interest are guaranteed by the issuer, but inflation can erode what the money buys, and insurance has limits. Check the official source.
