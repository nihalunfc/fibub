---
name: Kitchen timers
num: 3139
shelf: everyday
code: T1120
section: recipes
title: "Kitchen timers: run several timers at once"
summary: "Run several named kitchen timers at the same time, with presets for eggs, pasta and rice, big digits, a sound and vibration alarm, and a full-screen view you can read across the room."
status: live
ads: false
order: 3139
icon: clock
works: offline
updated: 2026-12-05
related: [classroom-timer, roast-time, recipe-scaler, cups-to-grams, thawing-time-calculator, coffee-ratio-calculator, microwave-time-converter]
sources:
  - "Preset times are typical home-cooking times (soft egg 6 min, hard egg 10 min, pasta 10 min, white rice 18 min, tea 4 min); they vary with the pan, the altitude and the product, so check the packet or your recipe."
  - "Each timer stores the clock time it ends at (Date.now) and works the time left from that, so it stays correct when a browser slows or pauses a hidden tab."
flow:
  - { icon: clock, label: "Pick" }
  - { icon: play, label: "Start" }
  - { icon: eye, label: "Watch" }
  - { icon: check, label: "Alarm" }
---

## What it does

Cooking rarely needs just one timer. These kitchen timers let you run as many as you want at once, each with its own name, so you can time the potatoes, the sauce and the bread together and always know which one is ringing. Digits are large enough to read from across the room, and each timer has a bar showing how much time has gone.

When time is up the page plays a short alarm and, on phones, vibrates. Each timer stores the moment it should end, not a count of seconds, so it stays right even if the tab is hidden or the phone screen turns off. Nothing is saved or sent anywhere. For a single big countdown for a class use [[classroom-timer]]; to plan a roast's total time, try [[roast-time]], and to change quantities, [[recipe-scaler]].

## How to use it

1. Press a preset (egg, pasta, rice, tea) or type a name and a time, then press Start timer.
2. Start more timers the same way. Each appears as its own card.
3. Pause, add a minute, restart or remove any timer from its card. When one ends, press Dismiss.
4. Use Test the alarm to check your volume, and Full screen to fill the screen with the timers.

## What each setting does

- **Sound**: plays four short beeps when a timer ends. Browsers may need one tap on the page first.
- **Vibrate**: buzzes on phones that allow it (not on iPhones).
- **+1 min**: adds a minute to a running, paused or finished timer.
- **Full screen**: bigger digits for a counter or tablet stand; press Esc to leave.

## Worked example

Boiled eggs for breakfast: start Hard-boiled egg (10:00). Two minutes later add Toast with 3 minutes and name it Toast. The page shows 08:00 and 03:00 side by side. Pause the egg to answer the door at 05:30 left, then Resume: the end time moves forward by exactly the pause. The title of the browser tab shows the soonest timer.

## FAQs

**Will it ring if I close the page?** No. A web page cannot ring after it is closed. Keep it open, even in the background.

**Does the screen stay on?** Where the browser allows it, the page asks the screen to stay awake while a timer runs.

**Are the presets exact?** They are typical times; always follow your recipe or packet.
