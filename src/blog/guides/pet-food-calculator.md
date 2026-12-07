---
title: "How many calories does a dog or cat need? RER and life-stage factors explained"
seoTitle: "How many calories does a dog or cat need a day?"
summary: "What resting energy requirement means, why calories rise with weight to the power 0.75, how life-stage factors work, and how calories become cups or grams."
tools: [pet-food-calculator, dog-age-calculator, cost-per-use-calculator, calorie-calculator]
updated: 2026-12-06
sources:
  - "Resting energy requirement (RER) = 70 x (body weight in kg)^0.75 kcal a day, and daily energy = RER x a life-stage factor: WSAVA Global Nutrition Committee guidelines and the AAHA Nutrition and Weight Management Guidelines for Dogs and Cats (2021). The formula is standard; checked 2026-12-05 from memory of those documents, not re-read on the day."
  - "Life-stage factors shown (dog: neutered adult 1.6, intact adult 1.8, inactive or prone to weight gain 1.4, weight loss 1.0, puppy under 4 months 3.0, puppy 4 months to adult 2.0, senior 1.4; cat: neutered adult 1.2, intact adult 1.4, inactive 1.0, weight loss 0.8, kitten 2.5) are the commonly quoted starting points in veterinary nutrition texts. Published ranges vary, so exact values could not be confirmed from one official page; every factor is editable. Check the official source and ask your vet."
  - "Treats at no more than 10% of daily calories: WSAVA and AAHA guidance, widely repeated. Food calories come from your own pet food label (the label's kcal per kg or per cup is not looked up here)."
---

A feeding table on a bag of pet food gives a range, but the energy a pet needs comes from a formula vets use every day, and understanding it makes the bag's table much easier to judge. This article explains resting energy, life-stage factors and how calories become cups or grams, the same steps the pet food calculator follows. It is for new dog and cat owners, people switching foods and students of animal care. The answer is an estimate and a starting point, not veterinary advice: every pet is different, so watch your pet's body shape and ask your vet, especially for puppies, kittens, older pets or any illness. To see how old your dog is in human terms, use the [[dog-age-calculator]]; to work out what a bag costs per day, try the [[cost-per-use-calculator]]; and for your own daily energy, the [[calorie-calculator]].

## What it is

**Resting energy requirement (RER)** is the energy a pet uses at rest in a comfortable room: breathing, keeping warm, keeping organs working. The standard formula in veterinary nutrition guidelines (WSAVA and AAHA) is:

RER (kcal a day) = 70 × (body weight in kg)^0.75

The power 0.75 matters. Energy does not grow in step with weight: a dog twice as heavy needs about 2^0.75 = 1.68 times the energy, not twice as much. One common explanation is that bigger animals have less skin for their size and lose heat more slowly, so they use fewer calories per kilogram.

**Daily energy requirement** is RER times a **life-stage factor** that allows for activity, growth and hormones. Common starting points are 1.6 for a neutered adult dog, 1.8 for an intact one, 3.0 for a puppy under four months, and 1.2 for a neutered adult cat. Neutering lowers energy use, so neutered pets get a lower factor. For weight loss, the factor drops (1.0 for dogs, 0.8 for cats) and the formula uses the pet's *ideal* weight, not its current weight. These factors vary between sources, so the tool lets you change them.

**Treats** count too. The usual guidance is no more than 10% of daily calories from treats, so the calculator takes that share off before working out the meals.

**From calories to food.** Pet food labels state metabolisable energy, the energy the pet can actually use, in kcal per kg or per cup. Grams of food = calories for meals ÷ kcal per gram; cups = calories for meals ÷ kcal per cup.

## How to use it

1. Choose **Pet** (dog or cat), type the **Weight** and pick the **Weight unit**. For weight loss, type the ideal weight.
2. Choose a **Life stage**. Its factor appears in **Factor (editable)**; change it if your vet suggests another.
3. Under **Food label shows**, pick kcal per kg, per 100 g or per cup, and type the **Energy** from the bag.
4. Set **Meals per day** and the **Treats share of calories (%)**.
5. Read the daily amount, the amount per meal, the treats allowance and the working. **Copy result** copies a summary.

## A worked example

An intact adult cat weighs **11 lb**. Its dry food states **400 kcal per cup**. It eats **3 meals** a day and gets **5%** of its calories as treats.

- **Weight in kg:** 11 × 0.4536 = **4.99 kg**.
- **RER:** 70 × 4.99^0.75 = **233.7 kcal**.
- **Daily energy:** 233.7 × 1.4 = **327.2 kcal**.
- **Treats:** 5% of 327.2 = **16 kcal**, leaving **310.8 kcal** for meals.
- **Food:** 310.8 ÷ 400 = **0.78 cups a day**, about **0.26 cups** per meal.

If the same food were labelled **3,900 kcal per kg** instead, the meals would be 310.8 ÷ 3.9 = **about 80 g a day**, or 27 g per meal. Weighing with a kitchen scale is more precise than a cup, which can hold more or less depending on how it is filled.

## Checked with the tools

Every number above was run in Node through the calculator's own `plan()` and `rer()` functions in `src/lib/everyday/pet-food-calculator.ts`, using the factor stored in its `STAGES` list. While checking we found that the tool's own page example said 393.7 and 566.9 kcal for a 10 kg dog, where its code (and its test) give 393.6 and 566.8; the example text was corrected. The script `scripts/blog-figures/pet-food-calculator-guide.mjs` then used `rer()` for dogs from 1 to 50 kg.

<!-- fig:weight -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 10 kg dog gets 629.8 kcal, a 20 kg dog 1059.2 kcal and a 40 kg dog 1781.4 kcal a day: doubling the weight raises energy by about 68%, not 100%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Neutered adult dog: daily energy by body weight</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Neutered adult dog: daily energy by body weight</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.9" y2="188.9" style="stroke:var(--line)"/><text x="52" y="192.9" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="62.6" y2="62.6" style="stroke:var(--line)"/><text x="52" y="66.6" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="147.6" x2="147.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="147.6" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="247.2" x2="247.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="247.2" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="346.8" x2="346.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="346.8" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="446.4" x2="446.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="446.4" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Body weight (kg)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">kcal a day</text><path d="M58 244.9L68 240.1L77.9 235.9L87.9 232L97.8 228.4L107.8 224.9L117.8 221.6L127.7 218.4L137.7 215.3L147.6 212.2L157.6 209.3L167.6 206.4L177.5 203.6L187.5 200.8L197.4 198.1L207.4 195.4L217.3 192.8L227.3 190.2L237.3 187.7L247.2 185.1L257.2 182.6L267.1 180.2L277.1 177.7L287.1 175.3L297 173L307 170.6L316.9 168.3L326.9 165.9L336.9 163.7L346.8 161.4L356.8 159.1L366.7 156.9L376.7 154.7L386.7 152.5L396.6 150.3L406.6 148.1L416.5 145.9L426.5 143.8L436.4 141.7L446.4 139.5L456.4 137.4L466.3 135.4L476.3 133.3L486.2 131.2L496.2 129.2L506.2 127.1L516.1 125.1L526.1 123.1L536 121.1L546 119.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 248L68 244L77.9 240.1L87.9 236.1L97.8 232.1L107.8 228.1L117.8 224.2L127.7 220.2L137.7 216.2L147.6 212.2L157.6 208.3L167.6 204.3L177.5 200.3L187.5 196.3L197.4 192.4L207.4 188.4L217.3 184.4L227.3 180.4L237.3 176.5L247.2 172.5L257.2 168.5L267.1 164.5L277.1 160.6L287.1 156.6L297 152.6L307 148.6L316.9 144.7L326.9 140.7L336.9 136.7L346.8 132.7L356.8 128.8L366.7 124.8L376.7 120.8L386.7 116.8L396.6 112.9L406.6 108.9L416.5 104.9L426.5 100.9L436.4 97L446.4 93L456.4 89L466.3 85L476.3 81.1L486.2 77.1L496.2 73.1L506.2 69.1L516.1 65.1L526.1 61.2L536 57.2L546 53.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">70 × kg^0.75 × 1.6</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="229.6" y="40" style="fill:var(--muted)">If it grew in proportion to weight</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Daily energy for a neutered adult dog (factor 1.6) from 1 to 50 kg, worked out with rer() from the tool, against a straight line that scales the 10 kg figure in proportion to weight. Bigger dogs need fewer calories per kilogram. A starting point, not a feeding plan; ask your vet.</figcaption></figure>
<!-- /fig:weight -->

A 10 kg neutered dog gets 629.8 kcal a day, a 20 kg dog 1,059.2 and a 40 kg dog 1,781.4. Per kilogram, that is about 112 kcal for a 1 kg dog but only about 42 kcal for a 50 kg dog, which is why scaling a small dog's portion up by weight would overfeed a big one.

## Where it is used

- **Vet clinics** use RER and factors to plan diets for weight loss, recovery and growth.
- **Shelters and kennels** feeding many animals of different sizes on the same food.
- **Changing foods.** Two foods can differ a lot in calories per cup, so the same scoop is not the same meal.
- **Animal care courses** teach the 0.75 power as an example of how body size affects metabolism.

## Common mistakes

- **Using the current weight for weight loss.** Use the ideal weight, or the plan keeps the extra weight on.
- **Forgetting treats and chews.** They add up. Keep them inside the treats share.
- **Measuring with a mug.** "A cup" on a label means a standard 8 fl oz measuring cup.
- **Never adjusting.** The figure is a start. Check your pet's ribs and waist every few weeks and change the amount by small steps with your vet's advice.

## Questions people ask

**Why does my vet's number differ?** Vets adjust factors for breed, activity, age and health. Type their factor into the box.

**Do indoor cats need less?** Often, yes. Inactive cats may need a factor nearer 1.0; ask your vet.

**Is the formula the same for puppies and kittens?** The RER part is the same; the factor is much higher while they grow, and needs change month by month.
