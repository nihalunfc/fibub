---
title: "Timing a whole meal: working back from serving time, and why the timers stay accurate"
seoTitle: "Timing a whole meal: working back from serving time"
summary: "How to start several dishes so they finish together, why a timer in a browser tab can drift and how storing the end time fixes it, and what pause really does."
tools: [kitchen-timers, roast-time, recipe-scaler, classroom-timer]
updated: 2026-12-07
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

The chart replays Sam's evening minute by minute with `remaining()`; the start, pause and resume steps are copied line for line from the page's `Tool.astro`, as the script says.

<!-- fig:pause -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The curry timer starts at 25 minutes at 7:05; the rice preset starts at 18 minutes at 7:12 and ends at 7:30. The curry is paused from 7:15 to 7:18 at 15 minutes left, so it ends at 7:33." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Sam's two timers, with the doorbell pause</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Sam's two timers, with the doorbell pause</text><rect x="220.7" y="50" width="48.8" height="202" style="fill:var(--accent-soft)"/><text x="245.1" y="64" text-anchor="middle" style="fill:var(--muted)">paused</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="174.3" y2="174.3" style="stroke:var(--line)"/><text x="52" y="178.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="96.6" y2="96.6" style="stroke:var(--line)"/><text x="52" y="100.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">-5:05</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">-5:10</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">-5:15</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">-5:20</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">-5:25</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">-5:30</text><line x1="513.5" x2="513.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="513.5" y="269" text-anchor="middle" style="fill:var(--muted)">-5:33</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Clock time (pm)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minutes left on the timer</text><path d="M58 57.8L62.1 59.7L66.1 61.7L70.2 63.6L74.3 65.5L78.3 67.5L82.4 69.4L86.5 71.4L90.5 73.3L94.6 75.3L98.7 77.2L102.7 79.1L106.8 81.1L110.9 83L114.9 85L119 86.9L123.1 88.8L127.1 90.8L131.2 92.7L135.3 94.7L139.3 96.6L143.4 98.6L147.5 100.5L151.5 102.4L155.6 104.4L159.7 106.3L163.7 108.3L167.8 110.2L171.9 112.2L175.9 114.1L180 116L184.1 118L188.1 119.9L192.2 121.9L196.3 123.8L200.3 125.8L204.4 127.7L208.5 129.6L212.5 131.6L216.6 133.5L220.7 135.5L224.7 135.5L228.8 135.5L232.9 135.5L236.9 135.5L241 135.5L245.1 135.5L249.1 135.5L253.2 135.5L257.3 135.5L261.3 135.5L265.4 135.5L269.5 135.5L273.5 137.4L277.6 139.3L281.7 141.3L285.7 143.2L289.8 145.2L293.9 147.1L297.9 149.1L302 151L306.1 152.9L310.1 154.9L314.2 156.8L318.3 158.8L322.3 160.7L326.4 162.7L330.5 164.6L334.5 166.5L338.6 168.5L342.7 170.4L346.7 172.4L350.8 174.3L354.9 176.3L358.9 178.2L363 180.1L367.1 182.1L371.1 184L375.2 186L379.3 187.9L383.3 189.8L387.4 191.8L391.5 193.7L395.5 195.7L399.6 197.6L403.7 199.6L407.7 201.5L411.8 203.4L415.9 205.4L419.9 207.3L424 209.3L428.1 211.2L432.1 213.2L436.2 215.1L440.3 217L444.3 219L448.4 220.9L452.5 222.9L456.5 224.8L460.6 226.8L464.7 228.7L468.7 230.6L472.8 232.6L476.9 234.5L480.9 236.5L485 238.4L489.1 240.3L493.1 242.3L497.2 244.2L501.3 246.2L505.3 248.1L509.4 250.1L513.5 252L517.5 252L521.6 252L525.7 252L529.7 252L533.8 252L537.9 252L541.9 252L546 252" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M171.9 112.2L175.9 114.1L180 116L184.1 118L188.1 119.9L192.2 121.9L196.3 123.8L200.3 125.8L204.4 127.7L208.5 129.6L212.5 131.6L216.6 133.5L220.7 135.5L224.7 137.4L228.8 139.3L232.9 141.3L236.9 143.2L241 145.2L245.1 147.1L249.1 149.1L253.2 151L257.3 152.9L261.3 154.9L265.4 156.8L269.5 158.8L273.5 160.7L277.6 162.7L281.7 164.6L285.7 166.5L289.8 168.5L293.9 170.4L297.9 172.4L302 174.3L306.1 176.3L310.1 178.2L314.2 180.1L318.3 182.1L322.3 184L326.4 186L330.5 187.9L334.5 189.8L338.6 191.8L342.7 193.7L346.7 195.7L350.8 197.6L354.9 199.6L358.9 201.5L363 203.4L367.1 205.4L371.1 207.3L375.2 209.3L379.3 211.2L383.3 213.2L387.4 215.1L391.5 217L395.5 219L399.6 220.9L403.7 222.9L407.7 224.8L411.8 226.8L415.9 228.7L419.9 230.6L424 232.6L428.1 234.5L432.1 236.5L436.2 238.4L440.3 240.3L444.3 242.3L448.4 244.2L452.5 246.2L456.5 248.1L460.6 250.1L464.7 252L468.7 252L472.8 252L476.9 252L480.9 252L485 252L489.1 252L493.1 252L497.2 252L501.3 252L505.3 252L509.4 252L513.5 252L517.5 252L521.6 252L525.7 252L529.7 252L533.8 252L537.9 252L541.9 252L546 252" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Curry (25 min)</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">Rice preset (18 min)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Minutes left on each timer from 7:05 to 7:35 pm, from remaining() with the start, pause and resume steps copied from the page. While paused the curry line stays flat at 15:00, so it reaches zero 3 minutes after the rice.</figcaption></figure>
<!-- /fig:pause -->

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
