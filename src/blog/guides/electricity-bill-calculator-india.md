---
title: "How electricity slab tariffs work in India, and why one extra unit can cost so much"
seoTitle: "How electricity slab tariffs work in India, explained"
summary: "What telescopic slabs, fixed charges and duty mean on an Indian power bill, with Kerala's 250-unit jump and Odisha's slabs worked through unit by unit."
tools: [electricity-bill-calculator-india, electricity-cost, power-bill, solar-pv-yield]
updated: 2026-12-07
sources:
  - "Kerala: KSEB Ltd. tariff revision circular dated 22.03.2025 (KSERC order of 5 December 2024), domestic LT-1A single phase, rates from 1 April 2025 for 2025-26 and 2026-27; duty 10% of energy charges. Checked 2026-12-05."
  - "Odisha: OERC common tariff order and notification of 24 March 2026 (Case Nos. 124 to 139 of 2025), domestic others, in force from 1 April 2026: 290, 470, 570 and 610 paise a unit. Fixed charge and duty not confirmed from the notification, so they start at 0. Checked 2026-12-05."
  - "Other states change tariffs every year and some bills add fuel surcharge, meter rent and taxes; copy the slabs from your own bill or your board's current tariff order. Check the official source."
---

An Indian electricity bill is rarely "units × one price". Domestic tariffs are cut into slabs, each with its own rate, and then a fixed charge and electricity duty are added. Some states also change the rules once you cross a set number of units. This guide explains how those pieces fit together and works through real slabs for the two states the calculator has built in, **Kerala and Odisha**. For any other state the tool has no built-in tariff: you type the slabs from your own bill or your board's tariff order, and the same ideas apply. Tariffs change often, so check the official source. To find what one appliance adds to the bill, use [[electricity-cost]]; to budget all your monthly bills, [[power-bill]]; and to see how much rooftop solar could cover, [[solar-pv-yield]].

## What it is

A **unit** on your bill is one kilowatt-hour (kWh): a 1,000 W heater running for one hour.

**Telescopic slabs** charge each band of units at its own rate. With slabs of 0–50, 51–100 and so on, the first 50 units are always at the lowest rate, the next 50 at the next rate, and only the units above that at higher rates. Using more never makes your earlier units dearer.

**Non-telescopic** (sometimes called "all units at the band rate") works differently: once your total passes a set point, every unit is charged at the rate of the band you reached. Kerala does this above 250 units a month. That creates a jump: one extra unit moves the whole bill to a new rate.

The **fixed charge** is a monthly amount that does not depend on units used. In Kerala it rises with the band your total falls in. **Electricity duty** is a state tax worked as a percentage of the energy charge (10% in Kerala).

So: bill = energy charge + fixed charge + duty, and energy charge = the sum of units × rate over the slabs.

## How to use it

1. Choose Kerala, Odisha or "Any other state" from the list. The source line shows which tariff order the numbers come from.
2. Type the units for one month. If your board bills every two months, as KSEB does, type half the units and double the total.
3. Read the table: one row per slab used, then the fixed charge and duty, and the total.
4. For another state, or a newer tariff, edit the slab table, the extra fixed charge, the duty percentage and the "charged for their own units up to" limit to match your bill.
5. Copy the result or download a CSV to keep with your bills.

## A worked example

A Kerala home uses **180 units** in a month.

- 50 × ₹3.35 = ₹167.50
- 50 × ₹4.25 = ₹212.50
- 50 × ₹5.35 = ₹267.50
- 30 × ₹7.20 = ₹216.00

Energy charge ₹863.50. The total falls in the 151–200 band, so the fixed charge is ₹140. Duty is 10% of ₹863.50 = ₹86.35. **Bill: ₹1,089.85.**

Now the 250-unit jump. At **250 units** the slabs still apply: energy ₹1,432.50, fixed ₹160, duty ₹143.25, total **₹1,735.75**. At **251 units** every unit is charged at the 251–300 rate of ₹6.75: energy ₹1,694.25, fixed ₹220, duty ₹169.43, total **₹2,083.68**. One more unit adds ₹347.93. At 260 units the bill is ₹2,150.50.

The same 180 units in **Odisha**: 50 × ₹2.90 = ₹145, plus 130 × ₹4.70 = ₹611, energy **₹756**. The tool starts Odisha's fixed charge and duty at zero because they could not be confirmed from the notification, so add them from your bill.

## Checked with the tools

Each figure above came from the calculator's own `bill()` function and its built-in tariffs (`src/lib/india/elecbill.ts`), run with Node: Kerala 180 units gave ₹863.50 energy, ₹140 fixed, ₹86.35 duty and ₹1,089.85; 250 units gave ₹1,735.75; 251 units, charged as one row at ₹6.75, gave ₹2,083.68; 260 units gave ₹2,150.50; Odisha 180 units gave ₹756.

The chart runs units from 0 to 400 through the same function. Kerala's line gets steeper at each slab, with a small step where the fixed charge changes, and jumps by ₹347.93 between 250 and 251 units; Odisha's rises in straight pieces because each slab is always charged for its own units.

<!-- fig:units -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Kerala's bill climbs slab by slab to ₹1735.75 at 250 units, then jumps to ₹2083.68 at 251 units; Odisha's energy charge rises smoothly to ₹1990 at 400 units." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Monthly bill as units rise</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Monthly bill as units rise</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="146" y2="146" style="stroke:var(--line)"/><text x="52" y="150" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="98" y2="98" style="stroke:var(--line)"/><text x="52" y="102" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="242" y2="246" style="stroke:var(--muted)"/><text x="180" y="259" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="424" x2="424" y1="242" y2="246" style="stroke:var(--muted)"/><text x="424" y="259" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Units in the month</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Bill (₹)</text><line x1="363" x2="363" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="359" y="62" text-anchor="end" style="fill:var(--muted)">250 units</text><path d="M58 239.6L60.4 239.2L62.9 238.9L65.3 238.5L67.8 238.2L70.2 237.8L72.6 237.5L75.1 237.1L77.5 236.8L80 236.4L82.4 236.1L84.8 235.7L87.3 235.4L89.7 235L92.2 234.6L94.6 234.3L97 233.9L99.5 233.6L101.9 233.2L104.4 232.9L106.8 232.5L109.2 232.2L111.7 231.8L114.1 231.5L116.6 231.1L119 230.8L121.4 228.6L123.9 228.2L126.3 227.7L128.8 227.3L131.2 226.8L133.6 226.4L136.1 225.9L138.5 225.5L141 225L143.4 224.6L145.8 224.1L148.3 223.7L150.7 223.2L153.2 222.8L155.6 222.3L158 221.9L160.5 221.4L162.9 221L165.4 220.5L167.8 220.1L170.2 219.7L172.7 219.2L175.1 218.8L177.6 218.3L180 217.9L182.4 216.3L184.9 215.8L187.3 215.2L189.8 214.6L192.2 214.1L194.6 213.5L197.1 212.9L199.5 212.4L202 211.8L204.4 211.2L206.8 210.7L209.3 210.1L211.7 209.6L214.2 209L216.6 208.4L219 207.9L221.5 207.3L223.9 206.7L226.4 206.2L228.8 205.6L231.2 205L233.7 204.5L236.1 203.9L238.6 203.3L241 202.8L243.4 200.3L245.9 199.6L248.3 198.8L250.8 198.1L253.2 197.3L255.6 196.5L258.1 195.8L260.5 195L263 194.2L265.4 193.5L267.8 192.7L270.3 192L272.7 191.2L275.2 190.4L277.6 189.7L280 188.9L282.5 188.2L284.9 187.4L287.4 186.6L289.8 185.9L292.2 185.1L294.7 184.4L297.1 183.6L299.6 182.8L302 182.1L304.4 180.2L306.9 179.3L309.3 178.4L311.8 177.5L314.2 176.6L316.6 175.7L319.1 174.8L321.5 173.9L324 173L326.4 172.1L328.8 171.3L331.3 170.4L333.7 169.5L336.2 168.6L338.6 167.7L341 166.8L343.5 165.9L345.9 165L348.4 164.1L350.8 163.2L353.2 162.3L355.7 161.4L358.1 160.5L360.6 159.6L363 158.7L364.2 142L365.4 141.6L367.9 140.9L370.3 140.2L372.8 139.5L375.2 138.8L377.6 138.1L380.1 137.4L382.5 136.6L385 135.9L387.4 135.2L389.8 134.5L392.3 133.8L394.7 133.1L397.2 132.4L399.6 131.6L402 130.9L404.5 130.2L406.9 129.5L409.4 128.8L411.8 128.1L414.2 127.4L416.7 126.7L419.1 125.9L421.6 125.2L424 124.5L426.4 109.3L428.9 108.5L431.3 107.7L433.8 106.9L436.2 106.1L438.6 105.3L441.1 104.5L443.5 103.7L446 102.9L448.4 102.1L450.8 101.3L453.3 100.5L455.7 99.7L458.2 98.9L460.6 98.1L463 97.3L465.5 96.5L467.9 95.6L470.4 94.8L472.8 94L475.2 93.2L477.7 92.4L480.1 91.6L482.6 90.8L485 90L487.4 81.8L489.9 80.9L492.3 80.1L494.8 79.2L497.2 78.4L499.6 77.6L502.1 76.7L504.5 75.9L507 75L509.4 74.2L511.8 73.4L514.3 72.5L516.7 71.7L519.2 70.9L521.6 70L524 69.2L526.5 68.3L528.9 67.5L531.4 66.7L533.8 65.8L536.2 65L538.7 64.1L541.1 63.3L543.6 62.5L546 61.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L60.4 241.7L62.9 241.4L65.3 241.2L67.8 240.9L70.2 240.6L72.6 240.3L75.1 240.1L77.5 239.8L80 239.5L82.4 239.2L84.8 238.9L87.3 238.7L89.7 238.4L92.2 238.1L94.6 237.8L97 237.5L99.5 237.3L101.9 237L104.4 236.7L106.8 236.4L109.2 236.2L111.7 235.9L114.1 235.6L116.6 235.3L119 235L121.4 234.6L123.9 234.1L126.3 233.7L128.8 233.2L131.2 232.8L133.6 232.3L136.1 231.9L138.5 231.4L141 231L143.4 230.5L145.8 230.1L148.3 229.6L150.7 229.2L153.2 228.7L155.6 228.3L158 227.8L160.5 227.4L162.9 226.9L165.4 226.5L167.8 226L170.2 225.6L172.7 225.1L175.1 224.7L177.6 224.2L180 223.8L182.4 223.3L184.9 222.9L187.3 222.4L189.8 222L192.2 221.5L194.6 221.1L197.1 220.6L199.5 220.2L202 219.7L204.4 219.2L206.8 218.8L209.3 218.3L211.7 217.9L214.2 217.4L216.6 217L219 216.5L221.5 216.1L223.9 215.6L226.4 215.2L228.8 214.7L231.2 214.3L233.7 213.8L236.1 213.4L238.6 212.9L241 212.5L243.4 212L245.9 211.6L248.3 211.1L250.8 210.7L253.2 210.2L255.6 209.8L258.1 209.3L260.5 208.9L263 208.4L265.4 208L267.8 207.5L270.3 207.1L272.7 206.6L275.2 206.2L277.6 205.7L280 205.3L282.5 204.8L284.9 204.4L287.4 203.9L289.8 203.5L292.2 203L294.7 202.6L297.1 202.1L299.6 201.7L302 201.2L304.4 200.7L306.9 200.1L309.3 199.6L311.8 199L314.2 198.5L316.6 197.9L319.1 197.4L321.5 196.8L324 196.3L326.4 195.7L328.8 195.2L331.3 194.6L333.7 194.1L336.2 193.5L338.6 193L341 192.4L343.5 191.9L345.9 191.4L348.4 190.8L350.8 190.3L353.2 189.7L355.7 189.2L358.1 188.6L360.6 188.1L363 187.5L364.2 187.2L365.4 187L367.9 186.4L370.3 185.9L372.8 185.3L375.2 184.8L377.6 184.2L380.1 183.7L382.5 183.1L385 182.6L387.4 182L389.8 181.5L392.3 181L394.7 180.4L397.2 179.9L399.6 179.3L402 178.8L404.5 178.2L406.9 177.7L409.4 177.1L411.8 176.6L414.2 176L416.7 175.5L419.1 174.9L421.6 174.4L424 173.8L426.4 173.3L428.9 172.7L431.3 172.2L433.8 171.7L436.2 171.1L438.6 170.6L441.1 170L443.5 169.5L446 168.9L448.4 168.4L450.8 167.8L453.3 167.3L455.7 166.7L458.2 166.2L460.6 165.6L463 165.1L465.5 164.5L467.9 164L470.4 163.4L472.8 162.9L475.2 162.3L477.7 161.8L480.1 161.3L482.6 160.7L485 160.2L487.4 159.6L489.9 159.1L492.3 158.5L494.8 158L497.2 157.4L499.6 156.9L502.1 156.3L504.5 155.8L507 155.2L509.4 154.7L511.8 154.1L514.3 153.6L516.7 153L519.2 152.5L521.6 152L524 151.4L526.5 150.9L528.9 150.3L531.4 149.8L533.8 149.2L536.2 148.7L538.7 148.1L541.1 147.6L543.6 147L546 146.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Kerala (with fixed charge and duty)</text><line x1="336" x2="348" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="352" y="40" style="fill:var(--muted)">Odisha (energy only)</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>bill() run for every second unit from 0 to 400 (plus 251) with the tool's Kerala and Odisha presets. Odisha's fixed charge and duty start at zero in the tool, so its line is energy only.</figcaption></figure>
<!-- /fig:units -->

## Where it is used

- **Household budgeting.** Estimating next month's bill before it arrives, especially in summer when fans and air conditioners push units up.
- **Checking a bill.** Comparing the board's energy charge with your own sum to spot meter-reading or billing slips.
- **Deciding on appliances.** Seeing whether a new air conditioner will push you over a slab or a jump.
- **Rooftop solar.** Solar units come off the top of your usage, which are the most expensive units, so savings per unit are higher than the average rate suggests.
- **Landlords and shared homes.** Splitting a bill fairly when one meter serves several people.

## Common mistakes

- **Dividing the bill by units to get "the rate".** That average hides the slab structure and the fixed charge.
- **Typing two months of units as one.** For bi-monthly bills, halve the units first and double the result.
- **Assuming every state works like Kerala.** Other boards use different slabs, fixed charges and rules; type your own from your bill.
- **Leaving out extra items.** Fuel surcharge, meter rent, subsidies and arrears are not in this estimate.
- **Using an old tariff.** Commissions revise tariffs most years. Check the official source and the date on the tariff order.

## Questions people ask

**Why did my bill jump when my usage only rose a little?** You may have crossed a non-telescopic limit, like Kerala's 250 units, or moved into a band with a higher fixed charge.

**Is it worth cutting a few units at the end of the month?** Near a jump, yes. In Kerala, staying at 250 instead of 251 saves ₹347.93.

**Why does my state not appear in the list?** Only Kerala and Odisha are built in so far. Choose "Any other state" and type your tariff.
