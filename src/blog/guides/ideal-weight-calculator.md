---
title: "Where 'ideal weight' formulas come from, and why a BMI range is better"
seoTitle: "Ideal body weight formulas vs a BMI range, explained"
summary: "What the Devine, Robinson, Miller and Hamwi formulas were made for, how a BMI weight range is worked out, and when the Asian cut-offs apply. Not medical advice."
tools: [ideal-weight-calculator, body-measures, body-fat-calculator, calorie-calculator]
updated: 2026-12-05
sources:
  - "Healthy BMI 18.5 to 24.9 (overweight from 25, obese from 30): World Health Organization, Body mass index (BMI) fact pages, https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index (checked 2026-12-05 by title only; fibub did not re-open the page, so check the official source)."
  - "Asian cut-offs (23 and 27.5 as action points): WHO Expert Consultation, Appropriate body-mass index for Asian populations, The Lancet 363, 157 to 163, 2004. fibub did not re-open the paper on 2026-12-05; check the official source."
  - "Formulas, in kg for height over 5 feet in inches: Devine 1974 (men 50 + 2.3, women 45.5 + 2.3), Robinson 1983 (men 52 + 1.9, women 49 + 1.7), Miller 1983 (men 56.2 + 1.41, women 53.1 + 1.36), Hamwi 1964 (men 48 + 2.7, women 45.5 + 2.2), as tabulated in Pai and Paloucek, The origin of the 'ideal' body weight equations, Annals of Pharmacotherapy 34, 1066 to 1069, 2000. fibub could not open that paper on 2026-12-05; the Devine and Hamwi figures differ slightly from the metric versions on Wikipedia (Ideal body weight), so treat all four as rough rules."
---

"Ideal weight" sounds like one exact number, but the idea comes from two very different places: a set of short formulas written for doctors working out medicine doses, and the Body Mass Index (BMI) range used in public health. This article explains both, so you can read the ideal weight calculator's results sensibly. It is for adults, and it is general information, not medical advice: muscle, frame, age and health all matter, so talk to your doctor about your own weight. To work out your own BMI and waist size, use [[body-measures]]; to estimate how much of your weight is fat, try the [[body-fat-calculator]]; and to turn a goal into daily food energy, see the [[calorie-calculator]].

## What it is

**The BMI range.** BMI is weight divided by height squared:

**BMI = weight (kg) ÷ height (m)²**

Turn it around and any BMI gives a weight for your height: **weight = BMI × height²**. The World Health Organization calls a BMI of 18.5 to 24.9 the healthy range for adults, so the healthy weights for a height are 18.5 × h² up to 24.9 × h². That gives a **range**, often 15 kg or more wide, which reflects that healthy bodies differ.

**The Asian cut-offs.** A WHO expert group found that many people of Asian background have more health risk at a lower BMI. It named 23 and 27.5 as points for action, so the tool's Asian option uses 18.5 to 22.9 as the healthy range, 23 for overweight and 27.5 for obese.

**The classic formulas.** In the 1960s to 1980s, doctors needed a quick "ideal body weight" to dose some drugs. Each formula has the same shape:

**Weight (kg) = base + amount per inch × inches over 5 feet**

The base and the amount differ by sex and by author: Devine (1974), Robinson (1983), Miller (1983) and Hamwi (1964). They come from small groups of people, were built for heights over 5 feet (152 cm), and give a single number with no range. For someone shorter than 5 feet the inches are negative, so the formula subtracts, and the results can be very low.

The calculator shows both side by side, with the working for each formula, so you can see how far they agree.

## How to use it

1. Choose male or female; this changes only the formula results, not the BMI range.
2. Pick centimetres or feet and inches, and type your height.
3. Tick **Use the Asian cut-offs** if they apply to you.
4. Choose whether weights show in kilograms or pounds.
5. If you like, type your weight now to see your BMI and which group it falls in.
6. Read the healthy range, the spread of the four formulas and the table with each formula's working, then copy the result if you want to keep it.

## A worked example

Lin is a woman, 160 cm tall, of East Asian background, and weighs 62 kg.

- Height in metres: 1.60, so h² = 2.56.
- Healthy range with the Asian cut-offs: 18.5 × 2.56 = **47.4 kg** to 22.9 × 2.56 = **58.6 kg**. With the standard range the top would be 24.9 × 2.56 = 63.7 kg.
- Inches over 5 feet: 160 ÷ 2.54 = 62.99 inches, so 2.99 inches over.
- Devine: 45.5 + 2.3 × 2.99 = **52.4 kg**. Robinson: 49 + 1.7 × 2.99 = **54.1 kg**. Miller: 53.1 + 1.36 × 2.99 = **57.2 kg**. Hamwi: 45.5 + 2.2 × 2.99 = **52.1 kg**.
- The four formulas span 52.1 to 57.2 kg, all inside the BMI range.
- Lin's BMI now: 62 ÷ 2.56 = **24.2**. On the standard scale that is healthy; with the Asian cut-offs it is just in the overweight group, which is why the box matters.

## Checked with the tools

Every number was run through the calculator's own code (`src/lib/health/ideal-weight.ts`) in Node: `ideal()` for the BMI range and the four formulas, and `bmi()` and `bmiBand()` for Lin's BMI on both scales. While checking, we saw that the working column showed "0.0 inches over 5 ft" for people under 5 feet, although the formulas had (correctly) used a negative number; the column now shows the real figure with its minus sign.

## Where it is used

- **Medicine dosing.** Pharmacists and doctors still use ideal body weight, usually Devine, to dose some drugs and set ventilator volumes.
- **Health checks.** Nurses and coaches use the BMI range as a quick screening number, not a diagnosis.
- **Goal setting.** People planning weight change can pick a goal inside the range, then plan food with a calorie tool.

## Common mistakes

- **Treating a formula as a target.** They are single numbers from small, old studies. Use the range.
- **Using BMI for very muscular people.** Muscle is heavy, so athletes can show as overweight. Waist size and body fat tell you more.
- **Applying it to children or in pregnancy.** Children use growth charts by age, and pregnancy needs a clinician.
- **Ignoring the Asian cut-offs when they apply.** The health risk starts lower for many people of Asian background.

## Questions people ask

**Why do the four formulas disagree?** Each author fitted different data with different starting points. A spread of a few kilograms between them is normal.

**Is the bottom of the range a good goal?** Not necessarily. Anywhere in the range is counted as healthy; talk to your doctor before aiming low.

**Does age change the range?** The adult BMI range is the same at every adult age, but doctors may read it differently in older people. Ask yours.
