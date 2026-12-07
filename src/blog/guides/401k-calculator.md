---
title: "How a 401(k) employer match works, and what the 2026 limits mean"
seoTitle: "How a 401(k) match works, and the 2026 limits"
summary: "What a 401(k) match formula really pays, the 2026 IRS limits by age, and why missing part of the match costs more than it looks, with a worked example."
tools: [401k-calculator, roth-vs-traditional, retirement-planner, us-paycheck]
updated: 2026-12-07
sources:
  - "2026 limits ($24,500 employee deferral; $8,000 catch-up from age 50; $11,250 catch-up at ages 60 to 63): IRS, 401(k) limit increases to $24,500 for 2026 (IR-2025-111), https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500 (checked 2026-12-05)"
  - "Total additions limit $72,000 and pay limit $360,000 for the match: IRS Notice 2025-67, https://www.irs.gov/pub/irs-drop/n-25-67.pdf (checked 2026-12-05)"
  - "Employer match formulas vary by plan and are only examples; ask your plan administrator. Returns are an assumption you choose, not a forecast. Check the official source (irs.gov)."
---

A 401(k) is a retirement account that a US employer offers through payroll. You choose a percent of pay to put in, and many employers add money of their own, called a match. This article explains how match formulas turn into dollars, what the 2026 IRS limits are, and how small changes in your percent grow over decades. It is general education, not financial or tax advice. To decide between pre-tax and Roth money, use [[roth-vs-traditional]]; to see the change in each paycheck, try [[us-paycheck]]; and for the whole retirement picture, open the [[retirement-planner]].

## What it is

Your own money going in is an **elective deferral**. A **traditional** deferral is taken before income tax and taxed when you withdraw it; a **Roth** deferral is taxed now and comes out tax-free later.

A **match** is written as tiers. "100% of the first 3% and 50% of the next 2%" means:

- on the first 3% of pay you put in, the employer adds $1 for every $1;
- on the next 2%, it adds 50 cents for every $1;
- above 5%, it adds nothing more.

So the employer's dollars are: **match = Σ (your % used in each tier ÷ 100) × tier rate × pay**. The most you can collect is reached when your own percent equals the total width of the tiers. Anything below that is free money left behind.

**The 2026 limits** (from the IRS):

- $24,500 of your own deferrals.
- Plus a catch-up of $8,000 from age 50, or $11,250 instead at ages 60 to 63.
- Everything together (yours, the match and other employer money) is capped at $72,000, plus your catch-up.
- Only the first $360,000 of pay counts when the match is worked out.

The employer's match does **not** count against your $24,500.

**Growth** is worked out monthly. A yearly return R becomes a monthly rate of (1 + R)^(1/12) − 1, and each month the balance grows by that rate and receives one twelfth of the year's money. Dividing the final balance by (1 + inflation)^years gives it in **today's money**, which is easier to compare with what things cost now.

## How to use it

1. Type your age, the age you plan to retire at and your yearly salary.
2. Type the percent of pay you put in, then pick the match formula closest to your plan's.
3. Add your balance today and your guesses for yearly return, pay rise and inflation.
4. Type your federal tax bracket to see how much a traditional contribution saves this year.
5. Read the summary line, any warning about limits or missed match, and the balance table for every fifth year.
6. Copy the result, or download the year-by-year growth as a CSV for a spreadsheet.

## A worked example

Dana is 40, earns $80,000 and plans to retire at 67. Her plan matches **50% of the first 6%**. She has $40,000 saved and puts in **4%**. She guesses a 5% yearly return, 2% pay rises, 2.5% inflation, and she is in the 12% bracket.

- Her own money this year: 4% × $80,000 = **$3,200**.
- The match: 4% is inside the 6% tier, so 50% × $3,200 = **$1,600**.
- At 6% she would get 50% × $4,800 = $2,400, so she is leaving **$800 a year** unclaimed.
- Tax saved this year on a traditional contribution: 12% × $3,200 = **$384**.

Left at 4% for 27 years, the account reaches about **$480,954.77** at 67, which is **$246,922.05** in today's money. Of that, $113,101.83 is her own money, $56,550.95 is match and $271,301.99 is growth.

Now she raises her percent to **6%**: $4,800 from her, $2,400 of match, $576 of tax saved. At 67 the balance is about **$646,762.98** ($332,047.94 in today's money). That is about $165,808 more at retirement for about $56,551 more of her own money over 27 years, because the extra match and its growth come along with it.

## Checked with the tools

Every number above was run through the calculator's own maths (`src/lib/money/k401.ts`) in Node 22: `yearNow()` for this year's deferral, match, missed match and tax saving, and `grow()` for the 27-year monthly growth, the split between her money, match and growth, and the inflation-adjusted balance. The 4% and 6% runs used the same inputs apart from the percent.

The chart below reruns `grow()` with Dana's inputs for every whole percent from 0% to 12%, once with her match and once with no match. Up to 6% the matched line climbs faster, since each extra dollar she puts in brings 50 cents from her employer; past 6% the two lines rise at the same pace.

<!-- fig:percent -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Dana's balance at 67 rises from $149.3k at 0 % to $481k at 4 %, $646.8k at 6 % and $978.4k at 12 %; without a match it would be $481k at 6 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Balance at 67 by percent of pay put in</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Balance at 67 by percent of pay put in</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209.9" y2="209.9" style="stroke:var(--line)"/><text x="52" y="213.9" text-anchor="end" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">750</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0 %</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">2 %</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">4 %</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">6 %</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">8 %</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">10 %</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12 %</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Percent of pay Dana puts in</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Balance at 67 ($ thousands)</text><line x1="302" x2="302" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="62" text-anchor="start" style="fill:var(--muted)">match ends at 6 %</text><path d="M58 226.9L98.7 212.9L139.3 199L180 185L220.7 171L261.3 157.1L302 143.1L342.7 133.8L383.3 124.5L424 115.2L464.7 105.9L505.3 96.6L546 87.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 226.9L98.7 217.6L139.3 208.3L180 199L220.7 189.6L261.3 180.3L302 171L342.7 161.7L383.3 152.4L424 143.1L464.7 133.8L505.3 124.5L546 115.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">50 % of the first 6 % match</text><line x1="278.4" x2="290.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="294.4" y="40" style="fill:var(--muted)">No match</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Dana's balance at 67 for each percent of pay from 0 % to 12 %, from grow() in the 401(k) calculator, with her inputs from the worked example. The solid line is steeper up to 6 % because each dollar she adds there brings 50 cents of match; past 6 % both lines rise at the same pace. Returns are an assumption, not a forecast.</figcaption></figure>
<!-- /fig:percent -->

## Where it is used

- **Starting a new job.** Read the plan's match formula and set your percent to at least the top of the tiers.
- **Raises and bonuses.** Test whether raising your percent by 1 or 2 points is affordable, and see the long-run effect.
- **Turning 50 or 60.** Check how much the catch-up adds; the 60 to 63 window allows a larger one.

## Common mistakes

- **Stopping below the match.** Putting in 4% when the plan matches up to 6% gives up a guaranteed return on that 2%. Check where your plan's tiers end.
- **Treating the match as part of your $24,500.** It is not; only your own deferrals count there.
- **Using one return as a promise.** Markets go up and down. Run a low and a high return and plan around the low one.
- **Forgetting vesting.** Some plans make you stay a set number of years before the match is fully yours. Read your plan document.
- **Assuming the limits stay put.** The IRS raises them with inflation; the tool holds them flat, which makes the result cautious. Check the official source each year.

## Questions people ask

**Is it worth putting in more than the match?** Often, but it depends on your debts, savings and other goals.

**What if I am over the limit?** Your plan should stop your deferrals at the limit. If too much goes in, ask the plan to return the excess before the tax deadline.

**Do I have to make catch-up contributions as Roth?** Under a rule from 2025, higher earners may have to. The IRS and your plan say who is covered, so check the official source.
