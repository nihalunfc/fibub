---
title: "How computers pick random numbers, and what makes a draw fair"
seoTitle: "How computers pick random numbers fairly"
summary: "Pseudo-random versus cryptographic randomness, the modulo bias that makes some numbers more likely, drawing without repeats, and the real odds in a raffle."
tools: [random-number-generator, dice-roller, group-maker, number-base-converter]
updated: 2026-12-07
sources:
  - "Numbers come from the browser's secure random generator (crypto.getRandomValues). Rejection sampling removes the slight bias that simple remainders cause, so every value is equally likely."
---

When a teacher draws a name, a club runs a raffle or a researcher picks a sample, everyone needs to trust that the pick was fair. A computer cannot flip a coin, so it has to make randomness from something, and a careless method can quietly favour some numbers. This article explains how the random number generator makes each pick and how to work out the odds of a draw. For board games, the [[dice-roller]] rolls real dice shapes; to split a class into random teams, use the [[group-maker]]; and to see a picked number in binary or hex, try the [[number-base-converter]].

## What it is

**Pseudo-random generators.** Most programming languages have a quick built-in generator that produces a long sequence of numbers from a starting value, the **seed**. The numbers look random, but anyone who knows the method and the seed can predict them.

**Cryptographic generators.** Browsers also offer `crypto.getRandomValues`, which mixes in unpredictable events from the device (timing jitter, hardware noise) and is built so that past outputs do not reveal future ones. The tool uses it for every pick.

**Modulo bias.** The generator gives a whole number from 0 to 2³² − 1 (4,294,967,295). To get a number from 1 to 6, the obvious step is to take the remainder after dividing by 6. But 2³² is not a multiple of 6: it leaves a remainder of 4, so the values 0 to 3 come up very slightly more often than 4 and 5. With a one-byte generator (0 to 255) the effect is easy to see: 256 ÷ 6 leaves 4, so four of the six faces would have 43 chances in 256 and two would have 42.

**Rejection sampling** fixes it. Any raw number in that uneven leftover strip at the top is thrown away and drawn again. What remains divides evenly, so every value has exactly the same chance.

**Drawing without repeats** works like taking slips from a hat: once a value is picked, it is removed. The tool does a partial shuffle (the Fisher-Yates method), swapping each picked value out of the pool so it cannot come up again.

**Decimals** are whole numbers in disguise. Between 0.50 and 2.50 with 2 decimal places there are 201 possible values (50 to 250 hundredths), and each is equally likely.

## How to use it

1. On the **Numbers** tab, type the **Lowest** and **Highest** values.
2. Set **How many** and **Decimal places** (0 for whole numbers).
3. Tick **No repeats** for a draw where each value can appear once, and **Sort smallest first** for a tidy list.
4. Read the picks and the line with the sum, smallest, largest and average. Press **Pick again** for a fresh draw.
5. For names or items, open **From my list**, type one per line, then set **How many to pick** or tick **Shuffle the whole list**.
6. Press **Copy result** or **Download CSV** to keep the record.

## A worked example

A school fair sells raffle tickets numbered **1 to 250** and has **3 prizes**. Each ticket can win only once, so the draw uses Lowest 1, Highest 250, How many 3, with No repeats ticked. One draw gave 113, 239 and 80; yours will differ.

- **Chance that any one ticket wins a prize:** 3 ÷ 250 = **1.2%**.
- **Chance that someone holding 3 tickets wins at least once:** the chance that none of the three is drawn is (247 × 246 × 245) ÷ (250 × 249 × 248) ≈ 0.9643, so at least one win is about **3.57%**, a little under 3 × 1.2%, which would double-count the chance of winning twice.
- **Possible sets of winners:** 250 × 249 × 248 ÷ (3 × 2 × 1) = **2,573,000**.

Without rejection sampling, how unfair would a 1 to 250 draw be? 2³² ÷ 250 leaves a remainder of **46**, so 46 tickets would have one extra chance in about 17 million. That is tiny, but a fair draw should have no tilt at all, and for small generators the tilt is much larger.

## Checked with the tools

We ran the tool's own `below()` function, read straight from its page code, in Node with the same `crypto.getRandomValues`. In the run charted below, rolling a die 600,000 times gave between 99,771 and 100,566 for each face; a chi-squared test (a standard check of how far counts stray from equal) gave 4.09, well within chance for 5 degrees of freedom. Drawing 3 of 10 without repeats 100,000 times picked each value between 29,723 and 30,408 times, against 30,000 expected (chi-squared 13.62 for 9 degrees of freedom, also within chance). Every run gives slightly different counts, as a fair generator should. The remainders 4 (for 6) and 46 (for 250) and the 201 decimal values were worked out the same way.

<!-- fig:die -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 240" role="img" aria-label="Each face came up between 99,771 and 100,566 times out of 600,000; chi-squared 4.09 with 5 degrees of freedom." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>600,000 die rolls through below(6)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">600,000 die rolls through below(6)</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">9.9e+4</text><line x1="58" x2="546" y1="153.5" y2="153.5" style="stroke:var(--line)"/><text x="52" y="157.5" text-anchor="end" style="fill:var(--muted)">9.95e+4</text><line x1="58" x2="546" y1="113" y2="113" style="stroke:var(--line)"/><text x="52" y="117" text-anchor="end" style="fill:var(--muted)">1e+5</text><line x1="58" x2="546" y1="72.5" y2="72.5" style="stroke:var(--line)"/><text x="52" y="76.5" text-anchor="end" style="fill:var(--muted)">1.01e+5</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">1.01e+5</text><line x1="98.7" x2="98.7" y1="194" y2="198" style="stroke:var(--muted)"/><text x="98.7" y="211" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="194" y2="198" style="stroke:var(--muted)"/><text x="180" y="211" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="261.3" x2="261.3" y1="194" y2="198" style="stroke:var(--muted)"/><text x="261.3" y="211" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="342.7" x2="342.7" y1="194" y2="198" style="stroke:var(--muted)"/><text x="342.7" y="211" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="424" x2="424" y1="194" y2="198" style="stroke:var(--muted)"/><text x="424" y="211" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="505.3" x2="505.3" y1="194" y2="198" style="stroke:var(--muted)"/><text x="505.3" y="211" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--muted)"/><text x="302" y="232" text-anchor="middle" style="fill:var(--ink)">Face</text><text transform="translate(14 113) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Times rolled</text><line x1="58" x2="546" y1="113" y2="113" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="108" text-anchor="end" style="fill:var(--muted)">100,000 expected</text><circle cx="98.7" cy="115.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="124.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="261.3" cy="121.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="342.7" cy="131.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="117.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="67.2" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="232" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One run of the copied below() with Node's crypto.getRandomValues. The vertical scale covers only 99,000 to 101,000, so the gaps look bigger than they are: the largest is 0.57 % of 100,000.</figcaption></figure>
<!-- /fig:die -->

<!-- fig:norepeat -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 240" role="img" aria-label="Each of the 10 values was picked between 29,723 and 30,408 times; chi-squared 13.62 with 9 degrees of freedom." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Drawing 3 of 10 without repeats, 100,000 times</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Drawing 3 of 10 without repeats, 100,000 times</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">2.9e+4</text><line x1="58" x2="546" y1="153.5" y2="153.5" style="stroke:var(--line)"/><text x="52" y="157.5" text-anchor="end" style="fill:var(--muted)">2.95e+4</text><line x1="58" x2="546" y1="113" y2="113" style="stroke:var(--line)"/><text x="52" y="117" text-anchor="end" style="fill:var(--muted)">3e+4</text><line x1="58" x2="546" y1="72.5" y2="72.5" style="stroke:var(--line)"/><text x="52" y="76.5" text-anchor="end" style="fill:var(--muted)">3.05e+4</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">3.1e+4</text><line x1="82.4" x2="82.4" y1="194" y2="198" style="stroke:var(--muted)"/><text x="82.4" y="211" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="131.2" x2="131.2" y1="194" y2="198" style="stroke:var(--muted)"/><text x="131.2" y="211" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="180" x2="180" y1="194" y2="198" style="stroke:var(--muted)"/><text x="180" y="211" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="228.8" x2="228.8" y1="194" y2="198" style="stroke:var(--muted)"/><text x="228.8" y="211" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="277.6" x2="277.6" y1="194" y2="198" style="stroke:var(--muted)"/><text x="277.6" y="211" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="326.4" x2="326.4" y1="194" y2="198" style="stroke:var(--muted)"/><text x="326.4" y="211" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="375.2" x2="375.2" y1="194" y2="198" style="stroke:var(--muted)"/><text x="375.2" y="211" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="424" x2="424" y1="194" y2="198" style="stroke:var(--muted)"/><text x="424" y="211" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="472.8" x2="472.8" y1="194" y2="198" style="stroke:var(--muted)"/><text x="472.8" y="211" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="521.6" x2="521.6" y1="194" y2="198" style="stroke:var(--muted)"/><text x="521.6" y="211" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--muted)"/><text x="302" y="232" text-anchor="middle" style="fill:var(--ink)">Value</text><text transform="translate(14 113) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Times picked</text><line x1="58" x2="546" y1="113" y2="113" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="108" text-anchor="end" style="fill:var(--muted)">30,000 expected</text><circle cx="82.4" cy="95.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="131.2" cy="106.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="130.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="228.8" cy="125.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="277.6" cy="103.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="326.4" cy="110.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="375.2" cy="123.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="119.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="472.8" cy="135.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="521.6" cy="80" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="232" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The copied no-repeats loop from pickNumbers() (a partial shuffle), asked for 3 of the values 1 to 10, 100,000 times. One run; yours would differ a little.</figcaption></figure>
<!-- /fig:norepeat -->

## Where it is used

- **Classrooms.** Choosing who answers next without favourites.
- **Raffles and giveaways.** A recorded, repeatable method (with the CSV kept) is easy to show to anyone who asks.
- **Research and auditing.** Picking a random sample of records, households or invoices to check.
- **Games.** Turn order, random events or a dice substitute.

## Common mistakes

- **Allowing repeats in a prize draw.** Without No repeats, the same ticket can win twice. Tick it whenever each item can appear only once.
- **Asking for more numbers than the range holds.** 11 different numbers from 1 to 10 is impossible; widen the range.
- **Redrawing until you like the result.** Decide the rules first, and keep the first draw.
- **Expecting randomness to look even.** Short runs cluster; three numbers in the same ten are normal.

## Questions people ask

**Can a random draw be checked later?** Not by rerunning it, because the secure generator never repeats. Keep the copied or downloaded result, and draw in front of witnesses if it matters.

**Is a shuffled list the same as picking without repeats?** Yes. Taking the first N names of a fair shuffle is the same as drawing N names one at a time from a hat.

**Is this suitable for legal lotteries?** Licensed lotteries have their own certified equipment and rules. Use this for classrooms, games and informal draws.
