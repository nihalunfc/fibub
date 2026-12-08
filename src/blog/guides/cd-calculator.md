---
title: "APY versus APR on a CD, and what leaving early really costs"
summary: "How a CD's APY and APR relate, how the term and compounding set the final balance, how an early withdrawal penalty is counted, and when a CD ladder helps."
tools: [cd-calculator, fd-calculator, compound-interest, deposit-compare]
updated: 2026-12-08
sources:
  - "FDIC, Deposit insurance (fdic.gov/resources/deposit-insurance, opened 2026-12-08): standard insurance amount $250,000 per depositor, per insured bank, per ownership category. The page did not mention CDs by name. Check the official source; credit unions use NCUA (not opened)."
  - "APY = (1 + APR/n)^n - 1. The penalty example is months x APR / 12 x deposit; real penalties are in your CD agreement. No live rates."
---

A certificate of deposit (CD) pays a fixed rate if you leave the money alone until the end of its term. Banks quote it two ways, APY and APR, and charge a penalty if you take the money out early. This article explains both ideas and the ladder trick. When you want to type your own numbers, use the [[cd-calculator]]; the [[compound-interest]] tool shows the same growth over any period, and [[deposit-compare]] lines up offers.

## What it is

**APR** is the stated yearly rate before compounding. **APY** (annual percentage yield) is what a year of interest actually adds up to once compounding is included. The link is APY = (1 + APR/n)^n - 1, where n is how many times a year interest is added. For 4.4% APR compounded daily, n = 365 and the APY is about 4.498%. Because APY already includes compounding, it is the number to compare between banks.

The balance after t years is the deposit times (1 + APY)^t. A 12-month CD at 4.5% APY turns $10,000 into $10,450.

**Early withdrawal penalty.** Most CDs charge a number of months of interest if you leave early, such as 3 months on a one-year CD or 6 to 12 months on longer ones. If interest earned so far is smaller than the penalty, the bank can take part of your original deposit.

**Ladder.** Split money into CDs of 1, 2, 3 years and so on. One matures every year, so some cash is always close to free.

## How to use it

1. Type the deposit and rate, and choose whether it is an APY or an APR.
2. If it is an APR, pick the compounding.
3. Type the term in months.
4. Open Early withdrawal and type the penalty months and the month you might leave.
5. Read the maturity value, the penalty and what you would receive.
6. Use the ladder panel to compare spreading across terms.

## A worked example

$10,000 at 4.5% APY for 12 months matures at $10,450. The APR is 4.40%, so a 3 month penalty is $10,000 x 4.40% x 3/12 = $110.05. If you leave in month 6 you have earned $222.52, pay $110.05 and receive $10,112.48. Interest first covers the penalty in month 3, so leaving earlier than that costs part of your deposit.

A $50,000 ladder with APYs of 4.4, 4.3, 4.2, 4.1 and 4.0% for 1 to 5 years earns $2,100 in the first year, a blended 4.20%.

## Checked with the tools

All figures came from `cd()` in `src/lib/everyday/cd-calculator.ts`, which the page also uses. The chart shows the result of withdrawing at different months, for a 3-month and a 6-month penalty, on the same $10,000 CD.

<!-- fig:penalty -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With a 3 month penalty, withdrawing at month 0 loses 110; by month 6 you gain 112." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What you gain or lose by leaving a 12-month CD early</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What you gain or lose by leaving a 12-month CD early</text><line x1="58" x2="546" y1="223.1" y2="223.1" style="stroke:var(--line)"/><text x="52" y="227.1" text-anchor="end" style="fill:var(--muted)">-200</text><line x1="58" x2="546" y1="165.4" y2="165.4" style="stroke:var(--line)"/><text x="52" y="169.4" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Month you withdraw</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gain after penalty</text><line x1="58" x2="546" y1="165.4" y2="165.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="160.4" text-anchor="end" style="fill:var(--muted)">break even</text><path d="M58 197.2L139.3 175.9L220.7 154.5L302 133L383.3 111.2L464.7 89.4L546 67.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 228.9L139.3 207.7L220.7 186.3L302 164.7L383.3 143L464.7 121.1L546 99.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">3 months penalty</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">6 months penalty</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From cd() in the CD calculator: 10,000 at 4.5% APY, penalty worked out on the deposit at the APR. With 3 months of interest the loss turns into a gain after about month 3; with 6 months, after about month 6. Real penalties are in your CD agreement.</figcaption></figure>
<!-- /fig:penalty -->

The lines cross zero when interest earned equals the penalty. A bigger penalty moves that point later.

## Where it is used

- **Savers with a fixed goal.** A tuition payment or tax bill in 18 months suits a CD that matures first.
- **Retirement accounts.** CDs held in an IRA keep interest tax-deferred.
- **Rate-cut protection.** Locking in a rate helps if bank rates fall.
- **Cash cushions for businesses.** Ladders match maturities to expected costs.

## Common mistakes

- **Comparing APR with APY.** They are different; convert to APY.
- **Ignoring the penalty.** A high rate can be worth less if you must leave early.
- **Letting it auto-renew.** Many CDs roll into a new term at whatever rate is current; diarise the maturity date.
- **Going over insurance limits.** Insurance applies per depositor, per bank and per ownership category. Check the official source.
- **Forgetting tax.** Interest is usually taxable in the year it is credited.

## Questions people ask

**Is a CD better than a savings account?** It usually pays more in exchange for locked access; a savings account's rate can change at any time.

**Is the penalty always months of interest?** No. Some banks charge days, a percentage, or more on long terms. Use your agreement.

**Can I add money later?** Most CDs take one deposit only; "add-on" CDs are the exception.
