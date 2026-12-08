---
title: "How the Registered Disability Savings Plan grant and bond work, and why income matters"
seoTitle: "How the RDSP grant and bond work in 2026"
summary: "What the RDSP matching grant and income-tested bond pay by family income in 2026, the lifetime limits, the age 49 cut-off and the 10-year repayment rule."
tools: [rdsp-calculator, resp-calculator, rrsp-tfsa, retirement-planner]
updated: 2026-12-08
sources:
  - "Grant, bond, thresholds, limits and carry-forward: Canada.ca, How much you could get in grants and bonds, https://www.canada.ca/en/employment-social-development/programs/disability/savings/how-much.html (checked 2026-12-08)"
  - "2026 thresholds: Service Canada Notice 577, https://www.canada.ca/en/employment-social-development/programs/disability/savings/issuers/bulletins/notice-2025-577.html (checked 2026-12-08)"
  - "Bond formula and age 49: Canada.ca InfoCapsule 8, https://www.canada.ca/en/employment-social-development/programs/disability/savings/issuers/infocapsules/disability-savings-bond.html (checked 2026-12-08)"
  - "10-year repayment rule: CRA, https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/registered-disability-savings-plan-rdsp/canada-disability-savings-grant-canada-disability-savings-bond.html (checked 2026-12-08)"
  - "How carry-forward years are used is simplified in the tool. Check the official source."
---

The Registered Disability Savings Plan is one of the most generous savings plans in Canada, because the government adds money to it. This guide explains how the grant and the bond are worked out, why family income changes the answer, and what the 10-year rule means if you take money out early. It is general education, not financial or tax advice. To see the education version of the same idea, try the [[resp-calculator]]; for other registered accounts, the [[rrsp-tfsa]] tool; and for a long view, the [[retirement-planner]].

## What it is

An RDSP is for a person who qualifies for the Disability Tax Credit. Two government payments can go in:

- The **Canada Disability Savings Grant**, a match on what is put in. If family net income is $117,045 or less, it is 300% of the first $500 and 200% of the next $1,000, so $1,500 of savings earns $3,500. Above that income it is 100% of the first $1,000.
- The **Canada Disability Savings Bond**, which needs no contribution. It is $1,000 a year at family net income of $38,237 or less, nil at $58,523 or more, and in between it is $1,000 x (58,523 - income) / (58,523 - 38,237).

Limits: $3,500 of grant and $1,000 of bond a year, $70,000 and $20,000 for life, with up to 10 years of unused amounts carried forward. Both are paid until the end of the year the person turns 49. Family income is taken from the tax return two years earlier: the parents' while the person is 18 or under, the person's own (and spouse's) from 19.

## How to use it

1. Enter the person's age and the family net income used for this year.
2. Enter what you will put in each year and the age to stop.
3. Pick a return, and add catch-up years if the plan was opened late.
4. Read the balance at 60 and the split between you, the government and growth.
5. To test the repayment rule, enter a withdrawal and its age.

## A worked example

A 20-year-old has family net income of $50,000. The family puts in $1,500 a year until age 49, and the plan grows 4% a year. In the first year the grant is $3,500 (3 x $500 + 2 x $1,000). The bond is $1,000 x (58,523 - 50,000) / 20,286 = **$420.14**. By 60 the plan is about **$400,976.90**: $43,500 from the family, **$70,000** of grants (the lifetime limit is reached), **$12,604.26** of bonds and **$274,872.64** of growth.

The 10-year rule matters for early withdrawals: for each $1 taken out, $3 of grants and bonds paid in the previous 10 years must be repaid, up to the total. Taking $1,000 out when $8,000 was paid in over the past 10 years repays $3,000.

## Checked with the tools

The numbers above come from the tool's own maths (`src/lib/money/rdsp-calculator.ts`), run in Node 22: `rdsp()` for the 40-year projection and `holdback()` for the repayment rule. The chart reruns `grantOn()` and `bondFactor()` for family incomes from $0 to $160,000 when $1,500 is put in. The grant is flat until $117,045, then falls to $1,000, while the bond slides down between $38,237 and $58,523.

<!-- fig:income -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With $1,500 put in, the grant is $3500 up to $117,045 of family income and $1,000 above it; the bond is $1000 at low income and nil from $58,523." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Grant and bond in one year by family income</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Grant and bond in one year by family income</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">$0k</text><line x1="210.5" x2="210.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="210.5" y="269" text-anchor="middle" style="fill:var(--muted)">$50k</text><line x1="363" x2="363" y1="252" y2="256" style="stroke:var(--muted)"/><text x="363" y="269" text-anchor="middle" style="fill:var(--muted)">$100k</text><line x1="515.5" x2="515.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="515.5" y="269" text-anchor="middle" style="fill:var(--muted)">$150k</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Family net income</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Paid in one year ($)</text><line x1="415" x2="415" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="419" y="62" text-anchor="start" style="fill:var(--muted)">$117,045</text><path d="M58 70.2L73.3 70.2L88.5 70.2L103.8 70.2L119 70.2L134.3 70.2L149.5 70.2L164.8 70.2L180 73.7L195.3 83.7L210.5 93.6L225.8 103.6L241 110.6L256.3 110.6L271.5 110.6L286.8 110.6L302 110.6L317.3 110.6L332.5 110.6L347.8 110.6L363 110.6L378.3 110.6L393.5 110.6L408.8 110.6L424 211.6L439.3 211.6L454.5 211.6L469.8 211.6L485 211.6L500.3 211.6L515.5 211.6L530.8 211.6L546 211.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 110.6L73.3 110.6L88.5 110.6L103.8 110.6L119 110.6L134.3 110.6L149.5 110.6L164.8 110.6L180 110.6L195.3 110.6L210.5 110.6L225.8 110.6L241 110.6L256.3 110.6L271.5 110.6L286.8 110.6L302 110.6L317.3 110.6L332.5 110.6L347.8 110.6L363 110.6L378.3 110.6L393.5 110.6L408.8 110.6L424 211.6L439.3 211.6L454.5 211.6L469.8 211.6L485 211.6L500.3 211.6L515.5 211.6L530.8 211.6L546 211.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Grant plus bond</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="208" y="40" style="fill:var(--muted)">Grant only</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Grant and bond paid in one year when $1,500 is put in, for family net incomes from $0 to $160,000, from grantOn() and bondFactor() in the RDSP calculator, using the 2026 thresholds. The bond slides down between $38,237 and $58,523; the grant drops at $117,045. Check the official source for later years.</figcaption></figure>
<!-- /fig:income -->

## Where it is used

- **Parents of a child with a disability.** The plan can start in childhood, so the bond and the grant run for decades.
- **Adults with a disability.** From 19 only the person's own income counts, which can raise the grant and bond.
- **Late starters.** Unused years can be claimed after opening, so a plan opened at 30 can still collect some earlier room.

## Common mistakes

- **Stopping at $1,500 a year without knowing why.** That is the amount that earns the full $3,500 at lower family incomes. Putting in more does not earn more grant.
- **Assuming the grant is unlimited.** The $70,000 lifetime limit is reached after 20 years at the full rate.
- **Forgetting the 10-year rule.** Withdrawals within 10 years of a grant can trigger repayment.
- **Using this year's income.** The test uses the tax return from two years before.
- **Treating a projection as a promise.** The return is a guess.

## Questions people ask

**Does the bond depend on what I put in?** No. It is paid based on family income alone.

**What happens at 49?** New grants and bonds stop after that year, though the plan keeps growing.

**Where do I find my own numbers?** Your plan statements and your Service Canada account show what has been paid. Check the official source.
