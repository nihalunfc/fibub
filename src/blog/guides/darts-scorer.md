---
title: "Why some darts scores cannot be finished, and how a checkout is chosen"
seoTitle: "Why some darts scores can't be checked out"
summary: "How double-out darts works, why 159, 162, 163, 165, 166, 168 and 169 have no finish, what a bust is, and what a three-dart average really measures."
tools: [darts-scorer, dice-roller, random-number-generator, percentage-calculator]
updated: 2026-12-06
sources:
  - "Standard darts rules as used in 501 and 301 games (for example the World Darts Federation playing rules, dartswdf.com): double-out finish, bust on going below zero or to 1, 180 as the maximum for three darts. Check the official source."
  - "Checkout routes are worked out by a search over every combination of up to three darts, not copied from a chart; where several routes need the same number of darts the page prefers treble 20 setups and common doubles, so your club's chart may show a different but equally valid route."
---

Darts looks like a game of aim, but the last part is arithmetic: you must hit exactly zero, and the final dart must land in a double. That one rule explains why some scores are awkward, why a good player can still "bust", and why the famous checkout charts exist. This guide is for pub and league players, parents learning the game, and anyone curious why 159 cannot be finished. Use the [[dice-roller]] or the [[random-number-generator]] to decide who throws first, and the [[percentage-calculator]] to compare averages over a season.

## What it is

In 501 each player starts on 501 and subtracts the total of every **visit** (three darts). A dart scores its number in the single, **double** (outer ring, counts twice) or **treble** (inner ring, three times). The outer bull is 25 and the bull's-eye is 50.

With **double out** on, you must reach exactly 0 and the last dart must be a double (the bull's-eye counts as a double). Three rules follow:

- **Bust:** going below 0, leaving 1 (no double makes 1), or reaching 0 without a double means the visit scores nothing and your score goes back to what it was.
- **Maximum visit:** three treble 20s make 180. Some totals under that are also impossible with three darts: 163, 166, 169, 172, 173, 175, 176, 178 and 179.
- **Checkout:** a set of up to three darts that ends on a double. The highest is 170, which is treble 20, treble 20, bull's-eye.

A **three-dart average** is points scored divided by darts thrown, times three. A bust counts as a visit of three darts that scored nothing.

## How to use it

1. Choose 501, 301 or 701, the number of players, and whether double out is on.
2. On your turn type the total of your three darts and press **Add visit**.
3. When a visit wins the leg, say whether it took 1, 2 or 3 darts so the average is fair.
4. When your score is 170 or less, read the suggested checkout. You can also type any score from 2 to 170 into the checkout finder.
5. **Next leg** starts again with the next player throwing first; **Undo last visit** takes back a mistake.

## A worked example

A made-up leg of 501: the player scores 140, then 100, then 180, leaving 501 - 140 - 100 - 180 = **81**. The checkout finder suggests **T19 D12**: 57 + 24 = 81, finishing on double 12 in two darts. Hit both and the leg is won in four visits and 11 darts (three each for the first three, two for the last).

The average is 501 / 11 x 3 = **136.6**. If the finishing visit had used three darts, it would have been 501 / 12 x 3 = **125.3**, which is why the page asks how many darts the winning visit took.

Two busts to remember: on 32, a visit of 33 is more than is left, so the score stays 32. On 40, a visit of 39 leaves 1, which can never be finished on a double, so the score stays 40.

## Checked with the tools

The example numbers came from the tool's own code (`src/lib/everyday/darts-scorer.ts`): `checkout(81)` gave T19 D12, `applyVisit()` gave 361, 261 and 81 after the three visits and flagged both busts, and `average3()` gave 136.6 for 11 darts and 125.25 for 12.

The first chart asks `checkout()` about every score from 2 to 170 with double out on, and counts the scores in blocks of ten by how many darts the best route needs. Of the 169 scores, **21** finish with one dart (the 20 doubles and the bull), **81** need two darts, **60** need three and **7** cannot be finished at all: 159, 162, 163, 165, 166, 168 and 169. The second chart plots `average3()` for a 501 leg won in 9 to 45 darts. A nine-dart leg is a 167 average; 15 darts is 100.

<!-- fig:finish -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Of the scores 2 to 170, 21 finish with one dart, 81 with two and 60 need three; 7 cannot be finished: 159, 162, 163, 165, 166, 168, 169." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many darts the finish needs, by score left</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many darts the finish needs, by score left</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="119" x2="119" y1="262" y2="266" style="stroke:var(--muted)"/><text x="119" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="180" x2="180" y1="262" y2="266" style="stroke:var(--muted)"/><text x="180" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="241" x2="241" y1="262" y2="266" style="stroke:var(--muted)"/><text x="241" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="363" x2="363" y1="262" y2="266" style="stroke:var(--muted)"/><text x="363" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="424" x2="424" y1="262" y2="266" style="stroke:var(--muted)"/><text x="424" y="279" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="485" x2="485" y1="262" y2="266" style="stroke:var(--muted)"/><text x="485" y="279" text-anchor="middle" style="fill:var(--muted)">140</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">160</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Score left (start of each block of ten)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Scores in the block</text><path d="M58 177.2L88.5 156L119 156L149.5 156L180 240.8L210.5 240.8L241 262L271.5 262L302 262L332.5 262L363 262L393.5 262L424 262L454.5 262L485 262L515.5 262L546 262" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 177.2L88.5 156L119 156L149.5 156L180 71.2L210.5 71.2L241 50L271.5 50L302 50L332.5 71.2L363 177.2L393.5 240.8L424 262L454.5 262L485 262L515.5 262L546 262" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L88.5 262L119 262L149.5 262L180 262L210.5 262L241 262L271.5 262L302 262L332.5 240.8L363 134.8L393.5 71.2L424 50L454.5 50L485 50L515.5 71.2L546 156" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L88.5 262L119 262L149.5 262L180 262L210.5 262L241 262L271.5 262L302 262L332.5 262L363 262L393.5 262L424 262L454.5 262L485 262L515.5 240.8L546 134.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">1 dart</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">2 darts</text><line x1="203.6" x2="215.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="219.6" y="40" style="fill:var(--muted)">3 darts</text><line x1="280" x2="292" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="296" y="40" style="fill:var(--muted)">no finish</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. checkout() for every score from 2 to 170 with double out on, counted in blocks of ten (the last block is 160 to 170). Each line counts the scores whose best route takes that many darts; "no finish" scores need a set-up score first.</figcaption></figure>
<!-- /fig:finish -->

<!-- fig:average -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 290" role="img" aria-label="A nine-dart leg is an average of 167; 15 darts gives 100.2, 30 darts 50.1 and 45 darts 33.4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Three-dart average for a 501 leg won in n darts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Three-dart average for a 501 leg won in n darts</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--line)"/><text x="52" y="248" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="185.1" y2="185.1" style="stroke:var(--line)"/><text x="52" y="189.1" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="126.2" y2="126.2" style="stroke:var(--line)"/><text x="52" y="130.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="67.3" y2="67.3" style="stroke:var(--line)"/><text x="52" y="71.3" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="244" y2="248" style="stroke:var(--muted)"/><text x="58" y="261" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="139.3" x2="139.3" y1="244" y2="248" style="stroke:var(--muted)"/><text x="139.3" y="261" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="220.7" x2="220.7" y1="244" y2="248" style="stroke:var(--muted)"/><text x="220.7" y="261" text-anchor="middle" style="fill:var(--muted)">21</text><line x1="302" x2="302" y1="244" y2="248" style="stroke:var(--muted)"/><text x="302" y="261" text-anchor="middle" style="fill:var(--muted)">27</text><line x1="383.3" x2="383.3" y1="244" y2="248" style="stroke:var(--muted)"/><text x="383.3" y="261" text-anchor="middle" style="fill:var(--muted)">33</text><line x1="464.7" x2="464.7" y1="244" y2="248" style="stroke:var(--muted)"/><text x="464.7" y="261" text-anchor="middle" style="fill:var(--muted)">39</text><line x1="546" x2="546" y1="244" y2="248" style="stroke:var(--muted)"/><text x="546" y="261" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--muted)"/><text x="302" y="282" text-anchor="middle" style="fill:var(--ink)">Darts thrown in the leg</text><text transform="translate(14 138) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Three-dart average</text><line x1="58" x2="546" y1="126.2" y2="126.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="121.2" text-anchor="end" style="fill:var(--muted)">100 average</text><path d="M58 47.3L71.6 67L85.1 83.1L98.7 96.4L112.2 107.8L125.8 117.5L139.3 126L152.9 133.4L166.4 139.9L180 145.7L193.6 150.8L207.1 155.4L220.7 159.7L234.2 163.6L247.8 167.1L261.3 170.3L274.9 173.2L288.4 175.9L302 178.4L315.6 180.8L329.1 183L342.7 185L356.2 186.9L369.8 188.6L383.3 190.4L396.9 191.9L410.4 193.5L424 194.8L437.6 196.2L451.1 197.4L464.7 198.7L478.2 199.7L491.8 200.8L505.3 201.8L518.9 202.8L532.4 203.7L546 204.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="282" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. average3() for 501 points scored in 9 to 45 darts: points divided by darts, times 3. It falls quickly at first and slowly after, so the first few darts saved matter most.</figcaption></figure>
<!-- /fig:average -->

## Where it is used

- **Pub and league nights.** A scorer saves the mental arithmetic and settles arguments about busts.
- **Practice.** Learning the common checkouts for scores like 40, 32 and 81 helps you pick the right set-up dart.
- **Coaching.** Averages over many legs show whether you are improving.
- **Teaching maths.** Subtraction, factors and "leave a double" thinking in a lively setting.

## Common mistakes

- **Leaving 1.** With double out you cannot finish on 1, so avoid it. From 41, scoring 40 is a bust.
- **Counting 25 as a double.** The outer bull is 25, a single. Only the bull's-eye, 50, is a double.
- **Aiming at a set-up the board makes hard.** Several routes take the same number of darts. Pick one that leaves a double you like.
- **Typing impossible scores.** If a visit of 179 is entered, the page refuses it, because three darts cannot make it.

## Questions people ask

**Why is 170 the highest finish?** It uses two treble 20s and the bull's-eye: 60 + 60 + 50. Nothing above it can end on a double in three darts.

**Does a different chart mean the page is wrong?** No. Many scores have several valid routes. The page picks the fewest darts, then a common double, so a chart may differ.

**Is a missed double a bust?** No. The scorer takes the visit total, so a missed double just means you type what you scored and play on. A bust is only going below zero, leaving 1, or reaching zero without a double.
