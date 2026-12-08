---
title: "How ten-pin bowling is scored: strikes, spares and the bonus balls explained"
seoTitle: "How ten-pin bowling scoring works: strikes and spares"
summary: "Why a strike is worth more than ten, how spares borrow the next ball, how the 10th frame differs, and why a perfect game is 300."
tools: [bowling-score, dice-roller, random-number-generator, percentage-calculator]
updated: 2026-12-06
sources:
  - "Standard ten-pin scoring as in the World Bowling playing rules (worldbowling.org): strike = 10 plus the next two balls, spare = 10 plus the next ball, 10th frame up to three balls, maximum 300. Check the official source for league rules."
---

Bowling scoring looks odd at first: a strike is "10", yet the frame is often worth 20 or 30, and a frame's score may not appear until two throws later. The system is simple once you see that strikes and spares are loans against your next balls. This guide explains it for new bowlers, parents keeping a paper card, and league players who want to check the scorer. To pick who bowls first, the [[dice-roller]] or the [[random-number-generator]] are handy, and [[percentage-calculator]] helps compare a season's averages.

## What it is

A game has **10 frames**. In each of frames 1 to 9 you get up to two balls to knock down the ten pins.

- **Open frame:** fewer than ten pins down after two balls. The frame scores just the pins knocked down.
- **Spare (/):** all ten down with two balls. It scores **10 plus the next ball** only.
- **Strike (X):** all ten with the first ball, and the frame ends. It scores **10 plus the next two balls**.
- **Miss (-):** a ball that knocks nothing down.

Bonus balls are counted in the frame that earned them, and they also count as their own balls in later frames. That is why a strike's score waits for the next two throws.

The **10th frame** is special, because there is no later frame to supply bonus balls. A strike or spare in the 10th earns extra balls, up to three in all, and the pins are set up again after each clearing ball. The 10th frame's score is just the total of its balls.

The highest score is **300**: twelve strikes in a row (ten frames, plus two bonus balls in the 10th).

## How to use it

1. Choose the number of players, one to six, and type their names.
2. Tap the pins knocked down by each ball. Buttons that cannot be right, such as 8 after a first ball of 5, are switched off.
3. The page moves to the next player when a frame ends.
4. Fix a slip with **Undo last ball**, or edit the balls in the box under a card, for example `X 7/ 9- X`.
5. **Copy scores** puts every player's total on the clipboard. **New game** clears the cards.

## A worked example

Here is a made-up game: `9/ X 8/ 72 X X 9- 81 X 7/5`.

| Frame | Balls | How it scores | Total |
|---|---|---|---|
| 1 | 9 / | spare: 10 + next ball (X = 10) | 20 |
| 2 | X | strike: 10 + 8 + 2 | 40 |
| 3 | 8 / | spare: 10 + 7 | 57 |
| 4 | 7 2 | open: 9 | 66 |
| 5 | X | strike: 10 + 10 + 9 | 95 |
| 6 | X | strike: 10 + 9 + 0 | 114 |
| 7 | 9 - | open: 9 | 123 |
| 8 | 8 1 | open: 9 | 132 |
| 9 | X | strike: 10 + 7 + 3 | 152 |
| 10 | 7 / 5 | spare, then one bonus ball: 7 + 3 + 5 | 167 |

The final score is **167**.

## Checked with the tools

The worked game was run through the scorer's own code (`src/lib/everyday/bowling-score.ts`). `scoreGame()` gave the ten running totals in the table (20, 40, 57, 66, 95, 114, 123, 132, 152, 167), reported the game as complete and flagged no error. Twelve strikes gave 300.

The first chart feeds `scoreGame()` made-up games of k strikes followed only by misses, and k pairs of "5 then spare" followed by misses. The strikes line is steeper because each strike is counted again in the two frames before it: 3 strikes give 60, 6 give 150, 11 give 290, and the twelfth takes the game to 300. Spares grow by 15 for each pair. The second chart is the running total of the worked game; a frame's total appears only once the balls it needs have been thrown.

<!-- fig:strikes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Strikes score 60 for 3, 150 for 6 and 300 for 12 (a perfect game); the spares line grows more slowly." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Score after k strikes in a row, then gutter balls</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Score after k strikes in a row, then gutter balls</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Strikes at the start of the game</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Final score</text><path d="M58 272L98.7 264.6L139.3 249.8L180 227.6L220.7 205.4L261.3 183.2L302 161L342.7 138.8L383.3 116.6L424 94.4L464.7 72.2L505.3 57.4L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L98.7 264.6L139.3 253.5L180 242.4L220.7 231.3L261.3 220.2L302 209.1L342.7 198L383.3 186.9L424 175.8L464.7 164.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Strikes</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Spares (5 and /)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. scoreGame() on strings of k strikes followed by misses, and on k pairs of "5 then /" (spares with 5 pins) followed by misses. Each extra strike is worth more because it is counted again in the two frames before it.</figcaption></figure>
<!-- /fig:strikes -->

<!-- fig:running -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The running total of the worked example ends at 167." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Running total, frame by frame</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Running total, frame by frame</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="177.9" y2="177.9" style="stroke:var(--line)"/><text x="52" y="181.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="121.8" y2="121.8" style="stroke:var(--line)"/><text x="52" y="125.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="65.7" y2="65.7" style="stroke:var(--line)"/><text x="52" y="69.7" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="112.2" x2="112.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="112.2" y="251" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="166.4" x2="166.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="166.4" y="251" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="274.9" x2="274.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="274.9" y="251" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="329.1" x2="329.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="329.1" y="251" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="437.6" x2="437.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="437.6" y="251" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="491.8" x2="491.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="491.8" y="251" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Frame</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total so far</text><path d="M58 211.6L112.2 189.1L166.4 170L220.7 159.9L274.9 127.4L329.1 106.1L383.3 96L437.6 85.9L491.8 63.4L546 46.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="211.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="112.2" cy="189.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="166.4" cy="170" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="220.7" cy="159.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="274.9" cy="127.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="329.1" cy="106.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="383.3" cy="96" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="437.6" cy="85.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="491.8" cy="63.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="46.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The frame totals scoreGame() gives for the worked-example game. A frame total appears only once the bonus balls it needs have been rolled.</figcaption></figure>
<!-- /fig:running -->

## Where it is used

- **Leagues and tournaments.** The card is the official record, and the same rules score every game.
- **Learning to bowl.** Seeing why a strike scores more than ten explains why leaving a spare is not the same as an open frame.
- **Parties and family nights.** Many scoring screens are broken or switched off, so a phone scorer keeps the game going.
- **Teaching maths.** Frame scoring is a lesson in adding values that depend on later events.

## Common mistakes

- **Adding only the ten.** A strike or spare needs its bonus balls added. Wait for them before writing the total.
- **Giving a spare the next two balls.** A spare takes only the next one ball.
- **Scoring the 10th like the others.** Bonus balls in the 10th count once, as part of that frame.
- **Entering impossible frames.** After 5 pins, only 5 can remain, so 5 then 8 is wrong. The page flags the frame.

## Questions people ask

**Why does the card show no number after my strike?** The score is held until the next two balls have been thrown.

**Can the 10th frame have three strikes?** Yes. A strike on the first ball gives two more balls, and each clearing ball sets the pins again. Three strikes in the 10th frame are worth 30.

**What do easy benchmarks look like?** A game of nothing but gutter balls is 0. A game where every frame is a 5 then a spare, with a final 5, is 150. Twelve strikes is 300.
