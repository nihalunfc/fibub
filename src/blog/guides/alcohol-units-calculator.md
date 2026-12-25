---
title: "What is a unit of alcohol? Why UK units and US and Canadian standard drinks differ"
seoTitle: "What is a unit of alcohol? UK, US and Canada compared"
summary: "How volume and ABV become grams of alcohol, why a UK unit is 8 g but a US standard drink 14 g, how big real pours are, and what weekly guidance says."
tools: [alcohol-units-calculator, calorie-calculator, health-log, water-intake]
updated: 2026-12-06
sources:
  - "UK unit: 1 unit is 10 mL (8 g) of pure alcohol, so units = volume in mL x ABV% / 1000. UK Chief Medical Officers' low risk drinking guidelines (2016, gov.uk) advise not regularly drinking more than 14 units a week, spread over three or more days (checked 2026-12-05); NHS, Alcohol units (nhs.uk, checked 2026-12-05)."
  - "US standard drink: 14 g of pure alcohol (0.6 fl oz), NIAAA, What is a standard drink? (niaaa.nih.gov, checked 2026-12-05). The US Dietary Guidelines for Americans 2020-2025 say if adults drink, 2 drinks or fewer a day for men and 1 or fewer for women."
  - "Canadian standard drink: 17.05 mL (13.45 g) of pure alcohol, Canadian Centre on Substance Use and Addiction, Canada's Guidance on Alcohol and Health (ccsa.ca, 2023, checked 2026-12-05): 2 standard drinks or fewer a week is low risk, 3 to 6 moderate risk, 7 or more increasingly high risk."
  - "Pure alcohol weighs 0.789 g per mL; it has about 7 kcal per g (USDA, NHS). Calories from mixers, sugar and carbohydrates are not counted. Indian pegs are not a legal measure: a small peg is commonly 30 mL and a large 60 mL; the page uses the volume you type. This is not medical advice. Check the official source."
---

"One drink" sounds like a fixed amount, but a large glass of strong wine can hold three times the alcohol of a small one, and the word "unit" means different things in different countries. This article explains how the amount of alcohol in a drink is worked out from its size and strength, why the UK, the US and Canada count it differently, and how to read the weekly guidelines. It is general information and every figure is an estimate, not medical advice; if you are worried about your drinking, talk to a doctor or a health service. To see the rest of your daily calories, use the [[calorie-calculator]]; to note how you feel alongside what you drink, keep a [[health-log]]; and for the water you need on a hot day, try [[water-intake]].

## What it is

Every alcoholic drink is mostly water and flavour plus some **ethanol**, the alcohol itself. The label gives its strength as **ABV**, alcohol by volume: the percentage of the liquid that is pure alcohol. So the pure alcohol in a drink is

pure alcohol (mL) = volume (mL) × ABV ÷ 100.

Ethanol is lighter than water, about 0.789 g per mL, so grams = mL × 0.789.

Countries then count that alcohol in their own size of "drink":

- **UK unit**: 10 mL, or 8 g, of pure alcohol. Units = volume (mL) × ABV ÷ 1,000.
- **US standard drink**: 14 g, about 17.7 mL of pure alcohol.
- **Canadian standard drink**: 17.05 mL, or 13.45 g.

So one US drink is about 1.75 UK units, and one Canadian drink about 1.7.

Alcohol also carries energy, about **7 kcal per gram**, before any sugar in a mixer, a cider or a cocktail.

The weekly guidance also differs. The UK Chief Medical Officers advise not regularly drinking more than **14 units a week**, spread over three or more days. Canada's Guidance on Alcohol and Health (2023) describes **2 standard drinks or fewer a week** as low risk, 3 to 6 as moderate, and 7 or more as increasingly high. The US Dietary Guidelines speak per day. None of them describe a safe amount for driving: the only safe amount is none.

## How to use it

1. Choose **mL** or **US fl oz** under **Volume unit**.
2. In the first row, pick a drink from the list to fill its usual size and ABV, or type your own **Volume** and **ABV %**.
3. Set **Number a week** for that drink.
4. Press **Add a drink** for each other kind you have, and **Remove** for rows you do not need.
5. Read the UK units, US and Canadian standard drinks, pure alcohol, calories and the comparison with the UK and Canadian guidance.
6. Press **Copy result** or **Download CSV** to keep a record.

## A worked example

A week with two large 250 mL glasses of 13.5 % wine, three 330 mL bottles of 5 % beer and two 30 mL pegs of 40 % whisky.

- Each glass of wine: 250 × 13.5 ÷ 1,000 = **3.375 units**; two glasses = 6.75.
- Each beer: 330 × 5 ÷ 1,000 = **1.65 units**; three = 4.95.
- Each peg: 30 × 40 ÷ 1,000 = **1.2 units**; two = 2.4.
- Total: 6.75 + 4.95 + 2.4 = **14.1 UK units**, just over the UK's 14.

The same week in other measures:

- Pure alcohol: **141 mL**, or 141 × 0.789 = **111.2 g**.
- US standard drinks: 111.2 ÷ 14 = **7.9**.
- Canadian standard drinks: 141 ÷ 17.05 = **8.3**, in Canada's "increasingly high" band.
- Energy from the alcohol alone: 111.2 × 7 ≈ **779 kcal**.

Seven drinks in the week, but more than 14 units, because the wine glasses are large and strong.

## Checked with the tools

The tool's arithmetic lives inside `src/tools/alcohol-units-calculator/Tool.astro`, so the chart script copies its unit formula (volume × ABV ÷ 1,000) and its conversions (0.789 g per mL, 14 g, 17.05 mL and 7 kcal per g) line for line and names that file. Run in Node, it gave the totals above: 14.1 units, 141 mL, 111.2 g, 7.9 US drinks, 8.3 Canadian drinks and 779 kcal. The chart shows how many UK units one drink holds as its strength changes, for four common pour sizes. A 250 mL glass of 14 % wine holds 3.5 units, more than a pint of 5 % beer (2.84).

<!-- fig:pours -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Units rise in a straight line with strength; a 568 mL pint of 5 % beer is 2.84 units and a 250 mL glass of 14 % wine is 3.5 units." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>UK units in one drink</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">UK units in one drink</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6</text><line x1="123.1" x2="123.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="123.1" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="204.4" x2="204.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="204.4" y="269" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="285.7" x2="285.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="285.7" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="367.1" x2="367.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="367.1" y="269" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="529.7" x2="529.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="529.7" y="269" text-anchor="middle" style="fill:var(--muted)">17.5</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Strength (ABV %)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">UK units per drink</text><path d="M58 194.6L74.3 185.1L90.5 175.5L106.8 165.9L123.1 156.4L139.3 146.8L155.6 137.3L171.9 127.7L188.1 118.1L204.4 108.6L220.7 99L236.9 89.5L253.2 79.9L269.5 70.3L285.7 60.8L302 51.2L318.3 41.7L334.5 32.1L350.8 22.5L367.1 13L383.3 3.4L399.6 -6.2L415.9 -15.7L432.1 -25.3L448.4 -34.8L464.7 -44.4L480.9 -54L497.2 -63.5L513.5 -73.1L529.7 -82.6L546 -92.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 226.8L74.3 222.5L90.5 218.3L106.8 214.1L123.1 209.9L139.3 205.7L155.6 201.5L171.9 197.3L188.1 193.1L204.4 188.9L220.7 184.7L236.9 180.5L253.2 176.3L269.5 172L285.7 167.8L302 163.6L318.3 159.4L334.5 155.2L350.8 151L367.1 146.8L383.3 142.6L399.6 138.4L415.9 134.2L432.1 130L448.4 125.8L464.7 121.5L480.9 117.3L497.2 113.1L513.5 108.9L529.7 104.7L546 100.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 218.7L74.3 213.1L90.5 207.6L106.8 202L123.1 196.5L139.3 190.9L155.6 185.3L171.9 179.8L188.1 174.2L204.4 168.7L220.7 163.1L236.9 157.6L253.2 152L269.5 146.5L285.7 140.9L302 135.3L318.3 129.8L334.5 124.2L350.8 118.7L367.1 113.1L383.3 107.6L399.6 102L415.9 96.5L432.1 90.9L448.4 85.4L464.7 79.8L480.9 74.2L497.2 68.7L513.5 63.1L529.7 57.6L546 52" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 234.3L74.3 231.4L90.5 228.4L106.8 225.5L123.1 222.5L139.3 219.6L155.6 216.7L171.9 213.7L188.1 210.8L204.4 207.8L220.7 204.9L236.9 201.9L253.2 199L269.5 196L285.7 193.1L302 190.2L318.3 187.2L334.5 184.2L350.8 181.3L367.1 178.3L383.3 175.4L399.6 172.5L415.9 169.5L432.1 166.6L448.4 163.6L464.7 160.7L480.9 157.7L497.2 154.8L513.5 151.8L529.7 148.9L546 146" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Pint, 568 mL</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">Large glass, 250 mL</text><line x1="333.2" x2="345.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="349.2" y="40" style="fill:var(--muted)">Can, 330 mL</text><line x1="438.4" x2="450.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="454.4" y="40" style="fill:var(--muted)">Wine glass, 175 mL</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Units = volume (mL) x ABV / 1,000, the formula copied from the tool, for four pour sizes from 3 % to 18 % ABV. An estimate for comparing drinks, not medical advice.</figcaption></figure>
<!-- /fig:pours -->

## Where it is used

- **Reading labels.** UK bottles and cans often print units; the formula checks them and works for drinks that do not.
- **Hospitality.** Bar staff and event planners compare drinks and pour sizes.
- **Health check-ins.** Doctors and nurses often ask for a weekly total in units or standard drinks.

## Common mistakes

- **Counting glasses, not alcohol.** A "glass" of wine can be 125, 175 or 250 mL. Measure your usual pour once.
- **Ignoring strength.** Craft beers at 7 % or more hold far more than a standard lager.
- **Mixing up countries.** 2 US drinks is about 3.5 UK units, not 2.
- **Saving up the week.** The UK guidance says to spread drinking over three or more days, not drink 14 units in one evening.

## Questions people ask

**Why is a UK unit so much smaller than a US drink?** The NHS describes a UK unit as about what an average adult processes in an hour. The US 14 g is what NIAAA finds in a typical serving: 12 fl oz of 5 % beer, 5 fl oz of 12 % wine or 1.5 fl oz of 40 % spirits. Neither is "right".

**Does the calorie figure include the mixer?** No. Only the alcohol's own energy is counted; sugary mixers can add a lot more.

**Can this tell me if I am fit to drive?** No. It does not estimate blood alcohol. Do not drive after drinking.
