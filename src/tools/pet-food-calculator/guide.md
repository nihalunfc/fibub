---
name: Pet food calculator
num: 3283
shelf: everyday
code: T1264
section: pet-care
title: "Pet food calculator: how much should I feed my dog or cat each day?"
summary: "Work out a dog's or cat's daily calories from weight and life stage, then turn that into grams or cups of the food on your label, per meal, with a treats allowance. A starting point to discuss with your vet."
status: live
ads: false
order: 3283
icon: scale
works: offline
updated: 2026-12-05
related: [dog-age-calculator, calorie-calculator, cost-per-use-calculator, baby-feeding-log, pet-health-record, dog-chocolate-toxicity, dog-crate-size]
sources:
  - "Resting energy requirement (RER) = 70 x (body weight in kg)^0.75 kcal a day, and daily energy = RER x a life-stage factor: WSAVA Global Nutrition Committee guidelines and the AAHA Nutrition and Weight Management Guidelines for Dogs and Cats (2021). The formula is standard; checked 2026-12-05 from memory of those documents, not re-read on the day."
  - "Life-stage factors shown (dog: neutered adult 1.6, intact adult 1.8, inactive or prone to weight gain 1.4, weight loss 1.0, puppy under 4 months 3.0, puppy 4 months to adult 2.0, senior 1.4; cat: neutered adult 1.2, intact adult 1.4, inactive 1.0, weight loss 0.8, kitten 2.5) are the commonly quoted starting points in veterinary nutrition texts. Published ranges vary, so exact values could not be confirmed from one official page; every factor is editable. Check the official source and ask your vet."
  - "Treats at no more than 10% of daily calories: WSAVA and AAHA guidance, widely repeated. Food calories come from your own pet food label (the label's kcal per kg or per cup is not looked up here)."
flow:
  - { icon: scale, label: "Weight" }
  - { icon: sliders, label: "Life stage" }
  - { icon: pencil, label: "Label kcal" }
  - { icon: calculator, label: "Amount" }
---

## What it does

This calculator estimates how much food a dog or cat needs each day. It works out the pet's resting energy requirement (70 x weight in kg to the power 0.75), multiplies by a factor for life stage, takes off a treats allowance, and divides what is left by the calories in your food. You type the calories from the pet food's label (kcal per kg or kcal per cup), so the answer fits the food you actually buy.

It is a starting point, not a feeding plan. Pets differ a lot, and you should watch your pet's body condition and ask a vet before changing food, especially for puppies, kittens, older pets or any health problem. Nothing is sent anywhere. To track your own energy, try [[calorie-calculator]]; to work out how long a bag lasts and costs, see [[cost-per-use-calculator]].

## How to use it

1. Choose dog or cat and type the weight (kg or lb). For weight loss, use the target (ideal) weight.
2. Pick the life stage. Its factor appears in a box you can change.
3. Choose how your label states energy (kcal per kg, per 100 g or per cup) and type the figure. Set the meals per day and the treats share.
4. Read the daily and per-meal amounts. "Copy result" copies a summary.

## What each setting does

- **Life stage factor**: how many times the resting energy a pet needs. A neutered adult dog is 1.6, a puppy under four months 3.0.
- **Treats share**: the part of daily calories given as treats, 10% at most is the usual advice. The meals are reduced to make room.
- **Meals per day**: splits the total evenly.

## Worked example

A neutered adult dog of 10 kg: RER = 70 x 10^0.75 = 393.6 kcal. Times 1.6 gives 629.8 kcal a day. With 10% for treats, 566.8 kcal is for meals. Food of 3,600 kcal/kg (3.6 kcal per gram) means 157.5 g a day, or 78.7 g for each of two meals.

## FAQs

**Why does my food bag suggest a different amount?** Bag tables are averages. Use them next to this figure, then adjust by your pet's body shape over a few weeks.

**Is this safe for a sick pet?** No. Illness, pregnancy and growth change needs. Ask your vet. This page gives no medicine doses.

**Where do I find kcal on the label?** Look for "metabolisable energy" or "ME", in kcal per kg or per cup.
