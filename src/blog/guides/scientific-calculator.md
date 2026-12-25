---
title: "Order of operations on a calculator: why -3^2 is -9, and degrees vs radians"
seoTitle: "Calculator order of operations and degrees vs radians"
summary: "How a scientific calculator reads an expression: brackets, powers, the leading minus, implicit multiplication, degrees vs radians, nCr and nPr."
tools: [scientific-calculator, unit-converter, equation-solver, matrix-calculator]
updated: 2026-12-07
sources:
  - "Order of operations: brackets, then powers and factorials, then multiplication and division, then addition and subtraction, with a leading minus applied after the power (so -2^2 = -4), as in standard mathematical convention."
  - "Constants are the exact SI values fixed in 2019 for the speed of light, Planck constant, Boltzmann constant, Avogadro constant and elementary charge, plus standard gravity 9.80665 m/s2, G = 6.6743e-11 and R = 8.314462618 (NIST, physics.nist.gov/cuu/Constants, checked 2026-12-05)."
  - "nPr = n!/(n-r)! and nCr = n!/(r!(n-r)!). Results are shown to 12 significant digits."
---

Two people type the same keys into two calculators and get different answers. Usually neither calculator is broken: one of them read the expression in a different order, or was set to radians instead of degrees. This guide explains how a scientific calculator decides what to work out first, what the angle setting does, and how counting functions like nCr work, so you can trust the number on the screen. The fibub scientific calculator reads a whole line at once and follows the rules below. To change units before you calculate, use the [[unit-converter]]; to solve for an unknown instead of working out a value, try the [[equation-solver]]; and for grids of numbers, the [[matrix-calculator]].

## What it is

An expression is read in a fixed order of precedence, from first to last:

1. **Brackets**: anything inside ( ) is worked out first.
2. **Powers and factorials**: 4^2, 5!. Powers stack from the right, so 2^3^2 means 2^(3^2) = 2^9 = 512.
3. **A leading minus**: −3^2 means −(3^2), which is −9. To square −3, write (−3)^2.
4. **Multiplication and division**, left to right. Writing two things side by side, like 2π or 2(1+2), multiplies them at this same level.
5. **Addition and subtraction**, left to right.

**Percent** (%) divides the number before it by 100, so 200 × 15% is 30.

**Angles** can be measured in degrees (a full turn is 360°) or radians (a full turn is 2π, about 6.283). sin, cos and tan read their input in the chosen unit, and the inverse functions answer in it. The same key, cos(60), gives 0.5 in degrees and about −0.952 in radians, because 60 radians is nearly ten full turns.

**Factorial** n! multiplies every whole number from 1 to n. **nPr**, permutations, counts ordered picks of r from n: n! ÷ (n − r)!. **nCr**, combinations, counts unordered picks: n! ÷ (r! (n − r)!).

## How to use it

1. Type an expression in the box, or tap the keys. The answer appears under it as you type.
2. Choose Degrees or Radians before any trig.
3. Press = or Enter to save the line to History; tap a past line to bring it back.
4. Use Ans for the last answer, and M+, M−, MR and MC to keep a running number.
5. Type constant names such as c, h or NA, or use ×10ˣ (or 1.5e3) for scientific notation. Copy result copies the number.

## A worked example

A student works through a physics and maths sheet:

- **2 + 3 × 4^2**: power first (16), then 3 × 16 = 48, then 2 + 48 = **50**.
- **−3^2** gives **−9**; **(−3)^2** gives **9**.
- **2^3^2** gives **512**, not 64.
- **6 ÷ 2(1 + 2)**: implicit multiplication sits with ÷ and ×, read left to right, so 6 ÷ 2 = 3, then 3 × 3 = **9**.
- In degrees, **sin(45)** = **0.707106781187** and **asin(0.5)** = **30**. In radians, **asin(0.5)** = **0.523598775598**, which is π ÷ 6.
- A committee of 3 from 10 people: **nCr(10, 3) = 120**. A president, secretary and treasurer from 10: **nPr(10, 3) = 720**, six times as many because each group of 3 can be ordered 3! = 6 ways.
- Frequency of light with a 500 nm wavelength: **c ÷ (500e-9)** = **5.99584916 × 10^14 Hz**.
- **0.1 + 0.2** shows **0.3**, because results are rounded to 12 significant digits.

## Checked with the tools

Each line above was run through the calculator's own parser (`evaluate()` and `show()` in `src/lib/everyday/sciparse.ts`) with Node, in the stated angle mode. It returned exactly the values shown: 50, −9, 9, 512, 9, 0.707106781187, 30, 0.523598775598, 120, 720, 599584916000000 and 0.3. It also refused tan(90) in degrees and 1 ÷ 0 with a message, and capped factorials at 170!.

The chart shows why the angle mode matters: the same parser evaluates sin(x) for x from 0 to 360, once in each mode.

<!-- fig:modes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="sin(45) is 0.707106781187 in degrees mode and 0.850903524534 in radians mode; sin(90) is 1 and 0.893996663601." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same keys, sin(x), in two angle modes</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same keys, sin(x), in two angle modes</text><line x1="58" x2="546" y1="214.2" y2="214.2" style="stroke:var(--line)"/><text x="52" y="218.2" text-anchor="end" style="fill:var(--muted)">-1</text><line x1="58" x2="546" y1="175.1" y2="175.1" style="stroke:var(--line)"/><text x="52" y="179.1" text-anchor="end" style="fill:var(--muted)">-0.5</text><line x1="58" x2="546" y1="136" y2="136" style="stroke:var(--line)"/><text x="52" y="140" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="96.9" y2="96.9" style="stroke:var(--line)"/><text x="52" y="100.9" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="57.8" y2="57.8" style="stroke:var(--line)"/><text x="52" y="61.8" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="119" x2="119" y1="222" y2="226" style="stroke:var(--muted)"/><text x="119" y="239" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="180" x2="180" y1="222" y2="226" style="stroke:var(--muted)"/><text x="180" y="239" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="302" x2="302" y1="222" y2="226" style="stroke:var(--muted)"/><text x="302" y="239" text-anchor="middle" style="fill:var(--muted)">180</text><line x1="424" x2="424" y1="222" y2="226" style="stroke:var(--muted)"/><text x="424" y="239" text-anchor="middle" style="fill:var(--muted)">270</text><line x1="546" x2="546" y1="222" y2="226" style="stroke:var(--muted)"/><text x="546" y="239" text-anchor="middle" style="fill:var(--muted)">360</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Number typed inside sin( )</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Answer</text><path d="M58 136L60.7 133.3L63.4 130.5L66.1 127.8L68.8 125.1L71.6 122.4L74.3 119.7L77 117.1L79.7 114.5L82.4 111.8L85.1 109.3L87.8 106.7L90.5 104.2L93.2 101.7L96 99.3L98.7 96.9L101.4 94.6L104.1 92.3L106.8 90L109.5 87.9L112.2 85.7L114.9 83.7L117.6 81.7L120.4 79.8L123.1 77.9L125.8 76.1L128.5 74.4L131.2 72.7L133.9 71.2L136.6 69.7L139.3 68.3L142 67L144.8 65.7L147.5 64.6L150.2 63.5L152.9 62.5L155.6 61.6L158.3 60.8L161 60.1L163.7 59.5L166.4 59L169.2 58.6L171.9 58.2L174.6 58L177.3 57.9L180 57.8L182.7 57.9L185.4 58L188.1 58.2L190.8 58.6L193.6 59L196.3 59.5L199 60.1L201.7 60.8L204.4 61.6L207.1 62.5L209.8 63.5L212.5 64.6L215.2 65.7L218 67L220.7 68.3L223.4 69.7L226.1 71.2L228.8 72.7L231.5 74.4L234.2 76.1L236.9 77.9L239.6 79.8L242.4 81.7L245.1 83.7L247.8 85.7L250.5 87.9L253.2 90L255.9 92.3L258.6 94.6L261.3 96.9L264 99.3L266.8 101.7L269.5 104.2L272.2 106.7L274.9 109.3L277.6 111.8L280.3 114.5L283 117.1L285.7 119.7L288.4 122.4L291.2 125.1L293.9 127.8L296.6 130.5L299.3 133.3L302 136L304.7 138.7L307.4 141.5L310.1 144.2L312.8 146.9L315.6 149.6L318.3 152.3L321 154.9L323.7 157.5L326.4 160.2L329.1 162.7L331.8 165.3L334.5 167.8L337.2 170.3L340 172.7L342.7 175.1L345.4 177.4L348.1 179.7L350.8 182L353.5 184.1L356.2 186.3L358.9 188.3L361.6 190.3L364.4 192.2L367.1 194.1L369.8 195.9L372.5 197.6L375.2 199.3L377.9 200.8L380.6 202.3L383.3 203.7L386 205L388.8 206.3L391.5 207.4L394.2 208.5L396.9 209.5L399.6 210.4L402.3 211.2L405 211.9L407.7 212.5L410.4 213L413.2 213.4L415.9 213.8L418.6 214L421.3 214.1L424 214.2L426.7 214.1L429.4 214L432.1 213.8L434.8 213.4L437.6 213L440.3 212.5L443 211.9L445.7 211.2L448.4 210.4L451.1 209.5L453.8 208.5L456.5 207.4L459.2 206.3L462 205L464.7 203.7L467.4 202.3L470.1 200.8L472.8 199.3L475.5 197.6L478.2 195.9L480.9 194.1L483.6 192.2L486.4 190.3L489.1 188.3L491.8 186.3L494.5 184.1L497.2 182L499.9 179.7L502.6 177.4L505.3 175.1L508 172.7L510.8 170.3L513.5 167.8L516.2 165.3L518.9 162.7L521.6 160.2L524.3 157.5L527 154.9L529.7 152.3L532.4 149.6L535.2 146.9L537.9 144.2L540.6 141.5L543.3 138.7L546 136" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 136L60.7 64.9L63.4 195.2L66.1 157.8L68.8 58.7L71.6 178.5L74.3 178L77 58.6L79.7 158.5L82.4 194.7L85.1 64.6L87.8 136.7L90.5 206.8L93.2 76.4L96 114.8L98.7 213.2L101.4 92.9L104.1 94.6L106.8 213.5L109.5 112.8L112.2 77.7L114.9 207.7L117.6 134.6L120.4 65.5L123.1 196.1L125.8 156.5L128.5 58.9L131.2 179.7L133.9 176.8L136.6 58.4L139.3 159.8L142 193.8L144.8 64.1L147.5 138.1L150.2 206.2L152.9 75.5L155.6 116.2L158.3 213L161 91.7L163.7 95.8L166.4 213.7L169.2 111.5L171.9 78.7L174.6 208.2L177.3 133.2L180 66.1L182.7 196.9L185.4 155.2L188.1 59.1L190.8 180.8L193.6 175.6L196.3 58.2L199 161.1L201.7 192.8L204.4 63.5L207.1 139.5L209.8 205.6L212.5 74.6L215.2 117.5L218 212.8L220.7 90.6L223.4 97L226.1 213.8L228.8 110.2L231.5 79.6L234.2 208.7L236.9 131.8L239.6 66.7L242.4 197.8L245.1 153.8L247.8 59.4L250.5 182L253.2 174.4L255.9 58.1L258.6 162.5L261.3 191.9L264 63L266.8 140.8L269.5 204.9L272.2 73.8L274.9 118.8L277.6 212.5L280.3 89.5L283 98.2L285.7 214L288.4 108.9L291.2 80.6L293.9 209.2L296.6 130.5L299.3 67.4L302 198.6L304.7 152.5L307.4 59.6L310.1 183.1L312.8 173.2L315.6 58L318.3 163.7L321 190.9L323.7 62.5L326.4 142.2L329.1 204.3L331.8 73L334.5 120.2L337.2 212.2L340 88.4L342.7 99.4L345.4 214.1L348.1 107.6L350.8 81.6L353.5 209.7L356.2 129.1L358.9 68.1L361.6 199.5L364.4 151.1L367.1 60L369.8 184.2L372.5 172L375.2 57.9L377.9 165L380.6 189.9L383.3 62.1L386 143.6L388.8 203.6L391.5 72.1L394.2 121.6L396.9 211.9L399.6 87.3L402.3 100.7L405 214.1L407.7 106.3L410.4 82.6L413.2 210.1L415.9 127.7L418.6 68.8L421.3 200.3L424 149.8L426.7 60.3L429.4 185.2L432.1 170.7L434.8 57.9L437.6 166.3L440.3 188.9L443 61.6L445.7 145L448.4 202.9L451.1 71.4L453.8 122.9L456.5 211.5L459.2 86.2L462 101.9L464.7 214.2L467.4 105L470.1 83.6L472.8 210.6L475.5 126.3L478.2 69.5L480.9 201L483.6 148.4L486.4 60.6L489.1 186.3L491.8 169.5L494.5 57.8L497.2 167.6L499.9 187.9L502.6 61.2L505.3 146.3L508 202.2L510.8 70.6L513.5 124.3L516.2 211.2L518.9 85.2L521.6 103.2L524.3 214.2L527 103.8L529.7 84.6L532.4 211L535.2 125L537.9 70.2L540.6 201.8L543.3 147L546 61" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Degrees mode</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="186.4" y="40" style="fill:var(--muted)">Radians mode</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>sin(x) for every even number from 0 to 360, evaluated by the calculator's own parser in degrees mode and in radians mode. In radians the answer swings through a full cycle every 6.28, so a wrong mode gives a confident but wrong number.</figcaption></figure>
<!-- /fig:modes -->

## Where it is used

- **School and exams.** Trig, logs and combinations in maths, physics and chemistry homework.
- **Science and engineering.** Quick sums with physical constants, such as frequency from wavelength or energy from a photon count.
- **Statistics and probability.** nCr and factorials for counting outcomes, as in lottery-style odds or committee picks.
- **Finance students.** Powers and roots for growth rates before moving to a dedicated finance tool.
- **Programming.** Checking what a formula should give before writing it in code, where precedence rules are similar.

## Common mistakes

- **Forgetting the angle mode.** If sin(30) does not give 0.5, you are in radians.
- **Squaring a negative without brackets.** −3^2 is −9; write (−3)^2 for 9.
- **Typing ÷ for a long fraction.** 1 ÷ 2 × 3 is 1.5, not 1/6. Put the bottom in brackets: 1 ÷ (2 × 3).
- **Expecting a value where none exists.** tan(90°), ln(0) and 1 ÷ 0 have no answer, so the calculator says so.
- **Mixing up nPr and nCr.** If order matters (first, second, third), use nPr.

## Questions people ask

**Is 6 ÷ 2(1+2) really 9?** On this calculator, yes, because it treats implicit multiplication like ×. Some calculators give 1, because they bind 2(1+2) more tightly. Brackets remove the doubt.

**Why does it show 12 digits?** Computers store numbers in binary, so tiny errors like 0.30000000000000004 appear. Rounding to 12 digits hides that noise.

**How big a factorial can it do?** Up to 170!, about 7.26 × 10^306. 171! is too big for standard numbers.
