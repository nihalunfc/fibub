---
name: Body fat
num: 3134
shelf: everyday
code: T1115
section: body-health
title: "Body fat calculator: US Navy and BMI-based estimate with fat and lean mass"
summary: "Estimate body fat percentage from tape measurements with the US Navy method, or from height, weight and age with the BMI-based formula. Shows the category, fat mass and lean mass. An estimate, not medical advice."
seoTitle: "Body fat calculator: Navy method and BMI"
status: live
ads: false
order: 3134
icon: ruler
works: offline
updated: 2026-12-05
related: [body-measures, calorie-calculator, health-log, body-mass-estimator, ideal-weight-calculator]
sources:
  - "US Navy circumference method: Hodgdon and Beckett, Naval Health Research Center reports (1984). Men use waist minus neck and height; women use waist plus hip minus neck and height, lengths in cm."
  - "BMI-based estimate: Deurenberg P, Weststrate JA, Seidell JC, British Journal of Nutrition 65 (1991): body fat % = 1.20 × BMI + 0.23 × age − 10.8 × sex − 5.4 (sex 1 for men, 0 for women), for adults."
  - "Categories: American Council on Exercise body fat percentage chart (acefitness.org), checked 2026-12-05: women essential 10 to 13%, athletes 14 to 20%, fitness 21 to 24%, average 25 to 31%, obese 32% and above; men 2 to 5%, 6 to 13%, 14 to 17%, 18 to 24%, 25% and above. Estimates only, not medical advice."
flow:
  - { icon: ruler, label: "Measure" }
  - { icon: calculator, label: "Estimate" }
  - { icon: scale, label: "Category" }
  - { icon: copy, label: "Copy" }
---

## What it does

This body fat calculator gives two estimates. The US Navy method uses tape measurements of your neck, waist (and hips for women) with your height. The BMI-based method (Deurenberg) uses only your height, weight, age and sex. The page shows the Navy result as the main answer, places it in a category from the American Council on Exercise chart, and splits your weight into fat mass and lean mass.

Both are estimates and can be off by several percentage points; they are not medical advice. A doctor or a DEXA scan gives a better reading. To keep a record of your measurements over time use [[body-measures]] or [[health-log]], and for how much to eat, try [[calorie-calculator]].

## How to use it

1. Choose your sex, units (cm and kg, or inches and pounds) and enter age and weight.
2. Measure with a soft tape, relaxed, not pulling tight: neck just below the Adam's apple, waist at the navel, and for women the hip at the widest point.
3. Read the percentage, category, fat and lean mass, and the BMI-based figure to compare.

## What each setting does

- **Sex**: changes the formula and the category table.
- **Units**: switching converts your numbers for you.
- **Neck, waist, hip**: fat shows up as a bigger waist (and hip) compared with the neck; the logarithms turn that into a percentage.
- **Fat mass and lean mass**: your weight times the percentage, and the rest.

## Worked example

A 30-year-old man, 178 cm, 80 kg, neck 38 cm, waist 90 cm: waist minus neck is 52 cm, and the Navy formula gives 20.1%, "Average" for men (18 to 24%). Fat mass is 16.1 kg and lean mass 63.9 kg. His BMI is 25.2, and the BMI-based formula gives 21.0%.

## FAQs

**Which estimate should I trust?** Neither is exact. The Navy method is usually closer for people with typical builds; the BMI one can overestimate in muscular people.

**Why is the answer different from my smart scale?** Scales estimate with a tiny electric current and vary with hydration; each method has its own error.

**Is it safe for teenagers?** These formulas are for adults 18 and over.
