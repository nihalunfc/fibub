---
title: "How tiered commission works: marginal tiers, whole-amount tiers and draws"
seoTitle: "How tiered commission works: marginal vs whole-amount"
summary: "Marginal tiers versus whole-amount tiers, effective rate, base pay and draws: how commission plans really pay, with a worked example and chart."
tools: [commission-calculator, hourly-salary, budget-calculator, revenue-dashboard]
updated: 2026-12-06
sources:
  - "Fibub's own arithmetic from the rates and tier edges you type: marginal tiers pay each slice of sales at its tier's rate; whole-amount tiers pay the single rate of the highest tier reached on all sales. Plans differ by employer, so use the figures in your own contract or pay plan."
---

Two sales plans can print the same table of rates and pay very different money, because of a few words in the small print: does the higher rate apply to the sales above the edge, or to all of them? This article explains the two kinds of tiered commission, the effective rate, base pay and the draw, so you can read a pay plan before you sign it or check a payslip after. To turn the result into an hourly figure, use [[hourly-salary]]; to see whether the pay covers your costs, open the [[budget-calculator]]; and to chart the sales themselves, try the [[revenue-dashboard]].

## What it is

**Commission** is pay worked out as a percentage of what you sell (or of the profit, or of whatever the plan names). A **flat** plan uses one rate on everything. A **tiered** plan uses higher rates as sales grow, with **edges** where a new rate starts. There are two ways to apply the tiers.

**Marginal tiers** work like income tax brackets. Each slice of sales earns the rate of the tier it falls in. With tiers starting at s₀ = 0, s₁, s₂ … and rates r₀, r₁, r₂ …, commission on sales S is

C = Σ rᵢ × (amount of S between sᵢ and the next edge)

Crossing an edge never lowers pay and never makes it jump; only the extra sales earn the higher rate.

**Whole-amount tiers** (also called retroactive or "cliff" tiers) look up the highest tier you reached and pay that rate on all sales: C = r × S. One extra sale across an edge raises the rate on every sale before it, so pay jumps.

The **effective rate** is commission divided by sales. For marginal tiers it always sits between the lowest and highest rate.

**Base pay** is a fixed amount added on top. A **draw** is an advance paid whatever you sell; commission earned first pays it back, and only the excess is paid out. If commission falls short, a **recoverable** draw carries the shortfall into the next period, while a non-recoverable one does not.

## How to use it

1. Type **Sales for the period** and choose under **How commission works**: each slice at its own rate, the whole amount at the rate reached, or one flat rate.
2. For tiers, type each tier's starting sales amount and its rate, and use **Add a tier** or × to change the list. For a flat plan, type the **Flat rate (%)**.
3. Add **Base pay for the period** if you get one.
4. Read the commission, the effective rate, total pay and the table of tiers.
5. Type **Pay you want for the period** to see the sales needed.
6. Open **Draw against commission** if your plan pays an advance, and press **Copy result** to keep the numbers.

## A worked example

A plan with three tiers: 2 % from 0, 4 % from 15,000 and 7 % from 35,000. Base pay is 1,500 a month. This month's sales are 40,000.

**Marginal tiers:**

- 15,000 × 2 % = 300
- 20,000 (from 15,000 to 35,000) × 4 % = 800
- 5,000 (above 35,000) × 7 % = 350
- Commission **1,450**, an effective rate of 1,450 ÷ 40,000 = **3.63 %**. Total pay 1,500 + 1,450 = **2,950**.

**Whole-amount tiers:** 40,000 reached the 7 % tier, so commission is 40,000 × 7 % = **2,800**, and total pay **4,300**.

**Sales needed for 4,000 in total pay** (2,500 of commission). Marginal: the first two tiers give 300 + 800 = 1,100 by 35,000 of sales; the other 1,400 needs 1,400 ÷ 7 % = 20,000 more, so **55,000**. Whole-amount: at 7 %, 2,500 ÷ 7 % = **35,714.29** of sales.

**The cliff.** Under whole-amount tiers, sales of 34,999 pay 4 % on everything, 1,399.96; sales of 35,000 pay 7 %, 2,450. One more unit of sales is worth 1,050.04 of pay.

## Checked with the tools

The commission code lives inside `src/tools/commission-calculator/Tool.astro`, so the chart script copies its `marg()`, `whole()` and `needSales()` functions line for line and names that file. Run in Node, they gave every figure above: 1,450 and 2,800 at 40,000; 55,000 and 35,714.29 for the pay target; 1,399.96 and 2,450 either side of the edge. The chart plots commission for sales from 0 to 60,000 under both tier styles and a flat 4 % for comparison. The marginal line bends at each edge; the whole-amount line steps up.

<!-- fig:plans -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Marginal commission rises smoothly to 2,850 at 60,000; whole-amount commission jumps from 1,400 to 2,450 at the 35,000 edge and reaches 4,200." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Commission on 0 to 60,000 of sales</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Commission on 0 to 60,000 of sales</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="214.9" y2="214.9" style="stroke:var(--line)"/><text x="52" y="218.9" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="73.6" y2="73.6" style="stroke:var(--line)"/><text x="52" y="77.6" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0k</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">10k</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">20k</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">30k</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">40k</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">50k</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60k</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Sales in the period</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Commission</text><line x1="180" x2="180" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="184" y="62" text-anchor="start" style="fill:var(--muted)">4 %</text><line x1="342.7" x2="342.7" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="346.7" y="62" text-anchor="start" style="fill:var(--muted)">7 %</text><path d="M58 262L62.1 261.5L66.1 261.1L70.2 260.6L74.3 260.1L78.3 259.6L82.4 259.2L86.5 258.7L90.5 258.2L94.6 257.8L98.7 257.3L102.7 256.8L106.8 256.3L110.9 255.9L114.9 255.4L119 254.9L123.1 254.5L127.1 254L131.2 253.5L135.3 253L139.3 252.6L143.4 252.1L147.5 251.6L151.5 251.2L155.6 250.7L159.7 250.2L163.7 249.8L167.8 249.3L171.9 248.8L175.9 248.3L180 247.9L180 247.9L184.1 246.9L188.1 246L192.2 245L196.3 244.1L200.3 243.2L204.4 242.2L208.5 241.3L212.5 240.3L216.6 239.4L220.7 238.4L224.7 237.5L228.8 236.6L232.9 235.6L236.9 234.7L241 233.7L245.1 232.8L249.1 231.8L253.2 230.9L257.3 230L261.3 229L265.4 228.1L269.5 227.1L273.5 226.2L277.6 225.3L281.7 224.3L285.7 223.4L289.8 222.4L293.9 221.5L297.9 220.5L302 219.6L306.1 218.7L310.1 217.7L314.2 216.8L318.3 215.8L322.3 214.9L326.4 213.9L330.5 213L334.5 212.1L338.6 211.1L342.7 210.2L342.7 210.2L346.7 208.5L350.8 206.9L354.9 205.2L358.9 203.6L363 201.9L367.1 200.3L371.1 198.6L375.2 197L379.3 195.3L383.3 193.7L387.4 192L391.5 190.4L395.5 188.7L399.6 187.1L403.7 185.4L407.7 183.8L411.8 182.1L415.9 180.5L419.9 178.8L424 177.2L428.1 175.6L432.1 173.9L436.2 172.3L440.3 170.6L444.3 169L448.4 167.3L452.5 165.7L456.5 164L460.6 162.4L464.7 160.7L468.7 159.1L472.8 157.4L476.9 155.8L480.9 154.1L485 152.5L489.1 150.8L493.1 149.2L497.2 147.5L501.3 145.9L505.3 144.2L509.4 142.6L513.5 140.9L517.5 139.3L521.6 137.6L525.7 136L529.7 134.3L533.8 132.7L537.9 131L541.9 129.4L546 127.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L62.1 261.5L66.1 261.1L70.2 260.6L74.3 260.1L78.3 259.6L82.4 259.2L86.5 258.7L90.5 258.2L94.6 257.8L98.7 257.3L102.7 256.8L106.8 256.3L110.9 255.9L114.9 255.4L119 254.9L123.1 254.5L127.1 254L131.2 253.5L135.3 253L139.3 252.6L143.4 252.1L147.5 251.6L151.5 251.2L155.6 250.7L159.7 250.2L163.7 249.8L167.8 249.3L171.9 248.8L175.9 248.3L180 247.9L180 233.7L184.1 232.8L188.1 231.8L192.2 230.9L196.3 230L200.3 229L204.4 228.1L208.5 227.1L212.5 226.2L216.6 225.3L220.7 224.3L224.7 223.4L228.8 222.4L232.9 221.5L236.9 220.5L241 219.6L245.1 218.7L249.1 217.7L253.2 216.8L257.3 215.8L261.3 214.9L265.4 213.9L269.5 213L273.5 212.1L277.6 211.1L281.7 210.2L285.7 209.2L289.8 208.3L293.9 207.4L297.9 206.4L302 205.5L306.1 204.5L310.1 203.6L314.2 202.6L318.3 201.7L322.3 200.8L326.4 199.8L330.5 198.9L334.5 197.9L338.6 197L342.7 196L342.7 146.6L346.7 144.9L350.8 143.3L354.9 141.6L358.9 140L363 138.3L367.1 136.7L371.1 135L375.2 133.4L379.3 131.7L383.3 130.1L387.4 128.4L391.5 126.8L395.5 125.1L399.6 123.5L403.7 121.8L407.7 120.2L411.8 118.5L415.9 116.9L419.9 115.2L424 113.6L428.1 112L432.1 110.3L436.2 108.7L440.3 107L444.3 105.4L448.4 103.7L452.5 102.1L456.5 100.4L460.6 98.8L464.7 97.1L468.7 95.5L472.8 93.8L476.9 92.2L480.9 90.5L485 88.9L489.1 87.2L493.1 85.6L497.2 83.9L501.3 82.3L505.3 80.6L509.4 79L513.5 77.3L517.5 75.7L521.6 74L525.7 72.4L529.7 70.7L533.8 69.1L537.9 67.4L541.9 65.8L546 64.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L62.1 261.1L66.1 260.1L70.2 259.2L74.3 258.2L78.3 257.3L82.4 256.3L86.5 255.4L90.5 254.5L94.6 253.5L98.7 252.6L102.7 251.6L106.8 250.7L110.9 249.8L114.9 248.8L119 247.9L123.1 246.9L127.1 246L131.2 245L135.3 244.1L139.3 243.2L143.4 242.2L147.5 241.3L151.5 240.3L155.6 239.4L159.7 238.4L163.7 237.5L167.8 236.6L171.9 235.6L175.9 234.7L180 233.7L180 233.7L184.1 232.8L188.1 231.8L192.2 230.9L196.3 230L200.3 229L204.4 228.1L208.5 227.1L212.5 226.2L216.6 225.3L220.7 224.3L224.7 223.4L228.8 222.4L232.9 221.5L236.9 220.5L241 219.6L245.1 218.7L249.1 217.7L253.2 216.8L257.3 215.8L261.3 214.9L265.4 213.9L269.5 213L273.5 212.1L277.6 211.1L281.7 210.2L285.7 209.2L289.8 208.3L293.9 207.4L297.9 206.4L302 205.5L306.1 204.5L310.1 203.6L314.2 202.6L318.3 201.7L322.3 200.8L326.4 199.8L330.5 198.9L334.5 197.9L338.6 197L342.7 196L342.7 196L346.7 195.1L350.8 194.2L354.9 193.2L358.9 192.3L363 191.3L367.1 190.4L371.1 189.4L375.2 188.5L379.3 187.6L383.3 186.6L387.4 185.7L391.5 184.7L395.5 183.8L399.6 182.9L403.7 181.9L407.7 181L411.8 180L415.9 179.1L419.9 178.1L424 177.2L428.1 176.3L432.1 175.3L436.2 174.4L440.3 173.4L444.3 172.5L448.4 171.5L452.5 170.6L456.5 169.7L460.6 168.7L464.7 167.8L468.7 166.8L472.8 165.9L476.9 165L480.9 164L485 163.1L489.1 162.1L493.1 161.2L497.2 160.2L501.3 159.3L505.3 158.4L509.4 157.4L513.5 156.5L517.5 155.5L521.6 154.6L525.7 153.6L529.7 152.7L533.8 151.8L537.9 150.8L541.9 149.9L546 148.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Marginal tiers</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Whole-amount tiers</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="356.4" y="40" style="fill:var(--muted)">Flat 4 %</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Tiers of 2 % from 0, 4 % from 15,000 and 7 % from 35,000, with the functions copied from the tool. Dashed lines mark the tier edges.</figcaption></figure>
<!-- /fig:plans -->

## Where it is used

- **Retail and car sales.** Monthly targets with tiers are common, often with a base wage.
- **Recruitment and estate agency.** Fees per placement or sale, sometimes with a higher rate after a yearly threshold.
- **Software and services sales.** Plans with quotas, accelerators above 100 % of quota and draws for new hires.
- **Designing a plan.** Managers can test how much a plan costs at different sales levels before announcing it.

## Common mistakes

- **Reading a tier table without the rule.** Ask, in writing, whether rates are marginal or apply to the whole amount.
- **Chasing the cliff at month end.** Whole-amount tiers reward pulling sales forward across an edge, which can leave next month short.
- **Treating a draw as salary.** A recoverable draw is money borrowed against future commission.
- **Forgetting tax.** Commission is gross pay; tax and deductions come off afterwards.

## Questions people ask

**What is an accelerator?** A higher rate that starts once you pass your quota. It is simply a tier with a high rate, applied marginally or to the whole amount depending on the plan.

**Is commission paid on sales or on cash received?** It depends on the plan. Some pay when the customer pays, and take commission back if an order is cancelled or returned.

**Why does my effective rate rise as I sell more?** With rising tiers, a bigger share of your sales sits in the higher-rate slices.
