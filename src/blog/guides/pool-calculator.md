---
title: "What ppm means in pool water, and why every dose starts with volume"
seoTitle: "What does ppm mean in a pool? Pool chemistry explained"
summary: "Parts per million in plain words, why pool volume uses the average depth, how product strength changes a chlorine dose, and what pH and alkalinity do."
tools: [pool-calculator, electricity-cost, heating-btu-calculator, mulch-calculator]
updated: 2026-12-06
sources:
  - "US CDC, Home Pool and Hot Tub Water Treatment and Testing (cdc.gov/healthy-swimming/about/home-pool-and-hot-tub-water-treatment-and-testing.html, checked 2026-12-05): pH 7.0 to 7.8; free chlorine at least 1 ppm in pools (2 ppm if cyanuric acid is used) and at least 3 ppm in hot tubs. The page gives no alkalinity range. Check the official source."
  - "Volume: rectangle L x W x average depth; round pi x r2; oval pi x (L/2) x (W/2); kidney 0.45 x (width A + width B) x length, a supplier rule of thumb that is only approximate. 1 US gallon = 3.785 litres."
  - "Chlorine dose: ppm (mg/L) x litres / 1,000 = grams of available chlorine, divided by the product strength; liquid chlorine is taken as the percent in grams per 100 mL (12.5% = 125 g per litre), which may differ from your label. Sodium bicarbonate raises alkalinity 1 ppm per 1.68 mg/L (formula masses 84 / 50). The 80 to 120 ppm alkalinity target is a common manufacturer figure that fibub could not confirm on an official page. The pH dose of 12 oz per 10,000 gal per 0.2 is only an editable example: pH change depends on the product and on alkalinity, so use your label. Follow the product label."
---

Pool test kits speak in "ppm", and chemical labels speak in ounces per 10,000 gallons, and the bridge between them is the volume of water in your pool. This article explains what the numbers mean, so you can see where the pool calculator's doses come from and spot a dose that looks wrong before it goes in the water. It is for home pool owners, hot tub owners and anyone looking after a small club or holiday pool. Pool chemicals are dangerous: always follow the product label, never mix chemicals, and check the official source for the levels where you live. To see what the pump costs to run, use [[electricity-cost]]; to size a pool heater, try the [[heating-btu-calculator]]; and for the beds around the pool, the [[mulch-calculator]].

## What it is

**ppm means parts per million.** In water, 1 ppm is 1 milligram of a substance in each litre, because a litre of water weighs about a million milligrams. So "3 ppm of free chlorine" means 3 mg of active chlorine in every litre. The US CDC asks for at least 1 ppm in a pool (2 ppm if a stabiliser, cyanuric acid, is used) and 3 ppm in a hot tub, with pH between 7.0 and 7.8.

**Every dose is volume × change.** To raise a level by Δ ppm in V litres you need:

grams of active chemical = Δ ppm × V litres ÷ 1,000

That is why the volume must be right first: a pool measured 20% too big gets 20% too much chemical.

**Volume = surface area × average depth.** Most pools slope, so the calculator takes the average of the shallow and deep ends. Areas are length × width for a rectangle, π × radius² for a circle, π × (length ÷ 2) × (width ÷ 2) for an oval, and a rough rule of thumb, 0.45 × (sum of the two lobe widths) × length, for a kidney. One cubic metre is 1,000 litres; one US gallon is 3.785 litres.

**Products are only part chlorine.** The percent on the label is the share of available chlorine. Granules are measured by weight, so 56% dichlor needs 1 ÷ 0.56 = 1.79 g of product for each gram of chlorine. Liquid chlorine is measured by volume: the tool treats 12.5% as 125 g of chlorine per litre.

**Alkalinity and pH.** Total alkalinity is the water's buffer, which stops pH from swinging. Baking soda (sodium bicarbonate) raises it: 1.68 mg/L of baking soda adds 1 ppm, from the ratio of the formula masses, 84 ÷ 50. pH is harder, because how far a dose moves it depends on the product and on the alkalinity, so the calculator counts steps of 0.2 and asks for your label's dose per step.

## How to use it

1. Choose **Units** and **Shape**, then type the sizes and the **Shallow end depth** and **Deep end depth** (water depth, not wall height).
2. Check the volume line in litres and US gallons.
3. Pick a chlorine **Product** and type **Free chlorine now (ppm)** and **Free chlorine wanted (ppm)** from your test kit.
4. Type **pH now**, **pH wanted** and your product's label dose for each 0.2 step.
5. Type **Alkalinity now (ppm)** and **Alkalinity wanted (ppm)**.
6. Read each dose, then **Copy result**. Add one chemical at a time with the pump running, wait and retest.

## A worked example

An oval pool, **8 m** long and **4 m** wide, is **1.0 m** deep at one end and **1.6 m** at the other.

- **Area:** π × 4 × 2 = 25.13 m². **Average depth:** 1.3 m. **Volume:** 32.67 m³ = **32,673 litres**, about **8,631 US gallons**.
- **Chlorine:** the test shows 1.5 ppm and you want 3 ppm, a rise of 1.5 ppm. That needs 1.5 × 32,673 ÷ 1,000 = 49.0 g of chlorine. With **56% dichlor**, 49.0 ÷ 0.56 = **about 88 g** (3.1 oz). With 10% liquid chlorine it would be about 490 mL.
- **Alkalinity:** from 60 to 90 ppm is a rise of 30 ppm: 30 × 1.68 × 32.673 = **about 1,647 g** of baking soda (3.63 lb).
- **pH:** from 7.8 to 7.4 is 0.4, which is **2 steps** of 0.2. With a label dose of 340.2 g per 37,850 litres per step (the 12 oz example, in metric), this pool needs about 293.6 g a step, so 587.3 g in all: add half, retest, then the rest.

## Checked with the tools

Every figure above came from the calculator's own code, `src/lib/everyday/pool-calculator.ts`, run in Node: `poolArea()` and `poolLitres()` gave 32,673 litres, `chlorineDose()` 87.5 g of dichlor and 490 mL of 10% liquid, `bicarbG()` 1,647 g and `phSteps()` 2 steps. The script `scripts/blog-figures/pool-calculator-guide.mjs` then asked `chlorineDose()` how much of each product raises a 10,000-gallon pool by 1 ppm.

<!-- fig:products -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="For 1 ppm in 10,000 gallons: Liquid 10% 379, Liquid 12.5% 303, Cal-hypo 65% 58, Dichlor 56% 68, Trichlor 90% 42 (mL for liquids, g for solids)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Raising free chlorine 1 ppm in 10,000 US gallons</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Raising free chlorine 1 ppm in 10,000 US gallons</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178.3" y2="178.3" style="stroke:var(--line)"/><text x="52" y="182.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="132.6" y2="132.6" style="stroke:var(--line)"/><text x="52" y="136.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="86.9" y2="86.9" style="stroke:var(--line)"/><text x="52" y="90.9" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="41.1" y2="41.1" style="stroke:var(--line)"/><text x="52" y="45.1" text-anchor="end" style="fill:var(--muted)">400</text><line x1="106.8" x2="106.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="106.8" y="241" text-anchor="middle" style="fill:var(--muted)">Liquid 10%</text><line x1="204.4" x2="204.4" y1="224" y2="228" style="stroke:var(--muted)"/><text x="204.4" y="241" text-anchor="middle" style="fill:var(--muted)">Liquid 12.5%</text><line x1="302" x2="302" y1="224" y2="228" style="stroke:var(--muted)"/><text x="302" y="241" text-anchor="middle" style="fill:var(--muted)">Cal-hypo 65%</text><line x1="399.6" x2="399.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="399.6" y="241" text-anchor="middle" style="fill:var(--muted)">Dichlor 56%</text><line x1="497.2" x2="497.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="497.2" y="241" text-anchor="middle" style="fill:var(--muted)">Trichlor 90%</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Product</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">mL (liquids) or g (solids)</text><circle cx="106.8" cy="51" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="85.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="197.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="193.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="204.8" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>How much of each product the calculator gives to raise free chlorine by 1 ppm in 10,000 US gallons (37,854 litres): millilitres for liquid chlorine, grams for granules and tablets. Worked out with chlorineDose() from the tool; real products vary, so follow the label.</figcaption></figure>
<!-- /fig:products -->

The weakest product, 10% liquid, needs about 379 mL for the same job that 42 g of 90% trichlor does. While checking, we also fixed one case in the tool: a target of 0 ppm used to give a negative dose; it now says no chlorine is needed.

## Where it is used

- **Home pools and hot tubs.** Weekly testing and dosing, and shocking after heavy use or rain.
- **Holiday lets and small clubs** with a pool but no full-time pool technician.
- **Chemistry lessons.** Parts per million, formula masses and dilution are all in one real problem.

## Common mistakes

- **Using wall height instead of water depth.** The water sits some way below the top edge, so the volume comes out too big.
- **Treating all chlorine as the same.** Using 65% granules in the amount worked out for 12.5% liquid would give about five times too much chlorine.
- **Adding everything at once.** Chemicals can react with each other. Add one, let it circulate, retest, then the next.
- **Chasing pH before alkalinity.** With low alkalinity pH swings easily; many owners fix alkalinity first.

## Questions people ask

**Why is ppm the same as mg/L?** Because a litre of water has a mass of about one kilogram, or one million milligrams.

**Why does my label give a different amount?** Products differ in strength and some contain stabiliser. The label is the final word.
