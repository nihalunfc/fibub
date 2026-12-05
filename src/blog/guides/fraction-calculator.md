---
title: "Why fractions need a common denominator, and why dividing flips"
summary: "The ideas behind fraction sums: common denominators, multiplying across, flip-and-multiply, simplifying, and how repeating decimals turn back into fractions."
tools: [fraction-calculator, percentage-calculator, long-division-calculator, scientific-calculator]
updated: 2026-12-05
sources:
  - "Standard arithmetic of fractions (common denominators, multiply across, flip and multiply). No outside rules or rates."
---

Fractions trip people up because each of the four operations follows a different rule, and the rules look arbitrary until you see why they work. This article explains the reasoning behind the fraction calculator, for students, parents and anyone scaling a recipe. When the answer needs to become a percent change, go on to the [[percentage-calculator]]; to see the digits of a division worked by hand, try the [[long-division-calculator]]; and for powers, roots and everything else, use the [[scientific-calculator]].

## What it is

A fraction **a/b** means "a pieces, each one b-th of a whole". The top number (numerator) counts pieces; the bottom number (denominator) says how big each piece is.

**Adding and subtracting need the same size of piece.** You cannot add 3 eighths to 5 sixths directly, any more than you can add 3 metres to 5 feet without converting. So both fractions are rewritten over a shared denominator. The smallest one that works is the **lowest common multiple (LCM)** of the two bottoms. For 8 and 6 the LCM is 24, because 24 is the first number both divide into.

**Multiplying needs no common denominator.** Taking a/b of c/d means cutting c/d into b parts and keeping a of them, which gives (a × c) / (b × d).

**Dividing asks "how many of these fit into that?"** Dividing by c/d is the same as multiplying by d/c, its **reciprocal**: six halves fit into 3, and 3 × 2/1 = 6.

**Simplifying** divides top and bottom by their **greatest common divisor (GCD)**, the biggest whole number that divides both. 28/6 has GCD 2, so it becomes 14/3.

**Repeating decimals are fractions too.** A decimal that repeats for ever, such as 0.2777..., is written 0.2(7), with the repeating part in brackets. Any repeating decimal can be turned back into an exact fraction, and any fraction gives either a decimal that ends or one that repeats.

## How to use it

1. Type the first number in the **First** box: a fraction such as 3/4, a mixed number with a space such as 2 1/2, a whole number, or a decimal.
2. Choose **Add**, **Subtract**, **Multiply** or **Divide** under **Operation**.
3. Type the second number in the **Second** box. The answer appears at once as a fraction, a mixed number when it is bigger than 1, a decimal and a percent.
4. Open **Show the working** to read each step: the improper fractions, the common bottom, the tops combined and the simplifying.
5. Press **Copy result** to paste the sum and its decimal and percent elsewhere.
6. In the lower box, type a fraction, a decimal such as 0.2(7) or a percent such as 12.5% to see all its other forms.

## A worked example

A baker has two part-bags of flour: 2 3/8 cups and 1 5/6 cups.

- **How much in all?** As improper fractions, 2 3/8 = 19/8 and 1 5/6 = 11/6. The LCM of 8 and 6 is 24, so 19/8 = 57/24 and 11/6 = 44/24. Adding the tops: 57 + 44 = 101, giving **101/24 cups = 4 5/24 cups**, about 4.208(3) cups.
- **How much more is in the first bag?** 57/24 − 44/24 = **13/24 cup**, or 0.541(6) cup.
- **How many batches from 3 1/2 cups if each batch needs 3/4 cup?** 3 1/2 = 7/2, and 7/2 ÷ 3/4 = 7/2 × 4/3 = 28/6. The GCD of 28 and 6 is 2, so the answer is **14/3 = 4 2/3 batches**: four full batches and two thirds of another.
- **Two thirds of 9/10 kg of butter:** 2/3 × 9/10 = 18/30, and dividing by the GCD 6 gives **3/5 kg**, which is 0.6 kg or 60%.

Going the other way, a measured value of 0.2777... kg typed as 0.2(7) comes back as **5/18 kg**, which is 27.(7)% of a kilogram.

## Checked with the tools

Every number above was run through the calculator's own code (`src/lib/everyday/fraction-calculator.ts`) in Node: `parse()` read 2 3/8, 1 5/6, 3 1/2 and 0.2(7); `calc()` gave 101/24, 13/24, 14/3 and 3/5 with the same steps the page shows (LCM 24, GCD 2, GCD 6); and `mixed()`, `decimal()` and `percent()` gave 4 5/24, 4.208(3), 0.541(6), 4.(6), 27.(7)% and 0.6. The code keeps exact whole-number fractions throughout, so nothing is rounded.

## Where it is used

- **Cooking and baking.** Halving or doubling a recipe means multiplying every amount by 1/2 or 2; combining part-packets means adding.
- **Woodwork and sewing.** Imperial tape measures read in eighths and sixteenths of an inch, so cuts and offcuts are fraction subtractions.
- **Probability.** The chance of two independent events both happening is the product of their fractions.

## Common mistakes

- **Adding the bottoms.** 1/2 + 1/3 is not 2/5. Rewrite both over 6 first: 3/6 + 2/6 = 5/6.
- **Flipping the wrong fraction.** When dividing, only the second fraction (the divisor) is flipped. Flip the first and you get the reciprocal of the right answer.
- **Forgetting the whole part of a mixed number.** 2 1/2 × 2 is 5, not 4 1/2. Turn mixed numbers into improper fractions (5/2) before multiplying.
- **Rounding a repeating decimal too early.** 0.33 is not 1/3. Typing 0.(3) keeps it exact.

## Questions people ask

**Do I have to use the lowest common denominator?** No. Any common multiple works, such as 48 for eighths and sixths, but the lowest one keeps the numbers small and means less simplifying at the end.

**Why does a fraction give a repeating decimal?** When you divide, the remainders can only take values from 1 to the bottom number minus 1. Sooner or later one repeats, and from then on the digits repeat too. Only bottoms made purely of 2s and 5s, the factors of 10, end cleanly.

**Is a negative fraction written -3/4 or 3/-4?** They are the same number. The usual form keeps the minus sign on the top or in front, with a positive bottom.
