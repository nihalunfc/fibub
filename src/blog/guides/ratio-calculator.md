---
title: "What is a ratio? Simplify, scale and share an amount in a ratio"
seoTitle: "What is a ratio? Simplify, scale and share in a ratio"
summary: "What a ratio means, and how to simplify it, scale it, solve a proportion and split an amount, plus the rounding trap when shares do not divide evenly."
tools: [ratio-calculator, percentage-calculator, fraction-calculator, aspect-ratio-calculator]
updated: 2026-12-08
sources:
  - "Standard arithmetic of ratios and proportion (cross-multiplication, greatest common divisor, shares of a total). No outside rates or rules."
---

A ratio compares amounts of the same kind: 2 cups of rice to 3 cups of water, 4 boys to 5 girls, or a map where 1 cm stands for 50 km. It shows up in recipes, paint, maps, money and school maths, and the same few moves solve almost every problem. If a ratio needs turning into a percent, use the [[percentage-calculator]]; for fractions of a whole, the [[fraction-calculator]]; and for screen and photo shapes, the [[aspect-ratio-calculator]].

## What it is

A ratio of 2 to 3 is written 2 : 3. It says that for every 2 of the first thing there are 3 of the second. Unlike a fraction, it compares part to part: 2 : 3 means the whole has 5 parts, so the first thing is 2/5 and the second 3/5.

The key ideas are these.

- **Equivalent ratios.** Multiplying or dividing every part by the same number gives the same ratio: 2 : 3 = 4 : 6 = 10 : 15.
- **Simplest form.** Divide every part by their greatest common divisor, the biggest number that divides all of them. 12 : 18 : 30 becomes 2 : 3 : 5 because 6 divides all three. Decimals are first scaled to whole numbers, so 1.5 : 4.5 becomes 15 : 45 and then 1 : 3.
- **Proportion.** Two ratios are equal when A : B = C : D, which means A × D = B × C. This "cross-multiplying" finds the missing number: D = B × C ÷ A.
- **Scaling.** If you know one part's new value, the scale factor is the new value divided by the old, and every part is multiplied by it.
- **Sharing.** To split a total in a ratio, add the parts, divide the total by that count to get the value of one part, then multiply by each part.

## How to use it

1. Choose the job: find the missing number, simplify, scale from one known part, or split an amount.
2. Type the ratio with colons, commas or spaces. For a missing number, fill three of the four boxes.
3. For scaling, pick which part you know and its value.
4. For splitting, type the total and choose how many decimals to show.
5. Read the answer and the working underneath.
6. Press Copy to paste the result.

## A worked example

Rice and water for a recipe are in the ratio 2 : 3. How much water goes with 10 cups of rice? The scale factor is 10 ÷ 2 = 5, so the water is 3 × 5 = **15 cups**. By cross-multiplying, 2 : 3 = 10 : ?, so ? = 3 × 10 ÷ 2 = 15.

Now split a 100 pound prize between two people in the ratio 2 : 3. There are 5 parts, so one part is 100 ÷ 5 = 20 pounds. The shares are 2 × 20 = **40 pounds** and 3 × 20 = **60 pounds**, which are 40% and 60% of the prize.

A three-way split shows the rounding trap. Splitting 100.00 equally three ways gives 33.333..., which shown to the cent is 33.33 each. Together that is 99.99, one cent short. The spare cent has to be given to one person, since no coin can be split.

## Checked with the tools

The numbers above came from the calculator's own code (`src/lib/everyday/ratio-calculator.ts`): `solveProportion(2, 3, 10)` gave 15, `simplify([12, 18, 30])` gave 2 : 3 : 5, `scaleTo([2, 3], 0, 10)` gave 10 : 15, and `split([2, 3], 100)` gave 40 and 60. The chart splits 100.00 into n equal shares for n from 2 to 30 and plots how many cents the rounded shares are over or under the total.

<!-- fig:cents -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Splitting 100.00 into n equal shares, rounded to cents. For 3 shares the total is off by -1 cent; for 6 it is 2; the range over n = 2 to 30 is -10 to 10 cents." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Splitting 100.00 equally: cents lost or gained</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Splitting 100.00 equally: cents lost or gained</text><line x1="58" x2="546" y1="224.8" y2="224.8" style="stroke:var(--line)"/><text x="52" y="228.8" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="178.9" y2="178.9" style="stroke:var(--line)"/><text x="52" y="182.9" text-anchor="end" style="fill:var(--muted)">-5</text><line x1="58" x2="546" y1="133" y2="133" style="stroke:var(--line)"/><text x="52" y="137" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="87.1" y2="87.1" style="stroke:var(--line)"/><text x="52" y="91.1" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="41.2" y2="41.2" style="stroke:var(--line)"/><text x="52" y="45.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="110.3" x2="110.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="110.3" y="251" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="197.4" x2="197.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="197.4" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="284.6" x2="284.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="284.6" y="251" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="371.7" x2="371.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="371.7" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="458.9" x2="458.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="458.9" y="251" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Number of equal shares</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rounded shares minus 100.00 (cents)</text><line x1="58" x2="546" y1="133" y2="133" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="128" text-anchor="end" style="fill:var(--muted)">exact</text><circle cx="58" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="75.4" cy="142.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="92.9" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="110.3" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="127.7" cy="114.6" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="145.1" cy="105.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="162.6" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="142.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="197.4" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="214.9" cy="142.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="232.3" cy="169.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="249.7" cy="160.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="267.1" cy="169.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="284.6" cy="87.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="319.4" cy="169.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="336.9" cy="59.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="354.3" cy="188.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="371.7" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="389.1" cy="169.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="406.6" cy="41.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="87.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="441.4" cy="59.5" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="458.9" cy="133" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="476.3" cy="41.2" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="493.7" cy="224.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="511.1" cy="169.7" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="528.6" cy="87.1" r="3.4" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="224.8" r="3.4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Each dot is split() with n equal parts of 100.00 rounded to 2 decimals. Dots on zero divide exactly. Where the dot is not on zero, the rounded shares no longer add to the total and the spare cents have to be given to one share.</figcaption></figure>
<!-- /fig:cents -->

Some n divide exactly (2, 4, 5, 8, 10, 16, 20, 25), so the difference is zero. Others drift, such as 3 shares (1 cent short) or 22 shares (10 cents over), because every share is rounded the same way. That is why the tool flags it when the rounded shares do not add back to the total.

## Where it is used

- **Cooking.** Scaling a recipe up or down keeps the ratio of ingredients.
- **Maps and models.** A scale of 1 : 50,000 means 1 cm on the map is 500 m on the ground.
- **Mixing.** Concrete, paint and fuel mixes are stated as ratios.
- **Money.** Shares in a business, a bill or an inheritance are split in a ratio.
- **School.** Ratio and proportion questions appear from primary school to exams.

## Common mistakes

- **Mixing part-to-part with part-to-whole.** In 2 : 3 the first thing is 2/5 of the total, not 2/3.
- **Changing only one part.** Both sides of an equivalent ratio must be multiplied by the same number.
- **Reversing the order.** 2 : 3 and 3 : 2 are different; keep the order of the question.
- **Mixing units.** Convert 1 m : 50 cm to 100 cm : 50 cm = 2 : 1 first.
- **Forgetting the rounding when splitting money.** Check that the shares add to the total.

## Questions people ask

**Can a ratio have more than two parts?** Yes, such as 5 : 3 : 2. Simplifying and splitting work the same way.

**How do I write a ratio as 1 : n?** Divide every part by the first one. 2 : 3 becomes 1 : 1.5.

**What does a ratio with a zero mean?** 0 : 5 says the first thing is absent. It can be split, but it cannot be scaled to a non-zero value.
