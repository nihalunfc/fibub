---
name: Pace band
num: 3746
shelf: everyday
code: T1546
section: running
title: "Pace band: make a printable running pace wristband for your race"
summary: "Turn a goal time and race distance into per-km or per-mile splits, even or negative, and download a printable pace band as PDF or PNG."
status: live
ads: false
order: 3746
icon: clock
works: offline
updated: 2026-12-08
related: [pace-calculator, race-time-predictor, running-plan-maker, heart-rate-zones]
sources:
  - "Pace and splits use the same working as the fibub pace calculator: pace = time / distance; 1 mile = 1.609344 km (international mile). A negative split runs the first half slower and the second half faster by the same seconds per unit, so the finish time is unchanged. Fibub's own arithmetic."
flow:
  - { icon: sliders, label: "Race" }
  - { icon: clock, label: "Goal" }
  - { icon: table, label: "Splits" }
  - { icon: download, label: "Print" }
---
## What it does

A pace band is the small card runners wear on the wrist with the time they should reach at every kilometre or mile. This tool makes one from your goal time and race distance. It shows an even-pace plan or a negative split, where you start a little slower and finish faster, and gives you a printable band as a PDF or PNG.

It uses the same pace maths as the [[pace-calculator]]. To pick a realistic goal, try the [[race-time-predictor]], and plan the weeks before the race with the [[running-plan-maker]]. Nothing you type leaves your browser.

## How to use it

1. Tap a race (5 km, 10 km, half marathon, marathon) or type any distance and choose km or miles.
2. Type your goal time as h:mm:ss or mm:ss.
3. Choose even pace or negative split, and for a negative split how many seconds faster the second half is per unit.
4. Choose markers every kilometre or every mile. They can differ from the race distance unit.
5. Download the PDF, print at 100% (no scaling), cut it out and tape or sleeve it on your wrist. The PNG is for a phone lock screen or your own layout.

## What each setting does

- **Even pace**: every split takes the same time.
- **Negative split**: the first half is run slower by your number of seconds per unit and the second half faster by the same, so the total is the same.
- **Markers**: one row per kilometre or mile, plus a last row for the part left over.
- **Split and Total**: how long each marker takes, and the clock time you should see on your watch there.

## Worked example

10 km in 50:00 is 5:00 per km, so km 10 shows a total of 50:00. As a negative split with 10 seconds: km 1 to 5 take 5:10 each (total 25:50 at 5 km) and km 6 to 10 take 4:50 each, finishing 50:00. A half marathon in 1:45:00 is about 4:59 per km.

## FAQs

**Is a negative split better?** Many coaches suggest starting a little conservatively; it is a choice, not a rule.

**The band looks small when printed.** Make sure the print scale is 100%, not "fit to page".

**Will it work on hills?** No. Flat, even splits are a starting point; adjust for your course.
