---
name: Bowling score
num: 3733
shelf: everyday
code: T1533
section: sports-scores
title: "Bowling score calculator: keep ten-pin score frame by frame"
summary: "Score ten-pin bowling frame by frame for one to six players. Tap the pins knocked down; strikes, spares and the 10th frame are added up for you, and impossible entries are flagged."
status: live
ads: false
order: 3733
icon: target
works: offline
updated: 2026-12-08
related: [dice-roller, random-number-generator, percentage-calculator, unit-converter]
sources:
  - "Standard ten-pin scoring as in the World Bowling playing rules (worldbowling.org): strike = 10 plus the next two balls, spare = 10 plus the next ball, 10th frame up to three balls, maximum 300. Check the official source for league rules."
flow:
  - { icon: flag, label: "Players" }
  - { icon: pointer, label: "Tap pins" }
  - { icon: calculator, label: "Frames" }
  - { icon: check, label: "Total" }
---

## What it does

This is a bowling scorecard that does the adding for you. Tap how many pins each ball knocked down, and it fills in the frame marks (X for a strike, / for a spare, - for a miss) and the running score. It follows ten-pin rules, including the bonus balls in the 10th frame, and works for one to six players taking turns.

Buttons that cannot be right, such as 8 pins after a first ball of 5, are switched off. If you type the balls in by hand and something is impossible, the page tells you which frame is wrong. Nothing leaves your browser. For deciding who bowls first, try [[dice-roller]] or [[random-number-generator]].

## How to use it

1. Choose the number of players and type their names.
2. Tap the pins for each ball. The page moves to the next player when a frame ends.
3. Fix a slip with "Undo last ball", or edit the balls in the box under a card, for example `X 7/ 9- X`.
4. "Copy scores" puts every player's total on the clipboard; "New game" clears the cards.

## What each symbol means

- **X**: a strike, all 10 pins with the first ball. It scores 10 plus the next two balls.
- **/**: a spare, the rest of the pins with the second ball. It scores 10 plus the next ball.
- **-**: a miss, no pins.
- **1 to 9**: that many pins.
- **10th frame**: a strike or a spare earns bonus balls (up to three in all), and the pins are reset after each clearing ball.

A frame's score appears only when the balls it needs are known: a strike waits for two more balls.

## Worked example

The balls `X 7/ 9- X -8 8/ -6 X X X 8 1` give frame totals of 20, 39, 48, 66, 74, 84, 90, 120, 148 and 167. Frame 1 is a strike followed by 7 and 3: 10 + 10 = 20. Frame 2 is a spare followed by a 9: 10 + 9 = 19, so the total is 39. Twelve strikes in a row give the perfect game, 300.

## FAQs

**Why does my strike show no score yet?** It needs the next two balls.

**What is the highest score?** 300, from twelve strikes in a row.

**Can I enter 8 then 5 in one frame?** No. Only 10 pins stand in a frame, so the page flags it.

**Does it handle handicap or leagues?** No, it scores one game. Add handicap yourself from your league's rules.
