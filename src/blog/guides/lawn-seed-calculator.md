---
title: "What N-P-K means on a fertiliser bag, and how lawn seeding rates work"
seoTitle: "N-P-K on a fertiliser bag and lawn seeding rates explained"
summary: "How seed rates per area are set, why overseeding needs about half as much, what the three N-P-K numbers mean, and how to turn a nitrogen target into kilograms of product."
tools: [lawn-seed-calculator, seeding-rate-calculator, fertiliser-blend-calculator, irrigation-scheduler]
updated: 2026-12-06
sources:
  - "Seed rates by grass type (lb per 1000 sq ft, new lawn and overseeding) are rounded typical ranges from university extension lawn guides (for example Penn State Extension and University of Maryland Extension), from general knowledge and not re-checked line by line on 2026-12-05. The seed bag label always comes first. Check the official source."
  - "Fertiliser maths: nitrogen needed = target N x area; product = nitrogen needed divided by the label's N percent. The advice not to exceed about 1 lb N per 1000 sq ft per application of quick-release fertiliser is the usual extension rule of thumb, not re-checked on 2026-12-05. 1 lb per 1000 sq ft = 0.488 kg per 100 m2."
---

Garden centre shelves are full of numbers: "sow at 35 g per m²", "20-5-10", "covers 400 m²". This guide explains what those numbers mean and how they turn into the amount of seed and fertiliser to buy, so you neither run short halfway across the lawn nor waste a bag. For sowing fields or crops rather than a lawn, the [[seeding-rate-calculator]] works with seeds per area and germination; to mix your own fertiliser from single products, use the [[fertiliser-blend-calculator]]; and new seed needs steady moisture, which the [[irrigation-scheduler]] helps you plan.

## What it is

**Seeding rate** is the weight of seed per area. In North America it is written as pounds per 1000 square feet; in metric countries as kilograms per 100 m² or grams per m². Both say the same thing: 1 lb per 1000 sq ft is about 0.488 kg per 100 m², or 4.9 g per m².

Rates differ between grasses mostly because seeds differ in size. A pound of Kentucky bluegrass holds far more seeds than a pound of tall fescue or ryegrass, so bluegrass is sown at 2 to 3 lb per 1000 sq ft while tall fescue needs 6 to 8. **Overseeding** a thin lawn uses roughly half the new-lawn rate, because existing grass already covers part of the ground.

The sum is simply

**seed = (area ÷ 1000) × rate** (US), or **seed = (area ÷ 100) × rate** (metric).

**N-P-K** is the three numbers on every fertiliser bag: the percentage by weight of **nitrogen (N)**, **phosphate (P)** and **potash (K)**. A 20-5-10 bag is 20% nitrogen. Lawns mostly respond to nitrogen, so lawn advice is given as a nitrogen target, such as 1 lb N per 1000 sq ft (about 0.5 kg per 100 m²) in one application. To find the product:

**nitrogen needed = target × area**, then **product = nitrogen needed ÷ (N% ÷ 100)**.

## How to use it

1. Choose US units or metric, and type the area that will actually be sown, leaving out beds, paths and paving.
2. Pick the grass and whether it is a new lawn or an overseed. The middle of the typical range fills in.
3. If your bag gives a different rate, type it over the suggested one.
4. Enter your seed bag size to see how many bags to buy.
5. Type the fertiliser's N-P-K label and the nitrogen you want to apply, then read the product weight and bags.
6. If a warning appears, lower the nitrogen target or split it into two feeds.

## A worked example

A **150 m²** back garden in metric.

**Overseeding with perennial ryegrass.** The typical overseed range is 3 to 5 lb per 1000 sq ft, so the middle is 4 lb, shown as **1.95 kg per 100 m²**. Seed = 150 ÷ 100 × 1.95 = 2.925, which the page shows as **2.92 kg**. With 2.5 kg bags that is **2 bags**.

**If it were a new lawn of tall fescue** instead, the middle rate of 7 lb per 1000 sq ft shows as 3.42 kg per 100 m², giving 150 ÷ 100 × 3.42 = **5.13 kg**, or 3 bags of 2.5 kg.

**Feeding with a 29-0-4 fertiliser** at 0.5 kg of nitrogen per 100 m²: nitrogen needed = 0.5 × 1.5 = **0.75 kg**. Product = 0.75 ÷ 0.29 = **2.59 kg**, about a quarter of a 10 kg bag. Spread half walking one way and half at right angles.

## Checked with the tools

Every number above came from the calculator's own functions (`seedNeeded`, `productFor` and `bags` in `src/lib/everyday/lawn-seed-calculator.ts`), run in Node by `scripts/blog-figures/lawn-seed-calculator-guide.mjs` the same way the page does in metric. The chart shows how much product it takes to deliver the same 0.5 kg of nitrogen as the label strength changes.

<!-- fig:npk -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="The weaker the label, the more you spread: 5.0 kg of a 10 % product but 1.72 kg of a 29 % product for the same nitrogen." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Fertiliser needed for 0.5 kg of nitrogen per 100 m²</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Fertiliser needed for 0.5 kg of nitrogen per 100 m²</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="185.6" y2="185.6" style="stroke:var(--line)"/><text x="52" y="189.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="147.2" y2="147.2" style="stroke:var(--line)"/><text x="52" y="151.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="108.8" y2="108.8" style="stroke:var(--line)"/><text x="52" y="112.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="70.4" y2="70.4" style="stroke:var(--line)"/><text x="52" y="74.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">10</text><line x1="117.5" x2="117.5" y1="224" y2="228" style="stroke:var(--muted)"/><text x="117.5" y="241" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="236.5" x2="236.5" y1="224" y2="228" style="stroke:var(--muted)"/><text x="236.5" y="241" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="355.6" x2="355.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="355.6" y="241" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="474.6" x2="474.6" y1="224" y2="228" style="stroke:var(--muted)"/><text x="474.6" y="241" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Nitrogen on the label (first N-P-K number, %)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">kg of product per 100 m²</text><line x1="117.5" x2="117.5" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="121.5" y="44" text-anchor="start" style="fill:var(--muted)">10-10-10</text><line x1="343.7" x2="343.7" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="347.7" y="44" text-anchor="start" style="fill:var(--muted)">29-0-4</text><path d="M58 32L69.9 64L81.8 86.9L93.7 104L105.6 117.3L117.5 128L129.4 136.7L141.3 144L153.2 150.2L165.1 155.4L177 160L188.9 164L200.8 167.5L212.7 170.7L224.6 173.5L236.5 176L248.4 178.3L260.3 180.4L272.2 182.3L284.1 184L296 185.6L308 187.1L319.9 188.4L331.8 189.7L343.7 190.9L355.6 192L367.5 193L379.4 194L391.3 194.9L403.2 195.8L415.1 196.6L427 197.3L438.9 198.1L450.8 198.7L462.7 199.4L474.6 200L486.5 200.6L498.4 201.2L510.3 201.7L522.2 202.2L534.1 202.7L546 203.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Product = nitrogen wanted ÷ nitrogen share, worked out with the calculator's own productFor(). Halving the nitrogen percentage doubles the weight to spread.</figcaption></figure>
<!-- /fig:npk -->

**One fix came out of this check.** In metric, the page pre-fills 0.5 kg of nitrogen per 100 m², but it compared the target with 1 lb per 1000 sq ft after converting, and 0.5 kg is 1.024 lb. So its own default showed an "over the limit" warning. The warning now uses 0.5 kg per 100 m² in metric and 1 lb per 1000 sq ft in US units, as the page's text says.

## Where it is used

- **New homes and renovations**, sowing bare soil after building work.
- **Spring or autumn overseeding** to thicken a tired or patchy lawn.
- **Sports pitches and parks**, where groundskeepers order seed and feed by area.
- **Landscapers' quotes**, where seed and fertiliser are costed per job.

## Common mistakes

- **Measuring the whole plot.** Take off beds, paths and the patio, or you will buy seed for ground that is not grass.
- **Sowing more "to be safe".** Too much seed crowds the seedlings, which then compete and thin out. Stay within the bag's range.
- **Reading the bag weight as nitrogen.** A 20 kg bag of 20-5-10 holds 4 kg of nitrogen, not 20.
- **Feeding new seed with a heavy dose.** Follow the label for seedlings; strong quick-release feeds can scorch them.

## Questions people ask

**Can I mix grass types?** Yes, many seed mixes do. Use the rate printed on the mix's bag rather than the rate for one grass.

**Does a slow-release fertiliser change the sum?** No, the nitrogen arithmetic is the same. Slow-release products are gentler, so labels may allow a little more per feed; check the official source and the bag.

**What do the P and K numbers do?** Phosphate helps roots, which is why "starter" fertilisers have a higher middle number, and potash helps the grass cope with stress such as drought and cold.
