---
name: Hiking time
num: 3520
shelf: everyday
code: T1420
section: reminders-travel
title: "Hiking Time Calculator: Naismith's rule with fitness and descent corrections"
summary: "Work out how long a hike takes from distance and climb, leg by leg, using Naismith's rule or Tobler's function. Tells you the latest start time to finish before sunset."
status: live
ads: false
order: 3520
icon: mountain
works: offline
updated: 2026-12-07
related: [sun-position-calculator, road-trip, pace-calculator, backpack-weight]
sources:
  - "Naismith's rule (William W. Naismith, 1892): 5 km/h plus 1 hour per 600 m of ascent. Langmuir's descent corrections (Eric Langmuir, Mountaincraft and Leadership): subtract 10 minutes per 300 m of descent on slopes of 5 to 12 degrees, add 10 minutes per 300 m on slopes over 12 degrees. Tobler's hiking function (Waldo Tobler, 1993): speed in km/h = 6 exp(-3.5 |slope + 0.05|). See Wikipedia's Naismith's rule and Tobler's hiking function, checked 2026-12-07. fibub's fitness factor is a simplified multiplier in the spirit of Tranter's corrections, which are a published table: check the official source for the full table."
flow:
  - { icon: mountain, label: "Add legs" }
  - { icon: sliders, label: "Method" }
  - { icon: clock, label: "Time" }
  - { icon: moon, label: "Sunset" }
---

## What it does

Naismith's rule is the classic way to plan a walk in hills: allow one hour for every 5 km on the map, plus one more hour for every 600 m you climb. It works well for a fit walker on a path. This tool applies it leg by leg, so you can see which part of the day takes the time, then adds your rests.

You can scale the answer for your fitness, apply Langmuir's descent corrections (gentle slopes save a little time, steep ones cost time), or switch to Tobler's hiking function, which sets your speed from the steepness of each stretch. Type the sunset time and the tool gives the latest start that still finishes with a safety margin. Check sunset with [[sun-position-calculator]], plan the drive with [[road-trip]], and check your running or walking pace with [[pace-calculator]].

## How to use it

1. Add one row per leg: distance, climb and descent. Use units of km and metres, or miles and feet.
2. Pick the method and your fitness.
3. Type the sunset time, a safety margin, and the total time you expect to rest.
4. Read the walking time, the latest start, and (if you type a start) your finish time.

## What each setting does

- **Naismith's rule**: 5 km/h plus 1 hour per 600 m climbed. Simple and widely used.
- **Tobler's hiking function**: faster on a gentle downhill, slower up steep slopes. A leg with both climb and descent is split into an uphill part and a downhill part.
- **Fitness**: multiplies the time. Very fit 0.85, fit 1, average 1.25, not very fit or heavy pack 1.5.
- **Langmuir corrections**: per leg, using the average slope of its descent. Only used with Naismith.
- **Safety margin**: how long before sunset you want to be back.

## Worked example

Leg 1 is 10 km with 600 m of climb: 10 / 5 = 2 hours, plus 600 / 600 = 1 hour, so 3 hours. Leg 2 is 5 km flat: 1 hour. Total walking time is 4 hours. With 30 minutes of rests, you need 4 h 30 min. For a sunset at 18:30 and a 60 minute margin, the latest start is 13:00.

## FAQs

**How accurate is Naismith's rule?** It is a rough guide for a fit walker in good conditions. Add time for rough ground, snow, heavy packs or a slow group.

**Why does the tool add the rests separately?** The rule counts only time on the move. Stops for food, photos and views come on top.

**Which method should I use?** Naismith is the usual choice for maps and mountain leaders. Tobler suits long, rolling routes where slopes vary.

**Does it work in miles and feet?** Yes. Switch the units and type distance in miles and height in feet.
