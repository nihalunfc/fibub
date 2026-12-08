---
title: "How body fat percentage is estimated from a tape measure or BMI"
summary: "How the US Navy tape method and the BMI-based Deurenberg formula estimate body fat, why they disagree, and how much a 2 cm tape error moves the answer."
tools: [body-fat-calculator, body-measures, calorie-calculator, health-log]
updated: 2026-12-07
sources:
  - "US Navy circumference method: Hodgdon and Beckett, Naval Health Research Center reports (1984). Men use waist minus neck and height; women use waist plus hip minus neck and height, lengths in cm."
  - "BMI-based estimate: Deurenberg P, Weststrate JA, Seidell JC, British Journal of Nutrition 65 (1991): body fat % = 1.20 × BMI + 0.23 × age − 10.8 × sex − 5.4 (sex 1 for men, 0 for women), for adults."
  - "Categories: American Council on Exercise body fat percentage chart (acefitness.org), checked 2026-12-05: women essential 10 to 13%, athletes 14 to 20%, fitness 21 to 24%, average 25 to 31%, obese 32% and above; men 2 to 5%, 6 to 13%, 14 to 17%, 18 to 24%, 25% and above. Estimates only, not medical advice."
---

Body fat percentage is the share of your weight that is fat. It says more than weight alone, because two people of the same height and weight can carry very different amounts of fat and muscle. Measuring it exactly needs a scan, so most people use a formula. This article explains the two formulas in the body fat calculator, the US Navy tape method and the BMI-based Deurenberg formula: what they measure, why they give different answers, and how careful the tape needs to be. It is for adults following their fitness, coaches and students of nutrition. **These are estimates, not medical advice**; a doctor or a DEXA scan gives a better reading. To record your measurements over time, use [[body-measures]] or [[health-log]]; to plan how much to eat, try [[calorie-calculator]].

## What it is

**The US Navy method** (Hodgdon and Beckett, 1984) was built for quick fitness checks without equipment. It relies on a simple idea: fat collects around the waist (and, for women, the hips) much more than around the neck. So the bigger the waist compared with the neck, for a given height, the higher the body fat.

The formula first estimates body **density** using logarithms of the tape measurements in cm. For women:

**density = 1.29579 − 0.35004 × log₁₀(waist + hip − neck) + 0.221 × log₁₀(height)**

For men it uses waist − neck instead, with different numbers (1.0324, 0.19077 and 0.15456). Density then becomes a percentage with Siri's equation:

**body fat % = 495 ÷ density − 450**

**The Deurenberg formula** (1991) uses no tape at all, only BMI, age and sex:

**body fat % = 1.20 × BMI + 0.23 × age − 10.8 × sex − 5.4**

BMI is weight in kg ÷ (height in m)², and sex is 1 for men and 0 for women. It was fitted to groups of adults, so it describes an average person with that BMI and age. A muscular person gets too high a number from it, because muscle adds weight without adding fat.

The result is then placed in a category from the American Council on Exercise chart, which has separate bands for women and men. **Fat mass** is weight × percentage, and **lean mass** is the rest: muscle, bone, organs and water.

## How to use it

1. Under **Sex (used in the formulas)**, choose male or female; this picks the formula and the category table.
2. Under **Units**, choose centimetres and kilograms or inches and pounds.
3. Type age, height and weight.
4. Measure with a soft tape, snug but not tight, and type the neck, waist and, for women, hip.
5. Read the Navy percentage, its category, fat and lean mass, and the BMI-based figure beside it.
6. Press **Copy result** to keep the numbers, or **Reset**.

## A worked example

Kavya is 42, 165 cm tall and weighs 64 kg. Her tape measurements are neck 33 cm, waist 76 cm and hip 98 cm.

- Navy: waist + hip − neck = 76 + 98 − 33 = 141 cm. The formula gives **28.9%**, in the **Average** band for women (25 to 31%).
- Fat mass: 64 × 0.289 ≈ **18.5 kg**. Lean mass: **45.5 kg**.
- BMI: 64 ÷ 1.65² = **23.5**, inside the usual healthy range.
- Deurenberg: 1.20 × 23.5 + 0.23 × 42 − 5.4 = **32.5%**, which falls just into the top band.

The two estimates differ by 3.5 points, which is normal: one uses her shape, the other only her weight and age.

How careful does the tape need to be? Measuring her waist at 78 cm instead of 76 gives **29.9%**; at 74 cm, **27.9%**. So a 2 cm slip moves the answer by about 1 point. A 1 cm change at the neck (34 cm) gives 28.4%.

Three months later she weighs 62 kg, with waist 73 cm and hip 96 cm. The Navy estimate is now **26.4%**: fat mass about 16.4 kg and lean mass about 45.6 kg. Of the 2 kg she lost, the estimate puts slightly more than 2 kg as fat and her lean mass about the same.

## Checked with the tools

All the numbers above came from the calculator's own maths (`src/lib/everyday/bodyfat.ts`) run in Node: `navy()` for each set of measurements, `deurenberg()` for the BMI-based figure, `category()` for the bands and `masses()` for fat and lean mass.

The chart below runs `navy()` for Kavya's height, neck and hip with her waist anywhere from 65 to 95 cm. Each extra centimetre adds about half a point, so a careless tape matters more than the formula you pick.

<!-- fig:waist -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="Holding Kavya's height, neck and hip fixed, the Navy formula gives 23.3% at a 65 cm waist, 28.9% at 76 cm and 38% at 95 cm, about half a point per centimetre." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Navy estimate as the waist changes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Navy estimate as the waist changes</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--line)"/><text x="52" y="208" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="118" y2="118" style="stroke:var(--line)"/><text x="52" y="122" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="75" y2="75" style="stroke:var(--line)"/><text x="52" y="79" text-anchor="end" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="204" y2="208" style="stroke:var(--muted)"/><text x="58" y="221" text-anchor="middle" style="fill:var(--muted)">65</text><line x1="139.3" x2="139.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="139.3" y="221" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="220.7" x2="220.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="220.7" y="221" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="302" x2="302" y1="204" y2="208" style="stroke:var(--muted)"/><text x="302" y="221" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="383.3" x2="383.3" y1="204" y2="208" style="stroke:var(--muted)"/><text x="383.3" y="221" text-anchor="middle" style="fill:var(--muted)">85</text><line x1="464.7" x2="464.7" y1="204" y2="208" style="stroke:var(--muted)"/><text x="464.7" y="221" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="546" x2="546" y1="204" y2="208" style="stroke:var(--muted)"/><text x="546" y="221" text-anchor="middle" style="fill:var(--muted)">95</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">Waist (cm)</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Body fat (%)</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="156" text-anchor="end" style="fill:var(--muted)">Average band from 25%</text><line x1="58" x2="546" y1="100.8" y2="100.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="95.8" text-anchor="end" style="fill:var(--muted)">Top band from 32%</text><line x1="236.9" x2="236.9" y1="32" y2="204" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="240.9" y="44" text-anchor="start" style="fill:var(--muted)">76 cm</text><path d="M58 175.6L74.3 171.3L90.5 167L106.8 161.9L123.1 157.6L139.3 153.3L155.6 149L171.9 144.7L188.1 140.4L204.4 136.1L220.7 131.8L236.9 127.5L253.2 123.2L269.5 118.9L285.7 114.6L302 110.3L318.3 106L334.5 101.7L350.8 97.4L367.1 93.1L383.3 89.6L399.6 85.3L415.9 81L432.1 76.7L448.4 73.3L464.7 69L480.9 64.7L497.2 61.2L513.5 56.9L529.7 52.6L546 49.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The US Navy body fat estimate for a woman 165 cm tall with a 33 cm neck and 98 cm hip, for waists from 65 to 95 cm, with the tool's women's band edges. Worked out with the calculator's navy() function. An estimate, not a measurement.</figcaption></figure>
<!-- /fig:waist -->

## Where it is used

- **Fitness tracking.** Following the trend over months says more than the scale alone, especially when training adds muscle.
- **Military and police fitness tests.** Several forces use tape methods because they are quick and cheap.
- **Nutrition and PE classes.** The formulas show how a model can turn simple measurements into an estimate, and where it fails.
- **Coaching.** Lean mass helps set protein and calorie targets.

## Common mistakes

- **Measuring in a different place each time.** Use the same spots (waist at the navel, hip at the widest point), the same time of day and the same tape.
- **Pulling the tape tight.** A squeezed waist reads low and so does the result.
- **Trusting one number to the decimal.** Both methods can be off by several points. Watch the trend, not a single reading.
- **Using it for under-18s.** These formulas are for adults.
- **Reading a high Deurenberg number as a warning when you are muscular.** It cannot tell muscle from fat.

## Questions people ask

**Why does the formula need my height?** Taller people naturally have larger waists and necks; height scales the measurements.

**Why do women use the hip measurement?** Women tend to store more fat around the hips, so the formula for women includes it.

**Is a lower percentage always better?** No. Some fat is essential, and very low levels can harm health. Ask a doctor about your own target.
