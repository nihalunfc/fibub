---
title: "Timing a whole meal: working back from serving time, and why the timers stay accurate"
seoTitle: "Timing a whole meal: working back from serving time"
summary: "How to start several dishes so they finish together, why a timer in a browser tab can drift and how storing the end time fixes it, and what pause really does."
tools: [kitchen-timers, roast-time, recipe-scaler, classroom-timer]
updated: 2026-12-05
sources:
  - "Preset times are typical home-cooking times (soft egg 6 min, hard egg 10 min, pasta 10 min, white rice 18 min, tea 4 min); they vary with the pan, the altitude and the product, so check the packet or your recipe."
  - "Each timer stores the clock time it ends at (Date.now) and works the time left from that, so it stays correct when a browser slows or pauses a hidden tab."
---

Cooking a full meal is a scheduling problem: dishes take different times, and you want them all on the table together. This article explains the simple rule for working back from serving time, how to run that plan with several timers at once, and why a timer on a web page can be trusted even when the screen turns off. The kitchen timers page runs as many named countdowns as you need. For the long item of a roast dinner, work out the oven time with [[roast-time]] first; if you are cooking for more people than the recipe says, adjust the amounts with [[recipe-scaler]].

## What it is

**Working back from serving time.** Every dish has a cooking time and sometimes a resting time. Its start time is:

**Start = serving time − (cooking time + resting time)**

Sort the dishes from the longest to the shortest. The longest starts first, and each other dish starts when the longest one's timer shows that dish's own time left. You do not need a clock or any subtraction while you cook: you only watch one number.

**Why some timers drift.** A simple timer counts down by subtracting one second each time the page "ticks". Browsers slow down pages in hidden tabs and on locked phones to save battery, so ticks arrive late or not at all. A timer that counts ticks then falls behind real time, sometimes by minutes.

**How these timers avoid it.** Each timer stores the **clock time at which it ends**, not a count of seconds. Every quarter of a second, and again as soon as you come back to the tab, the page works out:

**Time left = end time − time now**

If the browser paused the page for two minutes, the next check simply shows two minutes less. The display is always right when you look; in a hidden tab the alarm can only sound once the browser lets the page run again, so keep the page open and the phone unlocked where you can.

**Pause, resume and +1 min.** Pausing saves the time left and stops the clock. Resuming sets a new end time: now plus the time that was left. So the end moves later by exactly the length of the pause. **+1 min** pushes the end time 60 seconds later (or adds a minute to a paused or finished timer). The display rounds up, so a timer with 0.2 seconds left still shows 00:01; it shows 00:00 only when the time is really up.

## How to use it

1. Press a preset (soft or hard-boiled egg, pasta, white rice, tea, toast or bake check) to start it at once, or type a name with hours, minutes and seconds and press **Start timer**.
2. Start more timers the same way; each one gets its own card with a name, big digits and a bar.
3. Use the buttons on each card: Pause or Resume, +1 min, Restart and Remove. When one rings, press **Dismiss**.
4. Leave **Sound** and **Vibrate** on, and press **Test the alarm** to check the volume.
5. Press **Full screen** to read the timers from across the kitchen; the browser tab title also shows the soonest timer.

## A worked example

Sam is serving dinner at **7:30 pm**: a curry that needs **25 minutes** of simmering, white rice that needs **18 minutes**, and tea after the meal.

- Curry: 7:30 − 25 min = start at **7:05**.
- Rice: 7:30 − 18 min = start at **7:12**.

Sam starts a timer named Curry at 25:00 at 7:05. When it shows **18:00**, seven minutes later, Sam presses the **Rice (white) · 18 min** preset. Both now end at 7:30 without any clock-watching.

At 7:15 the doorbell rings. The curry timer shows **15:00**; Sam pauses it, and resumes at 7:18. It still shows 15:00, and its end time has moved **3 minutes** later, to 7:33. Since the rice was not paused, Sam knows the curry will be 3 minutes behind and can keep the rice covered off the heat.

## Checked with the tools

The example was run through the timer's own functions (`src/lib/everyday/kitchentimer.ts`) in Node, using fixed clock times instead of the real clock: `remaining()` showed 18:00 on the curry after 7 minutes and 15:00 when paused after 10; resuming 3 minutes later moved the end by 180 seconds. `fmt()` showed 0.2 seconds as 00:01, 3,725 seconds as 1:02:05 and a finished timer as 00:00. While checking we found that a timer started without a name was called one number too high (the first unnamed timer was "Timer 2"); it now takes its own number, and the page test checks it.

## Where it is used

- **Holiday meals**: a roast, three sides and a sauce, each on its own card.
- **Baking**: a timer for proving, one for the bake, and one to check the colour.
- **Brewing tea or coffee**: short timers that are easy to forget, side by side with the main cooking.
- **Classrooms and workshops**: for a single big countdown visible to a room, [[classroom-timer]] fits better.

## Common mistakes

- **Leaving out resting time.** Meat, rice and bread often need minutes off the heat. Add them to the cooking time when working back.
- **Closing the tab.** A web page cannot ring after it is closed. Keep it open, even in the background.
- **Phone on silent.** Use Test the alarm and turn the volume up; iPhones do not vibrate from a web page.
- **Trusting presets over the packet.** Presets are typical times only; pans, altitude and brands differ.

## Questions people ask

**Will the timers survive a page reload?** No. Nothing is saved, so reloading clears them. Leave the page as it is while you cook.

**Why does the tab title change?** It shows the soonest running timer, so you can see it from another tab.

**Can I run a timer for hours?** Yes, up to 99 hours, for slow cooking or dough that proves overnight.
