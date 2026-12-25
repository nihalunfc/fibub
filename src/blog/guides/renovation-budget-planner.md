---
title: "How much contingency should a renovation budget have?"
seoTitle: "How much contingency for a renovation?"
summary: "How much to keep back for surprises in a renovation, why the cushion should shrink as jobs finish, and how to spot trouble while you can still act."
tools: [renovation-budget-planner, flooring-calculator, paint-calculator, budget-calculator]
updated: 2026-12-25
sources:
  - "Plain arithmetic on example numbers. The 10% to 20% contingency range is a common rule of thumb, not an official figure."
---

Every renovation has a point where a wall is opened and something unexpected is behind it. A contingency is the money you set aside for that moment. This guide explains how much to keep, what to measure it against and when you may safely let it go. You can track your own project with the [[renovation-budget-planner|renovation budget planner]]. The [[flooring-calculator]] and [[paint-calculator]] help with the first estimates of materials.

## What it is

A renovation budget has three kinds of number, and they are not equally solid.

- An **estimate** is your guess before anyone has looked.
- A **quote** is a price somebody has offered for a described job.
- A **payment** is money that has left your account.

A forecast uses the most solid number available for each job: the payment when a job is finished, the quote when there is one, and the estimate when there is nothing better. Add them up and you know where the project is heading today.

The **contingency** covers what none of these can show. The usual advice is 10% to 20%. The lower end suits surface work such as painting. The higher end suits old houses and any job that opens walls, floors or drains.

The part people get wrong is what the percentage applies to. It should be a share of the money **still to be spent**, not of the whole project. A finished floor can no longer surprise you. So the cushion shrinks as jobs close, and what it frees can go to the next job.

room left = budget − forecast − contingency % × money still to pay

## How to use it

1. Write down the most you can spend. That is the budget, and it should not move.
2. List every job, including the dull ones: skips, permits, delivery, making good.
3. Guess each job, then replace guesses with quotes as they come in.
4. Set the contingency at 15% to start, more for an old house.
5. Log each payment on the day you make it, and tick jobs off when the final bill is paid.
6. Look at what is left after the cushion before you agree to any extra.

## A worked example

A bathroom has a budget of $8,000.

- Tiling: guessed $2,600, quoted $2,900, $500 paid.
- Plumbing: guessed $1,800, quoted $1,700.
- Shower and sink: guessed $1,500.
- Electrician: guessed $700.

The forecast is 2,900 + 1,700 + 1,500 + 700 = $6,800, against a first guess of $6,600. After the $500 deposit, $6,300 is still to pay, and 15% of that is $945. In all, $7,745, which leaves $255.

Then the tiler finds a rotten board and the final bill is $3,150. The forecast goes up to $7,050. But tiling is now done, so only $3,900 is still to pay and the cushion falls to $585. The total is $7,635 and $365 is left. The job went $250 over its quote and the project is still in slightly better shape than before, because the cushion did what it was for.

## Checked with the tools

The figures came from `renovation()` in `src/lib/everyday/renovation-budget-planner.ts`, the code behind the page. The chart takes the same bathroom before the last tiling bill and raises every price by 0% to 30%.

<!-- fig:overrun -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With no cushion counted the budget runs out when prices rise by about 18%. With 15% kept back it is used up at about 3%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Budget left if every price creeps up</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Budget left if every price creeps up</text><line x1="58" x2="546" y1="244.3" y2="244.3" style="stroke:var(--line)"/><text x="52" y="248.3" text-anchor="end" style="fill:var(--muted)">-2,000</text><line x1="58" x2="546" y1="188.8" y2="188.8" style="stroke:var(--line)"/><text x="52" y="192.8" text-anchor="end" style="fill:var(--muted)">-1,000</text><line x1="58" x2="546" y1="133.3" y2="133.3" style="stroke:var(--line)"/><text x="52" y="137.3" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="77.8" y2="77.8" style="stroke:var(--line)"/><text x="52" y="81.8" text-anchor="end" style="fill:var(--muted)">1,000</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Prices end up higher by (%)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Left of the budget ($)</text><path d="M58 66.6L90.5 74.2L123.1 81.7L155.6 89.3L188.1 96.8L220.7 104.4L253.2 111.9L285.7 119.5L318.3 127L350.8 134.6L383.3 142.1L415.9 149.7L448.4 157.2L480.9 164.8L513.5 172.3L546 179.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 119.1L90.5 127.8L123.1 136.5L155.6 145.1L188.1 153.8L220.7 162.5L253.2 171.2L285.7 179.9L318.3 188.5L350.8 197.2L383.3 205.9L415.9 214.6L448.4 223.3L480.9 231.9L513.5 240.6L546 249.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Before a cushion</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">With 15% kept back</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>renovation() in src/lib/everyday/renovation-budget-planner.ts for the bathroom in this guide, with every price raised by 0 to 30%.</figcaption></figure>
<!-- /fig:overrun -->

Without counting a cushion, the budget runs out when prices end up about 18% higher. With 15% kept back, the warning comes at about 3%. The lower line is not pessimism. It is the same project with the alarm set early, while you can still choose cheaper tiles.

## Where it is used

- **Home projects** of any size, from one bathroom to a full house.
- **Landlords** getting a flat ready between tenants, with a fixed date and a fixed sum.
- **Community halls and clubs**, where members want to see where the money went.
- **Events and film shoots**, which use the same trio of estimate, quote and paid.

## Common mistakes

- **Spending the contingency on upgrades.** Nicer taps are a choice, not a surprise. Give them their own line.
- **Taking the lowest quote at face value.** Compare what is included. A low quote with many exclusions is an estimate in disguise.
- **Leaving out living costs.** Meals out, storage or a week elsewhere can cost as much as a small job.
- **Paying ahead of the work.** Large sums up front leave you with little to hold back if something is wrong.

## Questions people ask

**Is 10% enough?** For decorating in a newer home, often. For anything behind walls, 15% to 20% is safer.

**Should I tell the contractor my contingency?** You can say that you have one without saying how much. Ask instead for a price for likely extras before the work starts.

**What if I use all of it?** Stop and re-plan before signing the next job. Finishing two rooms well is better than leaving four half done.
