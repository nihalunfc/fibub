---
name: Scoreboard
num: 3576
shelf: everyday
code: T1476
section: random-games
title: "Scoreboard: free online scoreboard and score keeper"
summary: "Keep score for 2 to 8 teams or players with big buttons, a game clock, periods and undo. Switch to full screen to show it across a room."
status: live
ads: false
order: 3576
icon: sliders
works: offline
updated: 2026-12-07
related: [chess-clock, tally-counter, timer-alarm, racket-scorer]
sources:
  - "Built by fibub. The clock uses your device's own time (Date.now), checked 2026-12-07. Nothing is looked up."
flow:
  - { icon: sliders, label: "Add teams" }
  - { icon: pointer, label: "Tap score" }
  - { icon: eye, label: "Full screen" }
---

## What it does

This is a simple online scoreboard for board games, quizzes, sport at the park, family game night or a classroom contest. Add 2 to 8 teams or players, give each a name and a colour, and tap the big buttons to add 1, 2 or 3 points, take 1 away, or add your own step such as 5 or 10.

It also has a game clock that counts up or counts down, a period or round counter, and an undo button for the tap you did by mistake. Full screen shows the names, scores and clock in very large type so people across the room can read them. Nothing you type is sent anywhere. If your game also needs a two-player timer, try [[chess-clock]], and for counting things that are not scores, [[tally-counter]] or [[timer-alarm]].

## How to use it

1. Pick how many teams or players you have. Change the names and colours in each card.
2. Tap +1, +2, +3 or -1 on a card to change that score. Use "+ step" and "- step" for your own number.
3. Start the clock when play begins. Use the period buttons to move to the next round or half.
4. Press Undo to take back the last change. Press Full screen to show the board on a TV, tablet or projector.

## What each setting does

- **Teams or players**: how many cards to show, from 2 to 8. Names and scores of the cards that stay are kept.
- **Custom step**: the number added by "+ step" and taken away by "- step".
- **Clock counts**: up from 0:00 like a stopwatch, or down from a start time such as 10:00 or 1:30:00. A down clock stops at 0:00 and turns red.
- **Keep this scoreboard on this device**: off by default. When ticked, names, colours, scores and the period are saved in this browser only. "Clear saved board" removes them.
- **Keys**: 1 to 8 add 1 to that team, Shift with 1 to 8 takes 1 away, U is undo, Space starts or stops the clock, P goes to the next period, F toggles full screen.

## Worked example

Two teams play a quiz. Team 1 gets a 3 and then a 2, so it shows 5. Team 2 gets a 1 and then loses it with -1, so it shows 0. You tap Undo once and Team 2 goes back to 1. The card of the team that is ahead gets an outline. The clock is set to count down from 10:00 and 30 seconds in it shows 9:30.

## FAQs

**Does the clock keep running if I switch tabs?** Yes. The clock works out the time from your device's clock each time it is drawn, so it stays correct even when the page is in the background.

**Can I use it without internet?** Yes. Once the page has loaded it works offline.

**Is my score saved if I close the page?** Not unless you tick "Keep this scoreboard on this device". Even then it stays in this browser only.

**Why does full screen not work on my phone?** Some phone browsers do not allow full screen for web pages. Turn the phone sideways and use the page as it is.

**Can I use negative scores or decimals?** Yes. A custom step can be a decimal, and scores can go below 0.
