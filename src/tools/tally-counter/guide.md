---
name: Tally counter
num: 3578
shelf: everyday
code: T1478
section: lists-habits
title: "Tally counter: free online click counter with many counters"
summary: "Count people, laps, stock or anything else with big tap buttons, as many named counters as you need, keys 1 to 9 and a total you can copy as CSV."
status: live
ads: false
order: 3578
icon: sliders
works: offline
updated: 2026-12-07
related: [scoreboard, dice-roller, habit-tracker]
sources:
  - "Built by fibub. CSV follows RFC 4180 quoting (rfc-editor.org), checked 2026-12-07."
flow:
  - { icon: sliders, label: "Name it" }
  - { icon: pointer, label: "Tap +" }
  - { icon: copy, label: "Copy CSV" }
---

## What it does

A tally counter is the little clicker people use at an event door, in a shop count or on a bird walk. This one runs on your phone or computer. Start with one counter, or add more and give each a name such as "Adults", "Children" or "Wrong answers". Each has a huge + button that is easy to hit without looking.

Every counter has its own step, so you can count in 1s, 5s or 0.5s. A total of all counters is always shown, and you can copy the names and numbers as CSV and paste them into a spreadsheet. If your counts belong to teams in a game, see [[scoreboard]]; for daily routines, [[habit-tracker]] is a better fit, and [[dice-roller]] covers random choices.

## How to use it

1. Rename the first counter and press + each time something happens.
2. Press Add a counter for more. On a computer press keys 1 to 9 to add to counters 1 to 9 without the mouse.
3. Use - to fix a mistake, Reset to clear one counter, or Reset all.
4. Press Copy as CSV to paste the results into a spreadsheet.

## What each setting does

- **Step**: how much one press adds or removes. It can be a decimal.
- **Keys 1 to 9**: add one step to that counter. Hold Shift to take one step away. Keys are ignored while you type in a box.
- **Vibration**: phones that allow it buzz briefly on each press. iPhones do not support this in the browser.
- **Keep my counters on this device**: off by default. When ticked, names, counts and steps stay in this browser only. "Clear saved counters" removes them.
- **Copy as CSV**: a table with a Name and Count column and a Total row. Names that start with =, +, - or @ get an apostrophe in front so spreadsheets do not treat them as formulas.

## Worked example

A shop owner counts visitors with two counters. "Adults" is pressed twice and "Children" once, so they show 2 and 1 and the total is 3. Children's step is then set to 5 and + is pressed, so Children shows 6 and the total is 8. Pressing - takes the step away again, leaving Children at 1.

## FAQs

**Will I lose my count if I reload?** Yes, unless you tick "Keep my counters on this device".

**Can I count up to a big number?** Yes. Large numbers wrap onto more lines but are not cut off.

**How many counters can I have?** Up to 30. Keys work for the first 9.

**Does it work offline?** Yes. Nothing is sent anywhere.

**Why does my phone not buzz?** Some browsers, including Safari on iPhone, do not allow web pages to vibrate the phone.
