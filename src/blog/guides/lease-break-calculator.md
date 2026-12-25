---
title: "How much does it cost to break a lease? Four ways out compared"
seoTitle: "What does it cost to break a lease?"
summary: "What breaking a lease really costs: leaving fees, re-letting, subletting or paying to the end, with a worked example and a chart by months left."
tools: [lease-break-calculator, rent-compare, moving-checklist]
updated: 2026-12-25
sources:
  - "Plain arithmetic on example numbers. Fees, notice and a landlord's duty to look for a new tenant differ by place: check the official source where you live."
---

A new job, a break-up or a cheaper flat can leave you with months of rent on a home you no longer want. The cost of leaving is rarely one number. It depends on which exit you take and how many months are left. This guide explains the four usual exits and when each one wins. Put your own lease into the [[lease-break-calculator|lease break calculator]], check that the new home is really cheaper with [[rent-compare]], and plan the day itself with the [[moving-checklist]].

## What it is

A lease is a promise to pay rent for a fixed time. Leaving early does not cancel the promise. It has to be bought out, passed on or shared.

- **Paying to the end** costs rent × months left. You keep the keys, so it is also the price of doing nothing.
- **A leaving fee** (also called a break clause or early termination fee) is a price written into the lease, often with a notice period you pay for as well. Cost = notice months × rent + fee.
- **Re-letting** means you go and the landlord finds someone new. You may owe rent for the empty time and a re-letting charge. Cost = empty months × rent + charge.
- **Subletting or assigning** means you bring the new person. Cost = rent to the end − what they pay + your set-up costs.

Two of these grow with the months left and two mostly do not. A fee costs the same in March as in September, while paying to the end falls every month you wait. That is why there is no general answer to "is it worth it?", only an answer for today.

## How to use it

1. Find the end date and count the whole months of rent still to pay.
2. Read the lease for words such as "early termination", "break", "assign" and "sublet".
3. Enter the fee and the notice you must pay for.
4. Ask how fast similar homes nearby are let, and use that for the empty months.
5. If a subtenant is allowed, enter a rent you would really get.
6. Compare the four totals, then change the empty months by one to see if the order holds.

## A worked example

Rent is $1,500 with 5 months left. The lease has a fee of $1,500 plus 2 months of notice. The landlord charges $750 to re-let and homes nearby sit empty for about 6 weeks. A friend of a friend would pay $1,400 from next month, and a new agreement costs $200.

- Pay to the end: 5 × 1,500 = $7,500.
- Leaving fee: 2 × 1,500 + 1,500 = $4,500.
- Re-let: 1.5 × 1,500 + 750 = $3,000.
- Sublet: 7,500 − 4 × 1,400 + 200 = $2,100.

Subletting saves $5,400 compared with paying to the end. Re-letting costs $900 more, but there is no subtenant to worry about. It beats the fee as long as the home is empty for less than (4,500 − 750) ÷ 1,500 = 2.5 months.

## Checked with the tools

These totals came from `leaseBreak()` in `src/lib/everyday/lease-break-calculator.ts`, which the page runs. The chart repeats the same lease with 1 to 12 months left.

<!-- fig:months -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Paying to the end rises by 1,500 a month to 18,000. The leaving fee levels off at 4,500, re-letting at 3,000 and subletting rises slowly to 2,800." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cost of each way out by months left</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cost of each way out by months left</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="210.3" y2="210.3" style="stroke:var(--line)"/><text x="52" y="214.3" text-anchor="end" style="fill:var(--muted)">5,000</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--line)"/><text x="52" y="152.7" text-anchor="end" style="fill:var(--muted)">10,000</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">15,000</text><line x1="102.4" x2="102.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="102.4" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="191.1" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="279.8" x2="279.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="279.8" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="368.5" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="457.3" x2="457.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="457.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Months left on the lease</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost ($)</text><path d="M58 253.5L102.4 235L146.7 216.5L191.1 198L235.5 179.5L279.8 161L324.2 142.5L368.5 124L412.9 105.5L457.3 87L501.6 68.5L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 235L102.4 216.5L146.7 216.5L191.1 216.5L235.5 216.5L279.8 216.5L324.2 216.5L368.5 216.5L412.9 216.5L457.3 216.5L501.6 216.5L546 216.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 244.3L102.4 235L146.7 235L191.1 235L235.5 235L279.8 235L324.2 235L368.5 235L412.9 235L457.3 235L501.6 235L546 235" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 251L102.4 249.8L146.7 248.6L191.1 247.3L235.5 246.1L279.8 244.9L324.2 243.6L368.5 242.4L412.9 241.2L457.3 239.9L501.6 238.7L546 237.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Pay to the end</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Leaving fee</text><line x1="290" x2="302" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="306" y="40" style="fill:var(--muted)">Re-let</text><line x1="359.2" x2="371.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="375.2" y="40" style="fill:var(--muted)">Sublet</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>leaseBreak() in src/lib/everyday/lease-break-calculator.ts for the lease in this guide, with 1 to 12 months left.</figcaption></figure>
<!-- /fig:months -->

With one month left, simply paying the rent is cheapest at $1,500. With two or more, the sublet wins in this example. The fee only catches up with paying to the end at 3 months, and at 12 months it saves $13,500. If you are close to the end, do nothing; if you are far from it, act early.

## Where it is used

- **Moving for work**: some employers pay relocation costs, and a clear total makes that easier to ask for.
- **Buying a home**: add the lease cost to the closing costs before you pick a date.
- **Students** leaving after the spring term with summer months still on the lease.
- **Small businesses** leaving a shop or studio, where the same four exits exist with bigger numbers.

## Common mistakes

- **Counting the deposit as payment.** It is your money, but it may be held for damage too. Treat it separately.
- **Leaving without anything in writing.** Get the end date and the total in an email before you hand back keys.
- **Assuming the subtenant takes over your duty.** With a sublet you often stay responsible. With an assignment you may not.
- **Forgetting the overlap.** Two rents in the same month are part of the cost of moving.

## Questions people ask

**Can I leave without paying anything?** Sometimes. Some places protect people leaving unsafe homes, domestic violence or for military service. Look up the official rules before you pay a fee.

**Will it hurt my credit or references?** Unpaid rent can. A settled exit in writing usually does not, so ask for a letter that says nothing is owed.

**Is it cheaper to wait?** Each month you wait costs a full month's rent, so waiting only helps when the end is near.
