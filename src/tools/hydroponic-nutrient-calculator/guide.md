---
name: Hydroponic nutrients
num: 4495
shelf: everyday
code: T2195
section: garden-pool
title: "Hydroponic nutrient calculator: EC, ppm and how much nutrient to add"
summary: "Convert EC to ppm on the 500, 640 and 700 scales, find the mL of nutrient for a target EC in litres or gallons, and see how to top up or dilute a tank."
status: live
ads: false
order: 4495
icon: sliders
works: offline
updated: 2026-12-08
related: [fertiliser-blend-calculator, solution-calculator, plant-spacing-calculator, aquarium-calculator, grow-light-calculator]
sources:
  - "EC to ppm uses the three common meter factors: 500 (NaCl scale), 640 (KCl scale) and 700 (442 scale). ppm = EC in mS/cm x factor. Standard conversions, widely published by meter makers; not re-opened on 2026-12-08, so check your meter's manual."
  - "Dose and dilution are fibub's own arithmetic: mL per litre = (target EC - water EC) / EC rise per 1 mL per litre; water to add = V x (EC now - target) / (target - water EC). The EC rise (default 0.5) is an editable example, not a standard: measure yours or read the nutrient label."
  - "Crop EC and pH ranges (lettuce 0.8 to 1.2, basil 1.0 to 1.6, strawberry 1.0 to 1.5, cucumber 1.7 to 2.5, pepper 1.8 to 2.8, tomato 2.0 to 3.5; pH about 5.5 to 6.5) are common grower rules of thumb, not confirmed from one official source on 2026-12-08. They only fill an editable box. Check the nutrient maker's label and your seed supplier."
  - "1 US gallon = 3.785411784 litres."
flow:
  - { icon: flask, label: "Read EC" }
  - { icon: sliders, label: "Target" }
  - { icon: calculator, label: "Dose" }
  - { icon: check, label: "Adjust" }
---

## What it does

Hydroponic plants live on a nutrient solution, and the number growers watch is its strength. A meter reads it as EC (electrical conductivity, in mS/cm) or as ppm (parts per million), which is EC multiplied by a factor that depends on the meter. This tool changes between them, works out how many millilitres of your nutrient to add for a target EC, and tells you how much plain water or fresh mix to add when a reservoir has drifted.

It gives a starting point, not a recipe. Every nutrient brand, crop and growth stage differs, so check your nutrient's label and watch your plants. Nothing you type leaves your browser. To track the plants themselves, try the [[plant-spacing-calculator]]; for dry fertiliser mixes, use the [[fertiliser-blend-calculator]]; and for general solution strengths, the [[solution-calculator]].

## How to use it

1. In section 1, type the EC your meter shows, or the ppm and pick its scale. You see the same strength on all three ppm scales.
2. In section 2, pick a crop to fill a typical target EC, or type your own. Type the EC of your plain water (tap water is often 0.1 to 0.5).
3. Type the EC rise per 1 mL per litre of your nutrient: stir 1 mL into 1 litre of water and note how far EC goes up. The default is only an example.
4. Type the reservoir volume and choose litres or US gallons. Read the mL per litre and the total mL.
5. In section 3, type the reservoir volume and its EC now. If it is too strong, you get the plain water to add. If it is too weak, type the EC of a fresh mix and you get the amount to add.
6. Press "Copy result" to paste the numbers into your grow log.

## What each setting does

- **ppm scale**: 500, 640 or 700. The scale is a meter setting, so use the one your meter uses. 1.4 mS/cm is 700, 896 or 980 ppm.
- **EC of your plain water**: the water already carries some salts, so the nutrient only has to add the difference.
- **EC rise per mL per litre**: how strong your nutrient is. A stronger product needs fewer mL.
- **Crop**: fills the target from a typical range and shows a pH range as a note. Both are editable estimates.
- **Fresh mix EC**: the strength of a new batch you can top up with.

## Worked example

A 20 L lettuce reservoir with a target of EC 1.4 mS/cm. The tap water reads 0.2, and your nutrient raises EC by 0.5 per mL per litre. Dose: (1.4 - 0.2) / 0.5 = **2.4 mL per litre**, so **48 mL** in 20 L. After a week EC has climbed to 2.0: add 20 x (2.0 - 1.4) / (1.4 - 0.2) = **10 L** of plain water, giving 30 L at EC 1.4. If instead EC has fallen to 0.9 and you have a fresh mix at 2.8: 20 x (1.4 - 0.9) / (2.8 - 1.4) = **7.1 L** of mix.

## FAQs

**Which ppm scale should I use?** The one your meter uses. Many cheap pens use 500 or 700. If unsure, work in EC, which is the same everywhere.

**Why does my EC rise over time?** Plants drink water faster than they take up salts, so the solution gets stronger. Topping up with plain water brings it back.

**Do I need to check pH?** Yes. The pH note is a typical range (often about 5.5 to 6.5); use a pH meter or test kit and follow your nutrient's label.

**Is the dose exact?** No. It assumes the EC rise is the same at every strength, which is close but not perfect. Mix, wait, measure, and adjust.
