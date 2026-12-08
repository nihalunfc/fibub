---
name: Chess clock
num: 3577
shelf: everyday
code: T1477
section: random-games
title: "Chess clock: free online chess clock with increment and delay"
summary: "A two-player game clock with huge tap halves, common time controls, Fischer increment, delay and a move counter. Works on one phone laid flat between two players."
status: live
ads: false
order: 3577
icon: clock
works: offline
updated: 2026-12-07
related: [scoreboard, timer-alarm, dice-roller]
sources:
  - "Increment and delay definitions follow the FIDE Laws of Chess, Appendix (fide.com), checked 2026-12-07. Check the official source for tournament rules."
flow:
  - { icon: clock, label: "Pick time" }
  - { icon: pointer, label: "Tap to move" }
  - { icon: flag, label: "Flag falls" }
---

## What it does

This is a free online chess clock for two players. The screen is split into two huge halves. When you finish your move, tap your own half and your opponent's clock starts. It works for chess, draughts, Go, Scrabble, speed Rubik's cube duels and any game where each player has a time budget.

You can choose a popular time control like 3+2 or 10+5, or set your own minutes and extra seconds for each side. On a phone the top half can be turned upside down so two people sitting face to face can both read it. For keeping the result afterwards, see [[scoreboard]], and for a plain countdown use [[timer-alarm]] or roll for who plays White with the [[dice-roller]].

## How to use it

1. Pick a preset such as 5+0, or type minutes and extra seconds.
2. Choose how the extra time works. Fischer adds it after each move. Simple delay waits that many seconds before the clock starts to run down. Bronstein gives back the time you actually used, up to the extra time.
3. The player who moves second taps their half to start the first player's clock. After that, tap your own half after each move.
4. Pause if you need a break. When a clock reaches zero its half turns dark red and the clock stops.

## What each setting does

- **Presets**: minutes + seconds per move, for example 3+2 is 3 minutes and 2 seconds added per move.
- **Same for both sides**: untick to give one player more time (a handicap).
- **Extra time works as**: Fischer increment, simple delay, Bronstein delay or none.
- **Turn the top half upside down**: lets the player opposite you read their clock. It is on by default on phones.
- **Beep**: a short beep each second in the last 10 seconds and a long one when time runs out. A half turns red under 10 seconds, and tenths of seconds show under 20.
- **Keys**: Left Shift and Right Shift for each player, Space for the player whose clock is running, P for pause.

## Worked example

You play 3+2 with Fischer increment. White has 3:00. White thinks for 5 seconds and taps. White's clock now shows 2:57, which is 180 - 5 + 2 = 177 seconds. With a 5 second simple delay, a move that takes 8 seconds costs only 3 seconds. With a 5 second Bronstein delay, a move that takes 3 seconds costs nothing and one that takes 8 seconds costs 3 seconds.

## FAQs

**Is the timing accurate?** The clock reads your device's time on every tap and redraw, so a busy or sleeping page does not make it drift.

**Who starts?** In a real game White moves first. Here, Black taps first to start White's clock, like pressing the button on a physical clock.

**Does it work offline?** Yes, once the page has loaded.

**Can I use it for other games?** Yes. Set "None" for extra time and use any starting minutes you like.

**Will it keep my phone awake?** Not automatically. Keep the screen on in your phone settings during long games.
