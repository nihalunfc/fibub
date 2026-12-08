---
name: Dog age calculator
num: 3282
shelf: everyday
code: T1263
section: pet-care
title: "Dog age calculator: how old is my dog (or cat) in human years?"
summary: "Turn a dog's or cat's age into human years two ways for dogs (the 2020 DNA-ageing formula and the AVMA size chart) and by the cat age chart, with a life stage. An estimate, not a vet's opinion."
status: live
ads: false
order: 3282
icon: calendar
works: offline
updated: 2026-12-05
related: [pet-food-calculator, calorie-calculator, baby-growth-percentile, due-date-calculator, cat-age-calculator, puppy-weight-predictor, dog-crate-size]
sources:
  - "Wang T. et al. (2020), Quantitative translation of dog-to-human aging by conserved remodeling of the epigenetic landscape, Cell Systems 11(2): human age = 16 x ln(dog age in years) + 31. Fitted on Labrador retrievers, so it is not a rule for every breed. Formula as published; checked 2026-12-05 from the paper's wording as widely reported, not re-read in the journal itself."
  - "AVMA (American Veterinary Medical Association), Pets age faster than people (poster, ebusiness.avma.org, checked 2026-12-05): the medium-dog column (21 to 50 lb) was read from the AVMA file on 2026-12-05. The small-dog and large-dog columns are the commonly reproduced version of the same chart and could not be re-checked against an official page, so treat them as less certain. Check the official source."
  - "Cat chart: International Cat Care and AAHA/AAFP life-stage guidance (1 year = 15, 2 years = 24, then 4 human years per cat year). Life-stage cut-offs for cats follow the AAFP/ICC bands (kitten to 6 months, junior to 2, prime 3 to 6, mature 7 to 10, senior 11 to 14, super-senior 15+); not re-read from the source on 2026-12-05. Dog life stages by size are fibub's own simple rule of thumb."
flow:
  - { icon: pencil, label: "Pet and age" }
  - { icon: sliders, label: "Size" }
  - { icon: calculator, label: "Human age" }
  - { icon: check, label: "Life stage" }
---

## What it does

This calculator converts your dog's or cat's age into a human-age equivalent. For dogs it shows two answers side by side: the newer DNA-ageing formula from a 2020 study (human age = 16 x ln(dog age) + 31) and the older size-based chart from the AVMA, where bigger dogs age faster. For cats it uses the standard chart: 15 at one year, 24 at two, then four more for every year after that. It also names the life stage, which is more useful than the number when you are choosing food or planning vet visits.

The numbers are estimates. Dogs and cats do not age by one rule, and the two dog methods disagree on purpose. Nothing you type leaves your browser. For feeding, try [[pet-food-calculator]]; to compare with human growth, see [[baby-growth-percentile]].

## How to use it

1. Choose dog or cat, then type the age in years and months.
2. For a dog, pick the size (small is under 20 lb or 9 kg, medium 21 to 50 lb or 10 to 23 kg, large over 50 lb or 23 kg).
3. Read the human-age figures, the life stage and the working. "Copy result" copies a one-line summary.

## What each setting does

- **Pet**: switches between the dog and cat charts.
- **Years and months**: the exact age; a 7-month-old puppy is 0 years 7 months.
- **Dog size**: picks the column of the AVMA chart. Bigger dogs reach old age sooner.
- **Life stage**: puppy, young adult, mature adult or senior for dogs (the age a dog is called senior is earlier for large dogs); kitten, junior, prime, mature, senior or super-senior for cats.

## Worked example

A medium-sized dog aged 5 years: the 2020 formula gives 16 x ln(5) + 31 = 56.8 human years, while the AVMA chart gives 36 for a medium dog. They differ because the formula describes DNA changes in Labradors and the chart is a general rule. A cat aged 5: 24 + 3 x 4 = 36 human years.

## FAQs

**Is one dog year really seven human years?** No. It is a myth; young dogs mature much faster than that and older dogs slower.

**Why does the formula fail for very young puppies?** The logarithm drops below zero for puppies under about 7 weeks, so the page asks for at least 3 months for the formula and shows a plain message otherwise.

**Can this tell me when my pet is senior?** It gives a rough stage. Ask your vet; they judge by health, breed and size.
