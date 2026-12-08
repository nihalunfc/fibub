---
title: "How much money you save by quitting smoking, and how to work it out"
summary: "The sums behind a smoking savings counter: cost per cigarette, saved per day, and projected savings over 1, 5 and 10 years. Estimates at today's price, not health advice."
tools: [quit-smoking-savings, savings-goal, compound-interest, budget-calculator]
updated: 2026-12-06
sources:
  - "NHS Better Health, Quit smoking (nhs.uk/better-health/quit-smoking, checked 2026-12-08): free Personal Quit Plan and the NHS Quit Smoking app. Check the official source."
  - "Smokefree.gov, National Cancer Institute (smokefree.gov, checked 2026-12-08): quit plan, SmokefreeTXT and quitSTART app. Check the official source."
  - "The sums are fibub's own: price a cigarette = pack price / pack size; savings = days since quit x cigarettes a day x price a cigarette. Projections use today's price with no rises and no interest."
---

Cigarettes are expensive, and the cost is easy to miss because it comes in small pieces through the day. Working out what you spend, and what you keep after quitting, turns the habit into one clear number. This guide explains the sums behind a savings counter so you can check them yourself. It covers money only: it gives no health advice, and it is not a substitute for talking to your doctor or pharmacist about quitting. When you know what you save, [[savings-goal]] helps you give it a purpose, [[compound-interest]] shows what it could grow to, and [[budget-calculator]] fits it into your month.

## What it is

Everything comes from three numbers: cigarettes a day c, pack price p and pack size s.

- **Price of one cigarette** = p / s.
- **Cost per day** = c x p / s.
- **Saved so far** = days since the quit date x cost per day. Days can be part days, so the total grows through the day.
- **Not smoked** = days x c, rounded down.
- **Projection over y years** = y x 365 x cost per day.

The projection uses **today's price for ever**. Real prices usually rise, so it is a cautious figure. It adds no interest and assumes you stay smoke-free. The counter is only about cigarettes: vaping or nicotine products you buy should be taken off the total.

## How to use it

1. Pick your quit date. A date in the future gives a message.
2. Enter cigarettes a day, the price of a pack and how many cigarettes it holds. 20 is common, but some countries sell 25 or other sizes.
3. Change the currency symbol if you like. It is only a label and nothing is converted.
4. Read the totals: saved so far, cigarettes not smoked, and savings per day, week and month.
5. Look at the 1, 5 and 10 year figures. Press Copy result to keep a short summary.

## A worked example

A person smoked 15 cigarettes a day, from packs of 25 that cost 9.50, and quit 45 days ago.

- One cigarette costs 9.50 / 25 = **0.38**.
- A day costs 15 x 0.38 = **5.70**.
- After 45 days: 45 x 5.70 = **256.50 saved**, and 45 x 15 = **675 cigarettes** not smoked.
- That is 4.2 packs a week.
- Over a year: 365 x 5.70 = **2,080.50**. Over 5 years: **10,402.50**. Over 10 years: **20,805.00**.

If the same person had smoked 10 a day, the first year would be 1,387.00; at 20 a day, 2,774.00.

## Checked with the tools

We ran the example through the tool's own functions (`saved()`, `projection()`, `notSmoked()`, `perDayCost()` and `packsPerWeek()` in `src/lib/money/quit-smoking-savings.ts`) and plotted the first year for three habits.

<!-- fig:saved -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With a pack of 25 at 9.50, savings grow in a straight line: about 1,387 after a year for 10 a day, 2,081 for 15 a day and 2,774 for 20 a day." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Money saved in the first year</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Money saved in the first year</text><line x1="58" x2="546" y1="260.1" y2="260.1" style="stroke:var(--line)"/><text x="52" y="264.1" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.3" y2="188.3" style="stroke:var(--line)"/><text x="52" y="192.3" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="116.4" y2="116.4" style="stroke:var(--line)"/><text x="52" y="120.4" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="191.7" x2="191.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="191.7" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="325.4" x2="325.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="325.4" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="459.1" x2="459.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="459.1" y="289" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Days since the quit date</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Saved (currency units)</text><path d="M58 260.1L62 259.3L66 258.5L70 257.6L74 256.8L78.1 256L82.1 255.2L86.1 254.4L90.1 253.6L94.1 252.7L98.1 251.9L102.1 251.1L106.1 250.3L110.1 249.5L114.2 248.6L118.2 247.8L122.2 247L126.2 246.2L130.2 245.4L134.2 244.5L138.2 243.7L142.2 242.9L146.2 242.1L150.3 241.3L154.3 240.4L158.3 239.6L162.3 238.8L166.3 238L170.3 237.2L174.3 236.4L178.3 235.5L182.3 234.7L186.4 233.9L190.4 233.1L194.4 232.3L198.4 231.4L202.4 230.6L206.4 229.8L210.4 229L214.4 228.2L218.4 227.3L222.4 226.5L226.5 225.7L230.5 224.9L234.5 224.1L238.5 223.2L242.5 222.4L246.5 221.6L250.5 220.8L254.5 220L258.5 219.2L262.6 218.3L266.6 217.5L270.6 216.7L274.6 215.9L278.6 215.1L282.6 214.2L286.6 213.4L290.6 212.6L294.6 211.8L298.7 211L302.7 210.1L306.7 209.3L310.7 208.5L314.7 207.7L318.7 206.9L322.7 206L326.7 205.2L330.7 204.4L334.8 203.6L338.8 202.8L342.8 202L346.8 201.1L350.8 200.3L354.8 199.5L358.8 198.7L362.8 197.9L366.8 197L370.9 196.2L374.9 195.4L378.9 194.6L382.9 193.8L386.9 192.9L390.9 192.1L394.9 191.3L398.9 190.5L402.9 189.7L407 188.8L411 188L415 187.2L419 186.4L423 185.6L427 184.8L431 183.9L435 183.1L439 182.3L443.1 181.5L447.1 180.7L451.1 179.8L455.1 179L459.1 178.2L463.1 177.4L467.1 176.6L471.1 175.7L475.1 174.9L479.2 174.1L483.2 173.3L487.2 172.5L491.2 171.6L495.2 170.8L499.2 170L503.2 169.2L507.2 168.4L511.2 167.6L515.2 166.7L519.3 165.9L523.3 165.1L527.3 164.3L531.3 163.5L535.3 162.6L539.3 161.8L543.3 161" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L62 258.9L66 257.6L70 256.4L74 255.2L78.1 254L82.1 252.7L86.1 251.5L90.1 250.3L94.1 249L98.1 247.8L102.1 246.6L106.1 245.4L110.1 244.1L114.2 242.9L118.2 241.7L122.2 240.4L126.2 239.2L130.2 238L134.2 236.8L138.2 235.5L142.2 234.3L146.2 233.1L150.3 231.8L154.3 230.6L158.3 229.4L162.3 228.2L166.3 226.9L170.3 225.7L174.3 224.5L178.3 223.2L182.3 222L186.4 220.8L190.4 219.6L194.4 218.3L198.4 217.1L202.4 215.9L206.4 214.6L210.4 213.4L214.4 212.2L218.4 211L222.4 209.7L226.5 208.5L230.5 207.3L234.5 206L238.5 204.8L242.5 203.6L246.5 202.4L250.5 201.1L254.5 199.9L258.5 198.7L262.6 197.4L266.6 196.2L270.6 195L274.6 193.8L278.6 192.5L282.6 191.3L286.6 190.1L290.6 188.8L294.6 187.6L298.7 186.4L302.7 185.2L306.7 183.9L310.7 182.7L314.7 181.5L318.7 180.2L322.7 179L326.7 177.8L330.7 176.6L334.8 175.3L338.8 174.1L342.8 172.9L346.8 171.6L350.8 170.4L354.8 169.2L358.8 168L362.8 166.7L366.8 165.5L370.9 164.3L374.9 163L378.9 161.8L382.9 160.6L386.9 159.4L390.9 158.1L394.9 156.9L398.9 155.7L402.9 154.4L407 153.2L411 152L415 150.8L419 149.5L423 148.3L427 147.1L431 145.8L435 144.6L439 143.4L443.1 142.2L447.1 140.9L451.1 139.7L455.1 138.5L459.1 137.2L463.1 136L467.1 134.8L471.1 133.6L475.1 132.3L479.2 131.1L483.2 129.9L487.2 128.6L491.2 127.4L495.2 126.2L499.2 125L503.2 123.7L507.2 122.5L511.2 121.3L515.2 120L519.3 118.8L523.3 117.6L527.3 116.4L531.3 115.1L535.3 113.9L539.3 112.7L543.3 111.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L62 258.5L66 256.8L70 255.2L74 253.6L78.1 251.9L82.1 250.3L86.1 248.6L90.1 247L94.1 245.4L98.1 243.7L102.1 242.1L106.1 240.4L110.1 238.8L114.2 237.2L118.2 235.5L122.2 233.9L126.2 232.3L130.2 230.6L134.2 229L138.2 227.3L142.2 225.7L146.2 224.1L150.3 222.4L154.3 220.8L158.3 219.2L162.3 217.5L166.3 215.9L170.3 214.2L174.3 212.6L178.3 211L182.3 209.3L186.4 207.7L190.4 206L194.4 204.4L198.4 202.8L202.4 201.1L206.4 199.5L210.4 197.9L214.4 196.2L218.4 194.6L222.4 192.9L226.5 191.3L230.5 189.7L234.5 188L238.5 186.4L242.5 184.8L246.5 183.1L250.5 181.5L254.5 179.8L258.5 178.2L262.6 176.6L266.6 174.9L270.6 173.3L274.6 171.6L278.6 170L282.6 168.4L286.6 166.7L290.6 165.1L294.6 163.5L298.7 161.8L302.7 160.2L306.7 158.5L310.7 156.9L314.7 155.3L318.7 153.6L322.7 152L326.7 150.4L330.7 148.7L334.8 147.1L338.8 145.4L342.8 143.8L346.8 142.2L350.8 140.5L354.8 138.9L358.8 137.2L362.8 135.6L366.8 134L370.9 132.3L374.9 130.7L378.9 129.1L382.9 127.4L386.9 125.8L390.9 124.1L394.9 122.5L398.9 120.9L402.9 119.2L407 117.6L411 116L415 114.3L419 112.7L423 111L427 109.4L431 107.8L435 106.1L439 104.5L443.1 102.8L447.1 101.2L451.1 99.6L455.1 97.9L459.1 96.3L463.1 94.7L467.1 93L471.1 91.4L475.1 89.7L479.2 88.1L483.2 86.5L487.2 84.8L491.2 83.2L495.2 81.6L499.2 79.9L503.2 78.3L507.2 76.6L511.2 75L515.2 73.4L519.3 71.7L523.3 70.1L527.3 68.4L531.3 66.8L535.3 65.2L539.3 63.5L543.3 61.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">10 a day</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">15 a day</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">20 a day</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. saved() from the quit smoking savings tool for a pack of 25 priced 9.50, at 10, 15 and 20 cigarettes a day, every 3 days for a year. The lines are straight because the tool uses today's price with no rises and no interest.</figcaption></figure>
<!-- /fig:saved -->

The lines are straight because the tool multiplies a fixed daily cost by the days. At 10, 15 and 20 a day the chart ends the year near 1,387, 2,081 and 2,774, matching the figures above. Nothing here is a forecast of prices or a health claim: it is multiplication.

## Where it is used

- **Staying motivated.** Watching the total rise is a reminder of what the habit cost.
- **Setting a reward or goal.** Put the money towards a holiday, a debt or an emergency fund.
- **Household budgets.** Show what a month without cigarettes frees up.
- **Support sessions.** Some quit programmes ask for a weekly spend; the counter gives it.

## Common mistakes

- **Using the wrong price.** Use the pack price you really paid, not an old one.
- **Forgetting pack size.** A pack of 20 and a pack of 25 at the same price are very different per cigarette.
- **Counting only some days.** Use your average, including weekends and stressful days.
- **Treating projections as promises.** Prices change, and so does your life.
- **Using the counter instead of help.** The page links to nothing and sends nothing. For free support, the NHS Better Health pages in the UK and Smokefree.gov in the USA offer quit plans. Your doctor or pharmacist can help too.

## Questions people ask

**Does it include vaping?** No. Subtract any money you spend on other nicotine products.

**Why does my total differ from my own sum?** The tool counts part of today, so it grows during the day.

**Is the 10 year figure what I will really save?** It is today's price over 10 years with no price rises or interest, so treat it as an estimate.
