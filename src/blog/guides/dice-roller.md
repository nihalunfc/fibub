---
title: "Why 7 is the most common roll with two dice, and what 2d6+3 means"
seoTitle: "Why 7 is the most common roll with two dice"
summary: "Dice notation in plain words, why adding dice makes middle totals likely, how to work out the average and the odds of a roll, and how a screen can roll fairly."
tools: [dice-roller, random-number-generator, group-maker, classroom-timer]
updated: 2026-12-06
sources:
  - "Each face is chosen with the browser's secure random generator, so every face is equally likely. Dice notation (NdS+M) is the standard way tabletop games write rolls."
  - "Odds are standard counting (every way the dice can fall), no outside rates."
---

Roll one die and every face is equally likely. Roll two and add them, and suddenly 7 turns up far more often than 2 or 12. That one fact shapes board games, role-playing rules and many school probability lessons. This article explains dice notation such as 2d6+3, why sums of dice bunch up in the middle, and how to work out the average and the odds of any roll by counting. For a plain random number between any two values, use the [[random-number-generator]]; to split a class into teams for a dice game, the [[group-maker]]; and to keep turns moving, the [[classroom-timer]].

## What it is

**Dice notation** is the shorthand games use. **NdS** means "roll N dice with S sides each and add them". A plus or minus adds a fixed number, called a modifier, or more dice:

- **1d20** is one twenty-sided die: 1 to 20.
- **2d6+3** is two six-sided dice plus 3: 5 to 15.
- **1d20-1d4+2** rolls a d20, takes off a d4, and adds 2.

**Why sums bunch in the middle.** With two six-sided dice there are 6 × 6 = 36 equally likely ways for them to land. A total of 2 needs both dice to show 1, which happens one way. A total of 7 can be made six ways: 1+6, 2+5, 3+4, 4+3, 5+2 and 6+1. So 7 comes up 6 times in 36, about 16.7%, while 2 and 12 come up 1 time in 36, about 2.8%. The chances form a triangle.

Add a third die and the triangle rounds into a bell shape; the more dice you add, the more the totals cluster around the middle. That is why some games use 3d6 instead of 1d20 when they want ordinary results to be common and extremes rare.

**The average** of one die with S sides is (S + 1) ÷ 2: 3.5 for a d6, 10.5 for a d20. Averages simply add, so the average of 2d6+3 is 3.5 + 3.5 + 3 = 10.

**Odds by counting.** To find the chance of a total, count the ways to make it and divide by all the ways the dice can land. For many dice, a computer counts for you.

**Fair rolls on a screen.** A computer's random number is a big whole number. Squeezing it into 1 to 6 with a remainder can make some faces very slightly more likely. The dice roller avoids this by throwing away the few numbers at the top of the range that would cause the imbalance and drawing again, so each face is exactly equally likely.

## How to use it

1. Open the [[dice-roller|online dice]] and choose a die from d4 to d100.
2. Set how many dice, 1 to 10, and a number to add or take off.
3. Press **Roll**. The big number is the total; the boxes show each face.
4. Or type notation such as 3d6+2 or 2d8+1d4 in the box and press Roll.
5. Open the history to compare rolls, use the coin tab for heads or tails, or press **Copy result** to share a roll.

## A worked example

A game asks you to roll **3d6+2** and succeed on **15 or more**.

- **Range:** three dice give 3 to 18, so the total runs from **5 to 20**.
- **Average:** 3 × 3.5 + 2 = **12.5**.
- **Most likely totals:** 12 and 13 (dice showing 10 and 11), each made 27 ways out of 6 × 6 × 6 = 216, or **12.5%** each.
- **Chance of 15 or more:** the dice need 13 or more. Counting gives 21 + 15 + 10 + 6 + 3 + 1 = **56 ways out of 216**, about **25.9%**.

Compare a single **1d20+2** for the same target: the d20 needs 13 or more, 8 faces of 20, or **40%**. Each exact total is 5% likely, so on a d20 a 3 is as likely as a 13. On 3d6 the middle wins, so a target of 15 is much harder.

## Checked with the tools

The dice roller's code sits inside its page (`src/tools/dice-roller/Tool.astro`), so the chart script copies its `below()` face picker and `parse()` notation reader line for line. `parse()` read 3d6+2 as three six-sided dice plus 2, refused "2d6+" and "11d6" with the page's messages, and the exact odds above (56 of 216, the 27-way peak, 5% per d20 face) came from counting every way the dice can fall.

<!-- fig:sums -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Two dice make a triangle peaking at 7 (16.7%); one twelve-sided die is flat at 8.3% for every face; real rolls land close to the triangle." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Two six-sided dice (2d6) against one twelve-sided die (1d12)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Two six-sided dice (2d6) against one twelve-sided die (1d12)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="102.4" x2="102.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="102.4" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="146.7" x2="146.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="146.7" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="191.1" x2="191.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="191.1" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="235.5" x2="235.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="235.5" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="279.8" x2="279.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="279.8" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="324.2" x2="324.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="324.2" y="269" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="368.5" x2="368.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="368.5" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="412.9" x2="412.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="412.9" y="269" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="457.3" x2="457.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="457.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="501.6" x2="501.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="501.6" y="269" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Total rolled</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Chance (%)</text><path d="M102.4 223.9L146.7 195.8L191.1 167.9L235.5 139.8L279.8 111.7L324.2 83.6L368.5 111.7L412.9 139.8L457.3 167.9L501.6 195.8L546 223.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="102.4" cy="223.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="146.7" cy="196.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="191.1" cy="170.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="235.5" cy="144.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="279.8" cy="110.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="324.2" cy="85" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="368.5" cy="112.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="412.9" cy="121.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="457.3" cy="169.5" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="501.6" cy="201.2" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="225.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><path d="M58 167.9L102.4 167.9L146.7 167.9L191.1 167.9L235.5 167.9L279.8 167.9L324.2 167.9L368.5 167.9L412.9 167.9L457.3 167.9L501.6 167.9L546 167.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">2d6 exact</text><circle cx="153.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="164.8" y="40" style="fill:var(--muted)">3,600 rolls of 2d6</text><line x1="304.4" x2="316.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="320.4" y="40" style="fill:var(--muted)">1d12 exact</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Exact chance of each total for 2d6 (solid) and 1d12 (dashed), counted from every way the dice can fall, with 3,600 rolls of 2d6 made by the Dice roller's own random code (dots; they shift a little each time the chart is rebuilt).</figcaption></figure>
<!-- /fig:sums -->

The 3,600 real rolls through the copied code land within about one percentage point of the exact triangle. They shift a little each time the chart is rebuilt, as real dice would.

## Where it is used

- **Board games**, where two-dice totals decide moves, so totals near 7 come up most.
- **Role-playing games**, which use the d20 for flat odds and several dice for damage that clusters around an average.
- **Maths lessons**, where a class rolls 100 times and compares its counts to the triangle.

## Common mistakes

- **Thinking a number is "due".** Each roll is independent. A 7 that has not appeared for ten rolls is no more likely on the eleventh.
- **Treating 2d6 like 1d12.** They have different ranges (2 to 12 versus 1 to 12) and very different shapes.
- **Adding the modifier to every die.** In 2d6+3 the 3 is added once to the total, not to each die.
- **Judging fairness from a few rolls.** Twenty rolls can look lopsided by chance. Use a few hundred before deciding a die is unfair.

## Questions people ask

**What is the chance of rolling a double with two dice?** Six doubles out of 36 outcomes: 1 in 6, about 16.7%.

**Why do d10s count from 0 to 9?** A d10 often has a 0 face that counts as 10; two d10s, one for tens and one for units, make a d100. The roller gives 1 to 100 directly.
