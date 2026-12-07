---
title: "Why 'one dog year equals seven' is wrong, and how dogs really age"
seoTitle: "Why one dog year is not seven human years"
summary: "Why dogs age fast at first and slower later, what the 2020 DNA study and the AVMA chart each measure, why big dogs age sooner, and how cat years work."
tools: [dog-age-calculator, pet-food-calculator, calorie-calculator, baby-growth-percentile]
updated: 2026-12-07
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

The chart below runs `dogChart()` for the three sizes and `dogFormula()` from 1 to 16 dog years. The formula is far ahead of the chart for young dogs and falls behind it for old ones, crossing between about 10 and 14 years depending on size.

<!-- fig:curves -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="At 2 years the chart gives 24 for every size and the formula 42.1; at 7 the chart gives 44, 47, 50 for small, medium and large dogs against 62.1 from the formula; at 16 it is 80, 87, 99 against 75.4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Dog years to human years: chart vs DNA formula</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Dog years to human years: chart vs DNA formula</text><line x1="58" x2="546" y1="220.7" y2="220.7" style="stroke:var(--line)"/><text x="52" y="224.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="178" y2="178" style="stroke:var(--line)"/><text x="52" y="182" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="135.3" y2="135.3" style="stroke:var(--line)"/><text x="52" y="139.3" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="92.7" y2="92.7" style="stroke:var(--line)"/><text x="52" y="96.7" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="106.8" x2="106.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="106.8" y="259" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="188.1" x2="188.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="188.1" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="269.5" x2="269.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="269.5" y="259" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="350.8" x2="350.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="350.8" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="432.1" x2="432.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="432.1" y="259" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="513.5" x2="513.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="513.5" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Dog age (years)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Human years</text><path d="M58 231.3L66.1 226.4L74.3 221.7L82.4 216.8L90.5 212.1L98.7 210L106.8 207.9L114.9 205.7L123.1 203.6L131.2 201.5L139.3 199.3L147.5 197.2L155.6 195.1L163.7 192.9L171.9 190.8L180 188.7L188.1 186.5L196.3 184.4L204.4 182.3L212.5 180.1L220.7 178L228.8 175.9L236.9 173.7L245.1 171.6L253.2 169.5L261.3 167.3L269.5 165.2L277.6 163.1L285.7 160.9L293.9 158.8L302 156.7L310.1 154.5L318.3 152.4L326.4 150.3L334.5 148.1L342.7 146L350.8 143.9L358.9 141.7L367.1 139.6L375.2 137.5L383.3 135.3L391.5 133.2L399.6 131.1L407.7 128.9L415.9 126.8L424 124.7L432.1 122.5L440.3 120.4L448.4 118.3L456.5 116.1L464.7 114L472.8 111.9L480.9 109.7L489.1 107.6L497.2 105.5L505.3 103.3L513.5 101.2L521.6 99.1L529.7 96.9L537.9 94.8L546 92.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 231.3L66.1 226.4L74.3 221.7L82.4 216.8L90.5 212.1L98.7 210L106.8 207.9L114.9 205.7L123.1 203.6L131.2 201.5L139.3 199.3L147.5 197.2L155.6 195.1L163.7 192.9L171.9 190.8L180 188.7L188.1 186.5L196.3 183.3L204.4 180.1L212.5 176.9L220.7 173.7L228.8 171L236.9 168.4L245.1 165.6L253.2 163.1L261.3 160.9L269.5 158.8L277.6 156.7L285.7 154.5L293.9 151.8L302 149.2L310.1 146.4L318.3 143.9L326.4 141.7L334.5 139.6L342.7 137.5L350.8 135.3L358.9 132.6L367.1 130L375.2 127.2L383.3 124.7L391.5 122.5L399.6 120.4L407.7 118.3L415.9 116.1L424 113.4L432.1 110.8L440.3 108L448.4 105.5L456.5 103.3L464.7 101.2L472.8 99.1L480.9 96.9L489.1 94.2L497.2 91.6L505.3 88.8L513.5 86.3L521.6 84.1L529.7 82L537.9 79.9L546 77.7" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 231.3L66.1 226.4L74.3 221.7L82.4 216.8L90.5 212.1L98.7 210L106.8 207.9L114.9 205.7L123.1 203.6L131.2 200.8L139.3 198.3L147.5 195.5L155.6 192.9L163.7 191.2L171.9 189.7L180 188L188.1 186.5L196.3 181.6L204.4 176.9L212.5 172L220.7 167.3L228.8 164.6L236.9 162L245.1 159.2L253.2 156.7L261.3 153.9L269.5 151.3L277.6 148.6L285.7 146L293.9 142.8L302 139.6L310.1 136.4L318.3 133.2L326.4 130.4L334.5 127.9L342.7 125.1L350.8 122.5L358.9 119.3L367.1 116.1L375.2 112.9L383.3 109.7L391.5 107L399.6 104.4L407.7 101.6L415.9 99.1L424 96.3L432.1 93.7L440.3 91L448.4 88.4L456.5 85.2L464.7 82L472.8 78.8L480.9 75.6L489.1 72.8L497.2 70.3L505.3 67.5L513.5 64.9L521.6 61.7L529.7 58.5L537.9 55.3L546 52.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 197.2L66.1 189.5L74.3 183.3L82.4 178L90.5 173.5L98.7 169.5L106.8 165.8L114.9 162.6L123.1 159.7L131.2 156.9L139.3 154.5L147.5 152.2L155.6 149.8L163.7 147.7L171.9 145.8L180 144.1L188.1 142.2L196.3 140.7L204.4 139L212.5 137.5L220.7 136L228.8 134.7L236.9 133.4L245.1 131.9L253.2 130.9L261.3 129.6L269.5 128.5L277.6 127.2L285.7 126.2L293.9 125.1L302 124.2L310.1 123.2L318.3 122.1L326.4 121.3L334.5 120.4L342.7 119.5L350.8 118.7L358.9 117.8L367.1 117L375.2 116.1L383.3 115.3L391.5 114.6L399.6 113.8L407.7 113.1L415.9 112.3L424 111.7L432.1 111L440.3 110.4L448.4 109.7L456.5 109.1L464.7 108.5L472.8 107.8L480.9 107.2L489.1 106.5L497.2 105.9L505.3 105.3L513.5 104.8L521.6 104.2L529.7 103.5L537.9 103.1L546 102.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">Small chart</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="179.2" y="40" style="fill:var(--muted)">Medium chart</text><line x1="275.6" x2="287.6" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="291.6" y="40" style="fill:var(--muted)">Large chart</text><line x1="380.8" x2="392.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="396.8" y="40" style="fill:var(--muted)">DNA formula</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Human-year equivalents from 1 to 16 dog years: the three size columns of the AVMA-style chart the tool uses (only the medium column confirmed against the poster) and the Wang et al. 2020 formula, 16 ln(age) + 31. Worked out with the tool's dogChart() and dogFormula().</figcaption></figure>
<!-- /fig:curves -->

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
