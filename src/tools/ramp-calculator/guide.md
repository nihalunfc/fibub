---
name: Ramp calculator
num: 4233
shelf: everyday
code: T1933
section: building
title: "Ramp calculator: length, landings and slope from the rise"
summary: "Work out how long a wheelchair or access ramp must be from its rise at 1:12 or another slope, with landings, handrail notes and a fit check. Check local code."
status: live
ads: false
order: 4233
icon: ruler
works: offline
updated: 2026-12-08
related: [stair-calculator, drain-pipe-slope, deck-calculator, slope-calculator]
sources:
  - "US Access Board, guide to the ADA Standards, chapter 4 ramps and curb ramps (section 405), opened 2026-12-08: running slope 1:12 at most, cross slope 1:48 at most, 30 in of rise at most per run, landings, handrails when the rise is over 6 in, 36 in clear width, 1:10 and 1:8 allowed in existing buildings with limited space. The Access Board's full ADA Standards page was also opened but its text stops before section 405."
  - "UK Approved Document M landing page on gov.uk, opened 2026-12-08: it lists the documents but gives no ramp numbers. Canadian provincial rules and the Gulf states were not opened. These are rules that change by place: check the official source and local building code."
flow:
  - { icon: ruler, label: "Rise" }
  - { icon: calculator, label: "Length" }
  - { icon: check, label: "Landings" }
---

## What it does

Give the ramp the height it has to climb (the rise) and the calculator gives the length it needs. At the ADA's steepest slope of 1:12, every inch of rise needs 12 inches of ramp, so a 24 in rise needs 24 ft. Where the rise is more than 30 in, the ramp has to be split into runs with a level landing between them, and the tool counts the runs and landings and adds their length to the footprint along the floor.

It also checks your slope against 1:12, tells you whether handrails are expected, and, if you type the space you have, says whether the ramp fits and what the steepest slope that would fit is. The defaults are editable. They come from the US Access Board's ADA Standards, and building codes differ by place: check local building code before you build. To plan a flight of steps instead, use the [[stair-calculator]]; for the slope of a drain, the [[drain-pipe-slope]] tool; and for the deck the ramp meets, the [[deck-calculator]].

## How to use it

1. Choose Imperial or Metric. In inches you can type 30, 2' 6" or 2 ft 6 in.
2. Type the rise: the height from the lower ground to the top of the doorway or deck, measured to the finished floor.
3. Pick a slope. 1:12 is the most the ADA allows for a new ramp. A gentler 1:16 or 1:20 is easier for people who push themselves.
4. If your space is fixed, type its length to see whether the ramp fits.
5. Read the number of runs, the length of each, the landings and the total along the floor. Open **Show the working** to see the sums, or **Copy result**.

## What each setting does

- **Rise**: the total height to climb.
- **Slope 1:N**: N inches of ramp for each inch of rise. Larger N is gentler.
- **Space for the ramp**: the floor length you have; the tool checks the footprint against it.
- **Most rise in one run** (default 30 in): a longer climb is split with a landing.
- **Landing length** (default 60 in): the flat platform between runs. One is also wanted at the top and bottom.

## Worked example

A porch is 24 in above the path. At 1:12 the ramp is 24 × 12 = 288 in = 24 ft long, which is one run because 24 in is under 30 in. The surface is √(24² + 288²) = 289 in long, the angle is 4.76° and the grade 8.33%. Handrails are expected on both sides because the rise is over 6 in.

For a 40 in rise at 1:12 the ramp needs 480 in of slope, split into two runs of 20 in rise (240 in each) with a 60 in landing between: 540 in, or 45 ft, along the floor.

## FAQs

**Is 1:12 the same as 8%?** It is 8.33%, an angle of 4.76 degrees. The Access Board also suggests 7.5% where you can for outdoor ramps.

**Can I make it steeper to save space?** Not in new work under the ADA. Existing buildings with little room may use 1:10 (rise up to 6 in) or 1:8 (rise up to 3 in). The tool flags anything steeper than 1:12.

**What about other countries?** Canada, the UK, India and the Gulf states have their own rules. We did not open those pages, so use this as a first estimate and check local building code.

**Does it design the ramp?** No. It does not cover width, cross slope, edge protection or structure.

**Is anything sent anywhere?** No. It all runs in your browser.
