---
title: "Why long division works: place value, remainders and repeating digits"
seoTitle: "Why long division works: place value and remainders"
summary: "The idea behind the bus stop method: why you divide one place at a time, what a remainder means, decimals in the divisor, and why some answers never end."
tools: [long-division-calculator, fraction-calculator, percentage-calculator, flashcards]
updated: 2026-12-06
sources:
  - "The standard written (bus stop) method of long division and the column method of long multiplication taught in school. Standard arithmetic, no outside rules or rates."
---

Long division is often taught as a routine to memorise: divide, multiply, subtract, bring down, repeat. It makes much more sense once you see that each round is simply sharing out one place value at a time, starting with the biggest. This guide explains that idea, for students learning the method, parents helping with homework and adults who want to check a sum by hand. Turn a remainder into a fraction with the [[fraction-calculator]], express an answer as a percent with the [[percentage-calculator]], and drill times tables, which make every step faster, with [[flashcards]].

## What it is

Dividing 7,350 by 16 means asking "how many groups of 16 fit into 7,350?" Doing it all at once is hard, so the method splits 7,350 into its place values (thousands, hundreds, tens, ones) and shares them out from the left.

Each round has four moves:

1. **Divide**: how many times does the divisor fit into the number you are looking at? That digit goes in the answer above the bar.
2. **Multiply**: that digit times the divisor.
3. **Subtract**: what is left over at this place value.
4. **Bring down** the next digit. The leftover is now worth ten times more in the next column, which is why the next digit is written beside it, not added to it.

When there are no digits left, what remains is the **remainder**: the part too small to make another whole group. The check is always the same: **divisor × quotient + remainder = the number you started with**.

**Decimals.** To keep going past the decimal point, you write zeros after it and carry on; each new digit of the answer is a tenth, a hundredth and so on. If the divisor has a decimal point, both numbers are multiplied by the same power of ten first: 9.7 ÷ 0.3 becomes 97 ÷ 3, which has the same answer, because both were scaled by 10.

**Repeating answers.** Each remainder is smaller than the divisor, so there are only a few possible values. If the division does not end, a remainder must come back sooner or later, and from then on every step repeats, so the digits repeat too.

## How to use it

1. Choose **Divide** (or **Multiply** for long multiplication in columns).
2. Type the **Number to divide** and the **Divide by** number. Positive numbers only; decimals are fine.
3. Pick **Whole number and remainder**, or 1, 2, 3, 5 or 10 decimal places.
4. Read the bus stop layout and the sentence for each step underneath.
5. Press **Print** for a clean homework sheet, or **Copy result**.

## A worked example

**7,350 ÷ 16.**

- 16 does not go into 7, so take **73**. 16 goes into 73 **4** times: 4 × 16 = 64, and 73 − 64 = **9**.
- Bring down 5 to make **95**. 16 goes **5** times: 80, leaving **15**.
- Bring down 0 to make **150**. 16 goes **9** times: 144, leaving **6**.
- The answer is **459 remainder 6**. Check: 16 × 459 = 7,344, and 7,344 + 6 = 7,350.

With 3 decimal places the division carries on with zeros (60, 120, 80) and ends exactly: **459.375**.

**9.7 ÷ 0.3** as a whole number and remainder. Moving the point gives 97 ÷ 3 = 32 remainder 1. But that 1 belongs to the scaled-up sum: in the original numbers it is **0.1**, and 0.3 × 32 + 0.1 = 9.7. So the answer is **32 remainder 0.1**.

**2 ÷ 7** to 6 places gives **0.285714**, and the remainder is back to 2, so the next six digits will be 285714 again.

## Checked with the tools

Every answer above came from the calculator's own code, `parseNum()`, `divide()` and `multiply()` in `src/lib/everyday/long-division-calculator.ts`, run in Node. While checking, we found that the tool gave the remainder of the scaled-up sum: 9.7 ÷ 0.3 showed "32 remainder 1" and 12.7 ÷ 5 showed "2.5 remainder 2". It now gives 0.1 and 0.2, with a note explaining why, and a new check in its tests pins this.

The chart divides 1 by every number from 2 to 40, to 60 places, and finds where a remainder first comes back.

<!-- fig:cycle -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="1/7 repeats 6 digits, 1/17 repeats 16 and 1/29 repeats 28; 1/2, 1/4, 1/5, 1/8 and others end." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many digits repeat in 1 ÷ d?</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many digits repeat in 1 ÷ d?</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.1" y2="219.1" style="stroke:var(--line)"/><text x="52" y="223.1" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="166.3" y2="166.3" style="stroke:var(--line)"/><text x="52" y="170.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="60.6" y2="60.6" style="stroke:var(--line)"/><text x="52" y="64.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="70.2" x2="70.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="70.2" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="106.8" x2="106.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="106.8" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="167.8" x2="167.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="167.8" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="228.8" x2="228.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="228.8" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="289.8" x2="289.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="289.8" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="411.8" x2="411.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="411.8" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="472.8" x2="472.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="472.8" y="289" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="533.8" x2="533.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="533.8" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Divisor d</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Repeating digits</text><circle cx="82.4" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="119" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="131.2" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="261.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="192.2" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="216.6" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="228.8" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="187.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="265.4" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="277.6" cy="176.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="314.2" cy="261.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="326.4" cy="155.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="338.6" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="375.2" cy="256.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="387.4" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="124" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="411.8" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="192.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="261.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="460.6" cy="187.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="472.8" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="266.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="256.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="509.4" cy="176.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="521.6" cy="240.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="70.2" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="94.6" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="106.8" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="143.4" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="167.8" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="241" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="289.8" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="436.2" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="533.8" cy="272" r="3.5" style="fill:var(--c-tools);opacity:1"/><path d="M70.2 266.7L533.8 65.9" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Repeats</text><circle cx="139.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="150.4" y="40" style="fill:var(--muted)">Ends (only 2s and 5s)</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:4 4"/><text x="327.6" y="40" style="fill:var(--muted)">d − 1, the most possible</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. 1 ÷ d for d = 2 to 40, worked by the calculator's own divide() to 60 places. A dot on zero means the division ends (d is made only of 2s and 5s: 2, 4, 5, 8, 10, 16, 20, 25, 32, 40). Otherwise the dot is the length of the repeating block, read from the step where a remainder first comes back. No block can be longer than d − 1 (dashed line).</figcaption></figure>
<!-- /fig:cycle -->

Divisors made only of 2s and 5s (the factors of 10) end. The others repeat, and the repeating block is never longer than the divisor minus 1: 1/7 repeats 6 digits and 1/17 repeats 16.

## Where it is used

- **Sharing and unit prices.** Splitting a bill, or working out the price per item, is division with a remainder or a decimal.
- **Packing and cutting.** How many 16-seat minibuses for 7,350 people? 459 full, and the remainder of 6 means a 460th bus.
- **Checking a calculator.** Doing the first two digits by hand catches a mistyped number.

## Common mistakes

- **Forgetting a zero in the answer.** When the divisor does not fit after bringing down a digit, write 0 in the answer before bringing down the next one. 505 ÷ 5 is 101, not 11.
- **Moving the point in only one number.** Multiply both by the same power of ten.
- **Reading the scaled remainder as the real one.** After moving the point, divide the remainder back.
- **A remainder bigger than the divisor.** That means the digit above was too small; go up by one.
- **Rounding too early.** Work one place past the one you need, then round.

## Questions people ask

**Why do we start from the left?** The biggest place values are shared first, so any leftover can be passed down to the smaller ones. Starting from the right would leave nowhere to pass it.

**What is short division?** The same method with the multiply and subtract done in your head, writing only the small carried remainders. It suits one-digit divisors.

**How do I turn the remainder into a fraction?** Put it over the divisor: 459 remainder 6 is 459 6/16, which simplifies to 459 3/8.
