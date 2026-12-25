---
title: "Saponification explained: SAP values, superfat and lye concentration in soap"
seoTitle: "SAP value, superfat and lye water in soap explained"
summary: "Why soap needs an exact amount of lye, what a SAP value and superfat mean, how lye concentration sets the water, and a checked example. Lye safety included."
tools: [soap-lye-calculator, candle-making-calculator, epoxy-resin-calculator, unit-converter]
updated: 2026-12-08
sources:
  - "Method: lye = sum of (oil weight x SAP value) x (1 - superfat %), divided by the lye's purity; water = lye x (100 - concentration) / concentration. KOH SAP = NaOH SAP x 56.1056 / 39.9971 (molar masses, about 1.403). Standard soap-making arithmetic."
  - "Default SAP values (g of NaOH per g of oil, for example olive 0.134, coconut 0.183, castor 0.128, shea 0.128) are typical figures from the SoapCalc-style tables soap makers use. NOT re-opened on 2026-12-08, and real oils vary by batch and supplier: check your supplier's sheet or the official source."
  - "Lye purity defaults (NaOH 100%, KOH 90%) and the 5% superfat and 33% lye concentration are common starting points, not rules."
---

Soap is the result of a chemical reaction between fats and an alkali called lye. Get the amounts right and you have a gentle bar; get them wrong and the bar can be greasy or can burn skin. This guide explains the numbers behind a cold-process recipe so you can understand what a lye calculator is doing: SAP values, superfat, purity and the water for the lye. Other craft sums: the [[candle-making-calculator]] for wax and fragrance, the [[epoxy-resin-calculator]] for resin, and the [[unit-converter]] for grams and ounces.

**Safety first.** Lye burns. Wear goggles, gloves and long sleeves, work in fresh air with children and pets away, add lye to water and never water to lye, use a heat-safe stainless steel or sturdy plastic jug (not aluminium), and read your lye supplier's safety data sheet. A calculator only does arithmetic: check your recipe against a second one and make a small test batch.

## What it is

**Saponification** is the reaction in which each fat molecule is split by the alkali into soap and glycerin. Each oil needs a different amount of lye to react completely. That amount is its **SAP value**: the grams of lye that fully soap 1 gram of the oil. Olive oil is about 0.134 g of sodium hydroxide per gram, coconut oil about 0.183. Potassium hydroxide (KOH, for soft or liquid soap) needs about 1.403 times as much as sodium hydroxide (NaOH, for bar soap), because of the different molar masses.

**Total lye = sum of oil weight x SAP value** gives the amount that would use up every drop of oil. Soap makers deliberately use less, so some oil is left over. This is the **superfat**, a percentage. At 5% superfat you use 95% of the full lye.

**Purity.** If the lye is not 100% pure, you must weigh more. The weight to measure is the pure amount divided by the purity.

**Water.** Lye is dissolved in water first. The **lye concentration** is lye divided by lye plus water. At 33% there is 1 part lye to 2.03 parts water. A lower concentration means more water, a batter that stays fluid longer and a soap that takes longer to dry.

## How to use it

1. Read the safety box at the top of the soap tool.
2. Choose NaOH or KOH and grams or ounces.
3. List your oils with their weights and check their SAP values.
4. Set superfat, lye concentration and purity.
5. Weigh the lye and water shown, add lye to water carefully, and follow your usual method.

## A worked example

Olive oil 500 g, coconut oil 200 g, castor oil 50 g and shea butter 150 g make 900 g of oils. Full lye: 500 x 0.134 + 200 x 0.183 + 50 x 0.128 + 150 x 0.128 = 67 + 36.6 + 6.4 + 19.2 = 129.2 g NaOH. At 5% superfat: 129.2 x 0.95 = 122.74 g. At 33% concentration, water = 122.74 x 67 / 33 = 249.2 g, which is 27.7% of the oil weight. The batter weighs about 1,272 g.

## Checked with the tools

The chart is produced by a script that calls `soap()` from `src/lib/everyday/soap-lye-calculator.ts`, the function behind the tool. It shows how, for the 900 g example, the lye and the water for 33% lye water both fall as the superfat rises from 0 to 20%. The tool's tests check 129.2 g at 0%, 122.74 g at 5%, 249.2 g of water and that KOH at 90% purity needs 191.5 g.

<!-- fig:superfat -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For the 900 g example the lye falls from 129.2 g at 0 % superfat to 122.7 g at 5 % and 103.4 g at 20 %; the water falls from 262.3 g to 249.2 g and 209.9 g." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Lye and water for 900 g of oils by superfat</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Lye and water for 900 g of oils by superfat</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0 %</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">5 %</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">10 %</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">15 %</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20 %</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Superfat (% of oils left unsoaped)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weight to measure (g)</text><line x1="180" x2="180" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="184" y="62" text-anchor="start" style="fill:var(--muted)">5 % superfat</text><path d="M58 75.4L82.4 77.1L106.8 78.9L131.2 80.7L155.6 82.5L180 84.2L204.4 86L228.8 87.7L253.2 89.5L277.6 91.3L302 93L326.4 94.8L350.8 96.6L375.2 98.3L399.6 100.1L424 101.8L448.4 103.7L472.8 105.4L497.2 107.2L521.6 108.9L546 110.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 165L82.4 165.9L106.8 166.8L131.2 167.6L155.6 168.5L180 169.4L204.4 170.3L228.8 171.1L253.2 171.9L277.6 172.8L302 173.7L326.4 174.6L350.8 175.4L375.2 176.3L399.6 177.2L424 178.1L448.4 178.9L472.8 179.8L497.2 180.7L521.6 181.5L546 182.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Water (33 % lye water)</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="258.4" y="40" style="fill:var(--muted)">Sodium hydroxide</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Grams of sodium hydroxide and of water (at 33 % lye concentration) for the 900 g example recipe as the superfat rises, from soap() in the soap lye tool. Both fall in straight lines: each extra percent of superfat removes 1.292 g of lye and 2.62 g of water.</figcaption></figure>
<!-- /fig:superfat -->

## Where it is used

- **Home soap making:** checking a recipe before you start.
- **Scaling recipes:** because SAP values are per gram, a double batch needs double the lye.
- **Swapping oils:** changing an oil changes the lye, so recalculate.
- **Teaching:** showing students a real use of ratios and percentages.

## Common mistakes

- **Using an oil's SAP value for a different oil.** Even similar oils differ; edit the table with your supplier's figure.
- **Using the NaOH value with KOH.** KOH needs about 1.4 times as much.
- **Forgetting purity.** KOH flakes are often about 90% pure.
- **Setting superfat to 0.** The soap can be harsh. Most recipes use a few percent.
- **Measuring by cups.** Always weigh.

## Questions people ask

**Why 33% lye concentration?** It is a common choice, not a rule: enough water to dissolve the lye and keep the batter workable. Some makers use less water.

**Does a higher superfat make milder soap?** A little more is gentler, but too much (over about 20%) gives soft soap that can go rancid.

**Can I use this for liquid soap?** Choose KOH, enter its purity and note that liquid soap methods differ; check a trusted recipe source.
