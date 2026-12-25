---
title: "Is it worth going back to work after paying for childcare?"
seoTitle: "Is work worth it after paying for childcare?"
summary: "How to compare daycare, a nanny and staying home over a full year, why the second child changes the answer, and what the sum leaves out."
tools: [childcare-cost-calculator, budget-calculator, school-fee-planner]
updated: 2026-12-25
sources:
  - "Plain arithmetic on made-up prices. The nanny example adds 9% for employer taxes and insurance. Real rates, credits and subsidies depend on your country and income: check the official source."
---

When the daycare fee arrives, many parents hold it next to one pay slip and ask why they are working at all. The comparison is natural and usually not quite fair. This guide shows how to put the choices on the same footing and what money cannot answer. Enter your own family in the [[childcare-cost-calculator|childcare cost calculator]], see how the result fits the month in the [[budget-calculator]], and look ahead with the [[school-fee-planner]].

## What it is

Three choices cost money in three different ways.

- **Daycare or nursery** charges per child, often with a small discount for brothers and sisters. The cost grows with each child.
- **A nanny** charges per hour, whatever the number of children, give or take. You are also an employer, so taxes and insurance come on top.
- **A parent at home** has no bill. The cost is what the family no longer receives: take-home pay, pension payments and benefits. Against that, travel, lunches and other costs of working disappear.

To compare them, turn each one into a yearly net cost:

net cost = what you pay or give up − credits, subsidies and savings

Use **take-home pay**, not salary. Tax would have been taken off anyway. And compare the family's whole position, not one parent's pay with the fee. Childcare is a cost of the household and lets both parents work.

If the net cost of daycare is less than the net cost of staying home, the family has more money when both work. The gap between the two is what work really adds this year.

## How to use it

1. Find the weekly fee and the number of weeks you must pay for, including holidays.
2. Ask about discounts for a second child and for part-time places.
3. Get a real hourly rate for a nanny in your area, and the employer costs from the official site.
4. Take the monthly pay from your bank account and multiply by 12.
5. Look up credits and subsidies for each choice.
6. Compare the three yearly numbers, then repeat with the year after next in mind.

## A worked example

A family with one child needs 50 weeks of care. Daycare is $340 a week, with 15% off for later children. A nanny is $21 an hour for 38 hours, plus 9%. Credits for paid care come to $2,500 a year. The parent who might stay home brings home $44,000 with $4,000 of pension and benefits, and spends $5,000 a year on getting to work and being there.

- Daycare: 340 × 50 − 2,500 = $14,500.
- Nanny: 21 × 38 × 50 × 1.09 − 2,500 = $40,991.
- Staying home: 44,000 + 4,000 − 5,000 = $43,000.

With one child, working leaves the family $28,500 better off. With two, daycare rises to $28,950 and the gain falls to $14,050. That still looks like a lot, yet spread over 12 months it is $1,171, for a full-time job. Some families find that worth it and some do not. Both answers can be right.

## Checked with the tools

The totals came from `childcare()` in `src/lib/everyday/childcare-cost-calculator.ts`, which runs the page. The chart keeps the same prices and counts from one to four children.

<!-- fig:children -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Daycare rises from 14500 for one child to 57850 for four. A nanny stays at 40991 and a parent at home at 43000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Each extra child changes the picture</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Each extra child changes the picture</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--line)"/><text x="52" y="207.7" text-anchor="end" style="fill:var(--muted)">20,000</text><line x1="58" x2="546" y1="135.4" y2="135.4" style="stroke:var(--line)"/><text x="52" y="139.4" text-anchor="end" style="fill:var(--muted)">40,000</text><line x1="58" x2="546" y1="67.1" y2="67.1" style="stroke:var(--line)"/><text x="52" y="71.1" text-anchor="end" style="fill:var(--muted)">60,000</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">3.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Children in care</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Net cost a year ($)</text><path d="M58 222.5L220.7 173.1L383.3 123.8L546 74.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 132L220.7 132L383.3 132L546 132" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 125.1L220.7 125.1L383.3 125.1L546 125.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Daycare</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Nanny</text><line x1="196.4" x2="208.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="212.4" y="40" style="fill:var(--muted)">Parent at home</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>childcare() in src/lib/everyday/childcare-cost-calculator.ts for the family in this guide with 1 to 4 children.</figcaption></figure>
<!-- /fig:children -->

Only daycare climbs. With three children it costs $43,400, just over both the nanny and the parent at home. With four, a nanny at the same hourly pay is $16,859 cheaper than daycare. Many nannies ask for more with a bigger group, so put in the real rate before you believe the gap.

## Where it is used

- **Parental leave**, before giving a date for coming back.
- **A new baby**, when the second fee arrives and the old plan no longer fits.
- **Going part-time**, with fewer weeks or days of care and less pay given up.
- **Moving city**, where fees and pay change at the same time.

## Common mistakes

- **Taking the fee from one parent's pay.** It belongs to the household.
- **Using the salary before tax.** It makes staying home look far too expensive.
- **Forgetting the weeks you pay when it is closed.** Many places charge for holidays.
- **Looking at one year only.** The most costly years are short. School starts, and pay and pension go on.

## Questions people ask

**What does the sum leave out?** Slower pay rises after a break, a smaller pension, a child's first steps, and how much you like your work. Talk about those separately.

**Can grandparents be a fourth choice?** Yes. Type a low fee for daycare and add travel or meals. Agree on days and holidays early.

**What about one day a week at home?** Reduce the weeks or the fee and the pay given up in the same share, and compare again.
