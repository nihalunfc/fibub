---
title: "Why 'one dog year equals seven' is wrong, and how dogs really age"
seoTitle: "Why one dog year is not seven human years"
summary: "Why dogs age fast at first and slower later, what the 2020 DNA study and the AVMA chart each measure, why big dogs age sooner, and how cat years work."
tools: [dog-age-calculator, pet-food-calculator, calorie-calculator, baby-growth-percentile]
updated: 2026-12-05
sources:
  - "Wang T. et al. (2020), Quantitative translation of dog-to-human aging by conserved remodeling of the epigenetic landscape, Cell Systems 11(2): human age = 16 x ln(dog age in years) + 31. Fitted on Labrador retrievers, so it is not a rule for every breed. Formula as published; checked 2026-12-05 from the paper's wording as widely reported, not re-read in the journal itself."
  - "AVMA (American Veterinary Medical Association), Pets age faster than people (poster, ebusiness.avma.org, checked 2026-12-05): the medium-dog column (21 to 50 lb) was read from the AVMA file on 2026-12-05. The small-dog and large-dog columns are the commonly reproduced version of the same chart and could not be re-checked against an official page, so treat them as less certain. Check the official source."
  - "Cat chart: International Cat Care and AAHA/AAFP life-stage guidance (1 year = 15, 2 years = 24, then 4 human years per cat year). Life-stage cut-offs for cats follow the AAFP/ICC bands (kitten to 6 months, junior to 2, prime 3 to 6, mature 7 to 10, senior 11 to 14, super-senior 15+); not re-read from the source on 2026-12-05. Dog life stages by size are fibub's own simple rule of thumb."
---

"Multiply by seven" is the best-known rule about dogs, and it is wrong at both ends: a one-year-old dog is far more grown-up than a seven-year-old child, and a fourteen-year-old dog is not 98. This article explains how dog and cat ageing is really compared with ours, and why the dog age calculator gives two answers that do not agree. It is for owners planning food, vet visits and exercise as a pet gets older; it is general information, not veterinary advice. To match food to your pet's stage and weight, see the [[pet-food-calculator]]; and to compare with how children grow, look at [[baby-growth-percentile]].

## What it is

Dogs grow up very fast and then age more slowly. Many dogs can have puppies before their first birthday; a human cannot until their teens. So any fair comparison has to be steep at the start and flatter later. A straight "× 7" cannot be.

**The 2020 DNA formula.** Researchers compared chemical marks on DNA (**methylation**: small tags that build up in a regular way with age) in Labrador retrievers and in people, and matched dogs and humans with similar patterns. The fit was:

**human age = 16 × ln(dog age in years) + 31**

- **ln** is the natural logarithm, which rises quickly for small numbers and slowly for big ones.
- At 1 year this gives 31, because ln(1) = 0. At 2 years, about 42; at 10 years, about 68.
- For puppies under about 7 weeks the result drops below zero, so the formula only makes sense for older dogs. The tool asks for at least 3 months.

It was fitted to one breed, so it describes Labradors well and other breeds less certainly.

**The AVMA size chart.** The American Veterinary Medical Association publishes a chart with columns for small, medium and large dogs. All three reach 15 at one year and 24 at two, then split: large dogs add about 5 to 6 human years per year, small dogs about 4. Bigger breeds really do have shorter lives and reach old age sooner.

**Cats** follow one standard chart: 15 at one year, 24 at two, then **4 human years** for each year after that.

## How to use it

1. Choose **Pet**: dog or cat.
2. Type the age in **years** and **months**.
3. For a dog, pick the **size**: small (under 20 lb or 9 kg), medium (21 to 50 lb or 10 to 23 kg) or large (over 50 lb or 23 kg).
4. Read the human age from the chart, the DNA formula result for dogs, the **life stage** and the working.
5. Open the table to see the whole chart, and press **Copy result** for a one-line summary.

## A worked example

**A 7-year-old German Shepherd** (large, about 35 kg):

- AVMA large-dog chart: **50 human years**.
- DNA formula: 16 × ln(7) + 31 = 16 × 1.946 + 31 ≈ **62.1 human years**.
- Life stage: **Senior**, because the tool's rule of thumb calls large dogs senior from 7.

**A 7-year-old Jack Russell** (small, about 7 kg): the chart gives **44**, the formula the same 62.1 (it ignores size), and the stage is **Mature adult**, since small dogs are called senior only from 10.

**A 4½-year-old medium dog:** the chart falls between 32 at 4 years and 36 at 5, so **34**; the formula gives **55.1**.

**A 12-year-old cat:** 24 + (12 − 2) × 4 = **64 human years**, a **Senior**.

The two dog methods can differ by more than ten years. They measure different things: the chart is a rule of thumb for health and care, while the formula tracks DNA change in one breed.

## Checked with the tools

Every figure came from the tool's own code (`src/lib/everyday/dog-age-calculator.ts`) in Node: `dogFormula()` gave 62.13 at 7 years and 55.07 at 4.5 years; `dogChart()` gave 50, 44 and 34; `dogStage()` gave Senior and Mature adult; and `catHuman()` and `catStage()` gave 64 and Senior.

## Where it is used

- **Vet care.** Senior pets usually move to twice-yearly check-ups and blood tests; knowing the stage helps you ask.
- **Feeding.** Puppy, adult and senior foods differ in energy and protein; portions change too.
- **Exercise and home.** Older large dogs may need shorter walks, ramps and softer beds sooner than small ones.
- **Adopting.** A shelter's "8-year-old" means different things for a Great Dane and a Chihuahua.

## Common mistakes

- **Multiplying by seven.** It badly undercounts young dogs and overcounts old small ones. Use the chart.
- **Using the DNA formula for size.** It was fitted on Labradors and has no size input. For a Chihuahua or a Great Dane, the size chart is the better guide.
- **Treating the number as a diagnosis.** Health, breed and weight matter more than any conversion. Ask your vet.
- **Picking the size by height.** The chart's sizes are by adult weight.

## Questions people ask

**Why do small dogs live longer than big ones?** Large breeds grow fast and seem to age faster afterwards; the exact reasons are still being studied. Across species bigger animals usually live longer, but within dogs it is the other way round.

**At what age is a dog a senior?** It varies by size: roughly 7 for large breeds and 10 for small ones in the tool's rule of thumb. Vets judge each dog.

**Does the cat chart depend on breed?** The standard chart uses one column for all cats. Individual cats vary, as people do.
