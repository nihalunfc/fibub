---
name: Speed distance time
num: 3521
shelf: everyday
code: T1421
section: maths-calcs
title: "Speed Distance Time Calculator: find speed, distance or time"
summary: "Work out speed, distance or time from the other two, in km/h, mph, m/s or knots. Also finds the true average speed over several legs and turns speed into running pace."
status: live
ads: false
order: 3521
icon: calculator
works: offline
updated: 2026-12-07
related: [pace-calculator, unit-converter, flight-time-calculator]
sources:
  - "Speed = distance / time. 1 mile = 1.609344 km, 1 nautical mile = 1.852 km, 1 knot = 1 nautical mile per hour (international definitions). Average speed over legs = total distance / total time; with equal distances this is the harmonic mean. Checked 2026-12-07."
flow:
  - { icon: target, label: "Pick one" }
  - { icon: calculator, label: "Two values" }
  - { icon: clock, label: "Solve" }
  - { icon: copy, label: "Copy" }
---

## What it does

Speed, distance and time are linked by one rule: speed equals distance divided by time. If you know any two, you can find the third. This calculator does that in the units you use: km/h, mph, metres per second or knots for speed; km, miles, metres or nautical miles for distance; and hours, minutes and seconds for time.

It also solves the question people often get wrong: the average speed over several legs. And it turns a speed into running pace and race finish times. For races and training see [[pace-calculator]], to change one unit into another see [[unit-converter]], and for planes see [[flight-time-calculator]].

## How to use it

1. Choose what to find: speed, distance or time.
2. Fill in the other two boxes. The one you are finding turns into the answer.
3. Pick the units. All the others are shown at once.
4. For average speed, list each leg's distance and speed.

## What each setting does

- **Find the**: which of the three is worked out.
- **Units**: any mix is fine. The tool converts to metres and seconds inside.
- **Average speed legs**: total distance divided by total time, so slow legs count for more.
- **Pace**: minutes per km or per mile, the way runners say it.

## Worked example

You drive 150 km in 2 hours 30 minutes. Find the speed: 150 / 2.5 = 60 km/h, which is 37.3 mph. Now a trip with two legs of 100 km, one at 60 km/h and one at 40 km/h. Times: 100/60 + 100/40 = 1.667 + 2.5 = 4.167 hours for 200 km. The average is 200 / 4.167 = 48 km/h, not 50.

## FAQs

**Why is the average not halfway between the speeds?** You spend more time going slowly, so the slow speed weighs more. The average of speeds over equal distances is the harmonic mean.

**What is a knot?** One nautical mile per hour, or 1.852 km/h.

**Can I type minutes only?** Yes. Put 90 in minutes and the tool shows it as 1:30:00.

**What if I leave a box empty?** The tool asks for the two known values. An empty box counts as a missing value, not zero.
