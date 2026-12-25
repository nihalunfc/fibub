---
name: Cooking timeline
num: 4499
shelf: everyday
code: T2199
section: recipes
title: "Cooking timeline: when to start each dish so dinner is ready together"
seoTitle: "Cooking timeline: when to start each dish for dinner"
seoDescription: "Work back from serving time to a start-time schedule for every dish, with oven clashes flagged. Free, private, printable."
summary: "Add your dishes with their prep, cooking and resting times, set when you want to eat, and get a start-time schedule with oven clashes flagged."
icon: clock
works: offline
related: [kitchen-timers, oven-temperature, party-food-calculator, meal-planner]
sources:
  - "Plain arithmetic (fibub's own working): each dish is counted back from the serving time. The times are yours; check a recipe or thermometer for doneness."
flow:
  - { icon: pencil, label: "Dishes" }
  - { icon: clock, label: "Serve time" }
  - { icon: calendar, label: "Schedule" }
  - { icon: download, label: "Print" }
status: live
ads: false
order: 4499
updated: 2026-12-08
---

## What it does

Tell the planner what time you want to eat and give each dish its prep, cooking and resting minutes. It works backwards and lists, in order, when to start preparing, when each dish goes in the oven or on the hob, when to take it out to rest, and when to serve. If two oven dishes overlap at very different temperatures it flags the clash.

It does the sums only; the minutes are yours, taken from your recipes. Nothing is sent anywhere. Set the timers with [[kitchen-timers]], check temperatures with [[oven-temperature]] and plan the amounts with [[party-food-calculator]].

## How to use it

1. Set the serving time.
2. For each dish type its name and the prep, cook and rest minutes, tick "In the oven" for oven dishes and type the oven temperature.
3. Add more dishes with Add a dish.
4. Read the schedule, top to bottom. Use Copy plan or Print for the kitchen.
5. Tick Keep this plan only if you want it saved in this browser; Clear saved plan removes it.

## What each setting does

- **Prep**: work before cooking starts, such as peeling.
- **Cook**: time on the hob or in the oven.
- **Rest**: time after cooking before serving, such as a roast under foil.
- **Oven clash tolerance**: two dishes using the oven at the same time are only flagged when their temperatures differ by more than this many degrees. Default 15.

## Worked example

Serving at 18:30: roast chicken (prep 20, cook 90, rest 20, 200) must start at 18:30 - 130 min = 16:20 and goes in at 16:40. Roast potatoes (prep 25, cook 50, 220) go in at 17:40. The chicken is out at 18:10, so both dishes share the oven for 30 minutes at 200 and 220: the tool flags it. Green beans (prep 10, cook 8) start at 18:12 and go on at 18:22.

## FAQs

**What if everything takes less than an hour?** The first step is still the earliest start; the header shows the total time.

**Does it know about two ovens?** No. Raise the clash tolerance or remove the tick for dishes that use another appliance.

**Is the saved plan private?** Only if you tick the box, it stays in this browser and Clear removes it.
