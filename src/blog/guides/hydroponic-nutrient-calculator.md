---
title: "EC vs ppm in hydroponics: what the numbers mean and how to dose"
seoTitle: "EC vs ppm in hydroponics: what the numbers mean"
summary: "Why one nutrient solution reads three different ppm numbers, how EC works, how to work out a dose from a target EC, and how to fix a reservoir that drifts."
tools: [hydroponic-nutrient-calculator, fertiliser-blend-calculator, solution-calculator, plant-spacing-calculator]
updated: 2026-12-08
sources:
  - "EC to ppm uses the three common meter factors: 500, 640 and 700. ppm = EC in mS/cm x factor. Standard conversions published by meter makers; not re-opened on 2026-12-08, so check your meter's manual."
  - "Dose and dilution are plain arithmetic. The EC rise per mL per litre (default 0.5) is an editable example, not a standard. Crop EC and pH ranges are common grower rules of thumb, not confirmed from one official source on 2026-12-08: check your nutrient's label."
---

Anyone growing in water soon meets two numbers: EC and ppm. This article explains what they mean, why your friend's meter says 700 when yours says 980 for the same tank, and how to turn a target into a dose. The hydroponic nutrient tool does the sums; for dry fertiliser mixes try the [[fertiliser-blend-calculator]], for general strengths and dilutions the [[solution-calculator]], and for how far apart to plant, the [[plant-spacing-calculator]].

## What it is

**EC** (electrical conductivity) measures how well the water carries an electric current. Dissolved salts, which is what nutrients are, make it conduct, so a higher EC means a stronger solution. It is written in mS/cm (millisiemens per centimetre); 1.4 mS/cm is the same as 1,400 µS/cm and the same as 1.4 dS/m.

**ppm** (parts per million) is not measured directly. A pen meter reads EC and multiplies it by a factor to show ppm. There are three common factors: **500**, **640** and **700**. So 1.4 mS/cm shows as 700, 896 or 980 ppm. The plants do not care which meter you use, but your numbers will not match someone else's unless you share the scale. Working in EC avoids the problem.

A **dose** is how much concentrated nutrient raises the EC of your water to the target. If 1 mL in a litre raises EC by **r**, the water you start with has EC **w** and you want **T**, the dose is **(T - w) / r** mL per litre. Dilution works the same way in reverse: to bring V litres at EC **E** down to **T** with water at EC **w**, add **V x (E - T) / (T - w)** litres.

## How to use it

1. Check your meter's scale, or read the EC value directly.
2. Pick a crop or type a target EC. Leafy greens like it low, fruiting plants higher. The ranges in the tool are rough starting points.
3. Measure the EC of your plain water and type it in.
4. Find your nutrient's "EC rise": add 1 mL to 1 litre of water, stir, and see how far EC goes up.
5. Type the volume in litres or US gallons and read the mL per litre and the total.
6. Later, type the reservoir volume and its EC to see how much water or fresh mix brings it back.

## A worked example

A 20 L lettuce tank with a target of EC 1.4, tap water at 0.2 and a nutrient that raises EC by 0.5 per mL per litre. Dose: (1.4 - 0.2) / 0.5 = **2.4 mL per litre**, which is **48 mL** in all. In a 10 US gallon tank (37.85 L) the same recipe is **90.8 mL**. A week later EC has climbed to 2.0: add 20 x (2.0 - 1.4) / (1.4 - 0.2) = **10 L** of plain water. If it had fallen to 0.9 and you have fresh mix at 2.8, add 20 x (1.4 - 0.9) / (2.8 - 1.4) = **7.1 L**.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/hydroponic-nutrient-calculator.ts`) in Node: `ecToPpm(1.4, 500 / 640 / 700)` gave 700, 896 and 980; `doseMl(1.4, 0.2, 0.5, 20)` gave 2.4 mL per litre and 48 mL; with 10 US gallons it gave 90.85 mL; `waterToDilute(20, 2.0, 1.4, 0.2)` gave 10 L and `mixToRaise(20, 0.9, 1.4, 2.8)` gave 7.14 L.

The chart asks `doseMl()` for the mL per litre needed at each target EC for three strengths of nutrient (EC rise 0.3, 0.5 and 0.8 per mL per litre) in water at EC 0.2. A stronger nutrient needs a smaller dose, and the lines rise in a straight line because the model assumes EC rises evenly with dose.

<!-- fig:dose -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A stronger nutrient (bigger EC rise per mL per litre) needs a smaller dose for the same target EC; each line is straight." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Nutrient needed for a target EC (water at EC 0.2)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Nutrient needed for a target EC (water at EC 0.2)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="221.5" y2="221.5" style="stroke:var(--line)"/><text x="52" y="225.5" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--line)"/><text x="52" y="175.1" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="120.6" y2="120.6" style="stroke:var(--line)"/><text x="52" y="124.6" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="214.9" x2="214.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="214.9" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="389.1" x2="389.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="389.1" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Target EC (mS/cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">mL per litre</text><path d="M58 245.1L75.4 238.4L92.9 231.6L110.3 224.9L127.7 218.2L145.1 211.5L162.6 204.7L180 198L197.4 191.3L214.9 184.6L232.3 177.8L249.7 171.1L267.1 164.4L284.6 157.6L302 150.9L319.4 144.2L336.9 137.4L354.3 130.7L371.7 124L389.1 117.3L406.6 110.5L424 103.8L441.4 97.1L458.9 90.4L476.3 83.6L493.7 76.9L511.1 70.2L528.6 63.5L546 56.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 255.9L75.4 251.8L92.9 247.8L110.3 243.7L127.7 239.7L145.1 235.7L162.6 231.6L180 227.6L197.4 223.6L214.9 219.5L232.3 215.5L249.7 211.5L267.1 207.4L284.6 203.4L302 199.3L319.4 195.3L336.9 191.3L354.3 187.2L371.7 183.2L389.1 179.2L406.6 175.1L424 171.1L441.4 167.1L458.9 163L476.3 159L493.7 154.9L511.1 150.9L528.6 146.9L546 142.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 261.9L75.4 259.4L92.9 256.9L110.3 254.3L127.7 251.8L145.1 249.3L162.6 246.8L180 244.3L197.4 241.7L214.9 239.2L232.3 236.7L249.7 234.2L267.1 231.6L284.6 229.1L302 226.6L319.4 224.1L336.9 221.5L354.3 219L371.7 216.5L389.1 214L406.6 211.5L424 208.9L441.4 206.4L458.9 203.9L476.3 201.4L493.7 198.8L511.1 196.3L528.6 193.8L546 191.3" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Rise 0.3 per mL/L</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">Rise 0.5 per mL/L</text><line x1="354.8" x2="366.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="370.8" y="40" style="fill:var(--muted)">Rise 0.8 per mL/L</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. mL of nutrient per litre for target ECs from 0.6 to 3.4 mS/cm, for three nutrient strengths. The 0.5 line gives 2.4 mL per litre at EC 1.4. Recomputed from the tool's own code; the strengths are examples, not products.</figcaption></figure>
<!-- /fig:dose -->

## Where it is used

- **Home hydroponic towers and kitchen-counter systems.** To keep greens and herbs at the right strength.
- **Hobby greenhouses.** Where fruiting plants need a stronger solution as they grow.
- **School and community projects.** Where several people share one meter and need a common scale.
- **Aquaponics and aquariums.** Where EC or TDS tells you about dissolved solids.

## Common mistakes

- **Mixing up scales.** Compare ppm only when both use the same factor, or work in EC.
- **Ignoring tap water.** Hard water already has EC, so your nutrient dose should be smaller.
- **Using the wrong EC rise.** Measure your own product instead of trusting a default.
- **Never checking pH.** Strength is only half of it; roots take up nutrients best in a narrow pH range, often about 5.5 to 6.5.
- **Adding nutrient when EC is high.** Plants drink water faster than salts, so a high EC usually needs plain water.

## Questions people ask

**What is a good EC for seedlings?** Often lower than for full plants, around 0.5 to 1.0 mS/cm. Check the label of your nutrient and your seed supplier.

**Are EC and TDS the same thing?** TDS is EC times a factor, so TDS is the same as ppm on a given scale.

**Why does the dose change in a gallon tank?** It does not: mL per litre is the same, but the tank holds 3.785 litres per US gallon, so the total changes.
