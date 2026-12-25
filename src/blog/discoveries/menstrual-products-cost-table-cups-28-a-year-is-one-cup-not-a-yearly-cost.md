---
title: "Menstrual cups cost about $6 a year, not $28: a 2024 cost table rechecked per period"
summary: "A 2024 pharmacist paper priced pads, tampons, discs, cups and period underwear per year and per lifetime. Five columns agree to the dollar; for cups and reusable discs the yearly figure is the price of one item, and the cup really works out at 50 cents a period."
tools: [cost-per-use-calculator, period-tracker, unit-price, budget-calculator]
updated: 2026-12-07
sources:
  - "Potter K, Beal-Stahl J (2024), A pharmacist's role in increasing access to menstrual products: an education and advocacy approach, Frontiers in Reproductive Health 6: 1364698, doi:10.3389/frph.2024.1364698 (Perspective article). Licence CC BY, from the article PDF's own line ('distributed under the terms of the Creative Commons Attribution License (CC BY)'), checked on the Frontiers PDF, 2026-12-07; Crossref carries no licence field for this record and no correction or retraction. Values used here, from Table 1 (text): average cost per year US$64 (pads), 71 (tampons), 158/29 (discs), 28 (cups), 178/21 (underwear); average cost per lifetime US$2,420, 2,684, 5,990/232, 228 and 6,772/802; footnote a, 5 days a period and 12 periods a year; footnote b, 456 periods a lifetime; prices from four major retailers (not named in the text; details in the paper's supplement, which we did not read). The text gives a period about every 28 days for 38 years."
  - "Cost per use calculator: cost per use = (price + upkeep a year x years - resale value) / (uses a year x years), from src/tools/cost-per-use-calculator/Tool.astro, checked 2026-12-07. Prices are US retail averages from the paper, not current prices: check today's prices yourself."
paper:
  title: "A pharmacist's role in increasing access to menstrual products: an education and advocacy approach"
  authors: "Potter K, Beal-Stahl J"
  journal: "Frontiers in Reproductive Health"
  year: 2024
  doi: "10.3389/frph.2024.1364698"
  url: "https://www.frontiersin.org/journals/reproductive-health/articles/10.3389/frph.2024.1364698/full"
  licence: "CC BY"
  reviewed: true
---

Period products are a steady cost that most people never add up. A 2024 paper in *Frontiers in Reproductive Health* by two US pharmacists did add it up: from prices at four large retailers it worked out what pads, tampons, discs, cups and period underwear cost **per year** and **over a lifetime** of 456 periods, and concluded that reusable products are the cheapest over time. We put every column of that table through fibub's [[cost-per-use-calculator]], which spreads a price over the number of times something is used. Five of the seven columns agree with themselves to within rounding. The other two, cups and reusable discs, do not: their "per year" figure is the price of a single item, about eight times what they cost a year on the table's own lifetime numbers. On the lifetime figures a cup costs **50 cents a period** against **$5.31** for pads, so the paper's conclusion is, if anything, understated. Log the periods themselves with the [[period-tracker]], and compare pack sizes in the shop with [[unit-price]].

## The paper in brief

The article is a short Perspective on period poverty, the safety of the main products, and what pharmacists can do: talk patients through the options, push for tax exemptions and free products in schools, and explain that health savings accounts can pay for them. Its Table 1 compares five product types on material, how long one can be worn (4 to 8 hours for pads and tampons, up to 12 hours for discs, cups and underwear), safety notes and cost.

The cost rows are the part a tool can check. Two footnotes set the rules: the yearly cost assumes **5 days a period and 12 periods a year**, and the lifetime cost assumes **456 periods**, which is exactly 38 years at 12 a year. Discs and underwear come in both disposable and reusable forms, so their columns carry two numbers each, written disposable/reusable (the table does not label the order, but the cheaper number belongs with the reusable form in both cases). The text sums up: reusable products are the most cost-effective over time.

## Checked with the tools

The Cost per use calculator asks for a price, how many times you use something (per week, month or year), how many years you keep it, any resale value and any upkeep a year. It returns the total, the number of uses, the cost per use and the cost per year and month. Here one "use" is one period. Everything below is **recomputation** from the printed table, not new prices.

**Step 1: does each lifetime cost equal 38 years of the yearly cost?** If the yearly cost is a true yearly average, typing it as upkeep a year for 38 years should give back the lifetime figure. The yearly figures are rounded to the dollar, so each carries ±$0.50, or ±$19 over 38 years: that is the rounding budget.

| Product | Per year (printed) | Per year x 38 | Lifetime (printed) | Difference | Lifetime / per year |
|---|---|---|---|---|---|
| Pads | $64 | $2,432 | $2,420 | +12 | 37.8 |
| Tampons | $71 | $2,698 | $2,684 | +14 | 37.8 |
| Discs, disposable | $158 | $6,004 | $5,990 | +14 | 37.9 |
| Underwear, disposable | $178 | $6,764 | $6,772 | −8 | 38.0 |
| Underwear, reusable | $21 | $798 | $802 | −4 | 38.2 |
| Discs, reusable | $29 | $1,102 | $232 | +870 | 8.0 |
| Cups | $28 | $1,064 | $228 | +836 | 8.1 |

Five columns land inside the ±$19 budget, so for them the yearly figure is simply the lifetime figure divided by 38 and rounded. The cup and the reusable disc miss by more than $800 (Figure 1).

<!-- fig:agree -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Five of the seven product columns sit on the line where lifetime cost equals the yearly cost times 38 years. Cups (28 a year, 228 a lifetime) and reusable discs (29 and 232) sit far below it, at about one eighth." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Table 1: lifetime cost against yearly cost x 38</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Table 1: lifetime cost against yearly cost x 38</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="208.6" y2="208.6" style="stroke:var(--line)"/><text x="52" y="212.6" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="145.1" y2="145.1" style="stroke:var(--line)"/><text x="52" y="149.1" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="81.7" y2="81.7" style="stroke:var(--line)"/><text x="52" y="85.7" text-anchor="end" style="fill:var(--muted)">6e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">6e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Yearly cost x 38 years (US$)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Printed lifetime cost (US$)</text><path d="M58 272L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><circle cx="227.5" cy="195.3" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="246.1" cy="186.9" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="476.6" cy="82" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="529.5" cy="57.2" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="113.6" cy="246.6" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="134.8" cy="264.6" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="132.2" cy="264.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">Where the two agree</text><circle cx="225.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="236.8" y="40" style="fill:var(--muted)">Disposables, reusable underwear</text><circle cx="475" cy="36" r="4" style="fill:var(--c-tools)"/><text x="486" y="40" style="fill:var(--muted)">Cups, reusable discs</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Each product column of the paper's Table 1: its yearly cost times 38 years (456 periods at 12 a year) against its printed lifetime cost. On the dashed line the two agree. Our arithmetic with the Cost per use calculator's formula.</figcaption></figure>
<!-- /fig:agree -->

**Step 2: what the two odd columns are.** For both, the lifetime figure is about **eight times** the yearly one: 232 ÷ 29 = 8.00, and 228 ÷ 28 = 8.14, which allowing for the dollar rounding fits anything from 7.98 to 8.31. The simplest reading is that the "per year" figure is the **price of one cup or one disc**, and the lifetime figure buys **eight of them**, one every 57 periods, or every 4.75 years. Any cup price from $28.44 to $28.49 rounds to the $28 shown and, times eight, to the $228 shown; we use $28.50 below as the round figure. The paper does not say how long a cup lasts or how many it assumed, so this is **our reading**, but no other whole number of items fits both columns. Reusable underwear, by contrast, is costed as a yearly spend ($802 ÷ 38 = $21.11) like the disposables.

**Step 3: the comparison in the tool.** Item A, pads: price 2,420, used 12 times a year, kept 38 years. Item B, cup: price 228, the same 12 times a year for 38 years. The calculator gives:

| | Pads | Cup |
|---|---|---|
| Total cost of owning | 2,420.00 | 228.00 |
| Number of uses (periods) | 456 | 456 |
| Cost per use | 5.31 | 0.500 |
| Cost per year | 63.68 | 6.00 |
| Cost per month | 5.31 | 0.50 |

"Cup is cheaper per use, by 4.81 a use (91% less)." Read from the yearly row, a cup looks like 2.3 times cheaper than pads ($64 against $28). Over a lifetime it is **10.6 times** cheaper, and tampons ($5.89 a period) 11.8 times. If the $28 really were a yearly cost the cup would come to $1,064 over 38 years, $2.33 a period (Figure 2). A single $28.50 cup pays for itself after **5.4 periods** of pads at the paper's average.

<!-- fig:spend -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Pads climb steadily to 2,420 dollars over 38 years. A cup bought every 4.75 years steps up to 228 dollars. Read as 28 dollars a year, the cup line would reach 1,064 dollars." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What 38 years of periods cost: pads against cups</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What 38 years of periods cost: pads against cups</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">2.5e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="186.4" x2="186.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="186.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="314.8" x2="314.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="314.8" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="443.3" x2="443.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="443.3" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Years of periods (12 a year)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Money spent so far (US$)</text><path d="M58 272L546 57.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 269.5L119 269.5L119 266.9L180 266.9L180 264.4L241 264.4L241 261.9L302 261.9L302 259.3L363 259.3L363 256.8L424 256.8L424 254.3L485 254.3L485 251.8L546 251.8L546 251.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 272L546 177.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Pads, 63.68 a year</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="229.6" y="40" style="fill:var(--muted)">Cup at 28.50, new every 4.75 years</text><line x1="484.4" x2="496.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="500.4" y="40" style="fill:var(--muted)">Cup if 28 were a yearly cost</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Money spent over a menstruating lifetime. Pads at the paper's lifetime average; a cup at 28.50 bought again every 4.75 years (8 cups, our reading of the 228 lifetime figure); and the cup line the yearly row would imply if read literally.</figcaption></figure>
<!-- /fig:spend -->

**Step 4: the period count.** The text says a period comes about every 28 days for 38 years. A 28-day cycle gives 13.04 periods a year, or **496 in 38 years**; the 456 in footnote b matches 12 a year from footnote a instead. That makes every lifetime cost in the table about 8.7 % low for someone with a true 28-day cycle; it moves no product's rank, and the cup's lead over pads stays the same in proportion.

## How we made the graphs

The script `scripts/blog-figures/menstrual-products-cost-table-cups-28-a-year-is-one-cup-not-a-yearly-cost.mjs` holds the calculator's own formula, copied line for line from `read()` in `src/tools/cost-per-use-calculator/Tool.astro` (the tool keeps its maths inside the page). It runs every product through it twice, once with the lifetime figure as the price and once with the yearly figure as upkeep, and prints the differences, the rounding budget and the number of items. Figure 1 plots the two against each other. Figure 2 draws spending over 38 years: pads at the lifetime average, a cup bought again every 4.75 years (**our assumption**, from Step 2), and the cup line the yearly row would imply if read literally.

## How we test the maths

`tests/tools/cost-per-use-calculator.mjs` already checks the page in a browser: the default boots come to 0.577 and 0.442 a use, monthly use is switched correctly, zero uses gives a message and a resale value above the price is refused. New with this article, a browser-free block at the top of the same file runs the calculator's formula on this table: pads at 2,420 over 456 periods give 5.307 a period and 63.68 a year, a cup at 228 gives 0.500 and 6.00, the cup row read as $28 a year would total 1,064, and one $28.50 cup kept 4.75 years is again 0.500 a period.

## Check it yourself

1. Open the [[cost-per-use-calculator]]. For **Item A** type Name Pads, **Price** 2420, **Times you use it** 12, **...per** year, **Years you will keep it** 38, and 0 for resale and upkeep.
2. For **Item B** type Name Cup, **Price** 228, **Times you use it** 12, **...per** year, **Years you will keep it** 38, and 0 for the rest.
3. The headline reads **Pads: 5.31 a use, Cup: 0.500 a use**, and the line below it "Cup is cheaper per use, by 4.81 a use (91% less)". The table shows 456 uses each and 63.68 against 6.00 a year.
4. Now change Item B to **Price** 0 and **Upkeep a year** 28: the cup becomes 2.33 a use and 1,064.00 in total, which is what the yearly row would mean if taken literally.
5. Try your own numbers: the price of the cup you would buy, 12 (or 13) periods a year and the years you expect it to last.

## What researchers can use it for

- **Check cost tables before quoting them.** Any table with a yearly and a lifetime column over a stated horizon checks itself: the ratio should equal the horizon for consumables, and for durable goods it reveals how many replacements were assumed.
- **Keep the horizon explicit.** "Per year" means two different things for consumables and durables; per use (here, per period) puts both on one footing, and the cost-per-use framing is how the advantage of reusables shows up honestly.
- **State the replacement interval.** Quoted cup lifespans vary widely; at 2 years a $28.50 cup is 1.19 a period, at 10 years 0.24. A sensitivity line costs one sentence.
- **Use 13 periods a year when the text says 28 days.** Or say which convention is used; the two differ by 8.7 %.

## The fine print

The prices are US retail averages gathered by the authors in or before 2024 from retailers the text does not name; the details sit in a supplement we did not read. They are not current prices: check what products cost where you live. The eight-items reading of the cup and reusable disc columns is ours, chosen because it is the only whole number that fits both; the paper may have used a different lifespan and price combination with the same totals. The order of the two numbers in the disc and underwear columns is also inferred, not labelled. This is general money arithmetic, not health advice: comfort, access to clean water, skin sensitivity and medical conditions matter as much as cost, so ask a pharmacist or doctor which product suits you.
