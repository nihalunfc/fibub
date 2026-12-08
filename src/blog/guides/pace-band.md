---
title: "How race splits are calculated: even pace, negative splits and a wrist band"
summary: "How a race goal becomes a split for every kilometre or mile, what a negative split does to the clock, and how to print a pace band that matches your watch."
tools: [pace-band, pace-calculator, race-time-predictor, running-plan-maker, heart-rate-zones]
updated: 2026-12-06
sources:
  - "Pace and splits use the same working as the fibub pace calculator: pace = time / distance; 1 mile = 1.609344 km (international mile). A negative split runs the first half slower and the second half faster by the same seconds per unit, so the finish time is unchanged. Fibub's own arithmetic."
---

A pace band is a strip of paper on your wrist that tells you what the clock should say at each marker. The numbers on it are simple to work out, but it helps to know where they come from, especially if you plan to start slower and finish faster. This guide is for runners of any distance, from a 5 km parkrun to a marathon. It explains even splits, negative splits and rounding, and what to do when the course does not have a marker where your band does. To turn a goal into a pace per kilometre, use the [[pace-calculator]]; to choose a realistic goal, the [[race-time-predictor]]; to train for it, the [[running-plan-maker]]; and to keep the effort under control, the [[heart-rate-zones]].

## What it is

**Pace** is time divided by distance, such as 5:30 per kilometre. For a goal time T over a distance D, the **even pace** is p = T / D, and the clock at marker k is k x p.

A **negative split** means the second half is faster than the first. The tool picks a shift of s seconds per unit. The first half runs at p + s and the second at p - s. Because the same distance is run at each, the extras cancel, so the finish time stays at T. The clock at marker k is (p + s) x k up to halfway, and after that (p + s) x D/2 + (p - s) x (k - D/2).

Distances do not have to be a whole number of markers. A half marathon is 21.0975 km, so the band has 21 full kilometres and a last row for the leftover 0.0975 km. A mile is 1.609344 km, and you can have markers in a different unit from the race distance.

## How to use it

1. Tap a race or type any distance, then choose km or miles.
2. Type your goal time as h:mm:ss or mm:ss.
3. Choose even pace or negative split, and for a negative split the seconds per unit.
4. Choose markers every kilometre or every mile.
5. Download the PDF, print at 100 percent (no "fit to page"), cut it out and tape or sleeve it on your wrist. The PNG suits a phone lock screen.

## A worked example

A runner plans 8 km in 44:00. That is 2,640 seconds, so the even pace is 330 s, or **5:30 per km**, and the clock reads 5:30, 11:00, 16:30 and so on, ending at 44:00.

With a negative split of 6 seconds:

- Km 1 to 4 take **5:36** each, so the clock reads 5:36, 11:12, 16:48 and **22:24** at halfway.
- Km 5 to 8 take **5:24** each, so the clock reads 27:48, 33:12, 38:36 and **44:00**.

Halfway the runner is 24 seconds behind the even-paced band, and at the finish they are level.

A half marathon in 1:50:00 has an even pace of about **5:13 per km** (6,600 s / 21.0975 km = 312.8 s). The band has 22 rows; the last is 0.0975 km, taking 31 s, and the total is 1:50:00.

## Checked with the tools

We ran this through the tool's own `splits()` and `fmt()` (`src/lib/everyday/pace-band.ts`, with `cumTime()` from the pace calculator maths): 8 km in 44:00 with shifts of 0, 6 and 12 seconds. The chart shows the clock minus the even-pace clock at each marker.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A negative split starts behind the even-pace clock, is furthest behind at halfway, then catches up and finishes level at the goal time." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Clock time compared with an even-paced band</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Clock time compared with an even-paced band</text><line x1="58" x2="546" y1="260.1" y2="260.1" style="stroke:var(--line)"/><text x="52" y="264.1" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="177.5" y2="177.5" style="stroke:var(--line)"/><text x="52" y="181.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="94.9" y2="94.9" style="stroke:var(--line)"/><text x="52" y="98.9" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Kilometre marker</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Seconds ahead (-) or behind (+) even pace</text><path d="M58 260.1L119 260.1L180 260.1L241 260.1L302 260.1L363 260.1L424 260.1L485 260.1L546 260.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L119 235.3L180 210.6L241 185.8L302 161L363 185.8L424 210.6L485 235.3L546 260.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L119 210.6L180 161L241 111.4L302 61.9L363 111.4L424 161L485 210.6L546 260.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Even pace</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">Negative split, 6 s</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="327.6" y="40" style="fill:var(--muted)">Negative split, 12 s</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. splits() from the pace band tool for 8 km in 44:00: the running total at each kilometre marker for a negative split, minus the total for an even pace. Every line ends at 0 because the finish time does not change.</figcaption></figure>
<!-- /fig:gap -->

All lines start and finish at 0. A 6 second shift puts the runner 24 seconds behind at halfway and a 12 second shift puts them 48 seconds behind, which is the shift times the kilometres in the first half. The finish time never changes, which matches the tool's design: a negative split changes how the time is spent, not how much there is.

## Where it is used

- **Road races and parkruns.** A band takes the maths out of the first kilometre, when it is easiest to run too fast.
- **Marathons.** Split marks every 5 km or mile help you catch problems early.
- **Coaching and club training.** A coach can print a different band for each runner.
- **Treadmill and track sessions.** Use a custom distance, such as 400 m laps, to hold a target.

## Common mistakes

- **Printing at the wrong scale.** Use 100 percent. "Fit to page" changes the size and makes the text small.
- **Forgetting that your watch distance can drift.** GPS may read a little long, so your watch can show the kilometre early. Trust the course markers if they differ.
- **Starting too fast.** An even or negative split is meant to be a plan. A fast first kilometre often costs more time later.
- **Using a shift that is too big.** If the shift is larger than the pace, the tool gives a message, as no one can run at a negative pace.
- **Ignoring hills and wind.** The band is for a flat course. Adjust for yours.

## Questions people ask

**Are negative splits always better?** Not always. Many coaches suggest a steady or slightly conservative start, but it is a choice.

**Can I set markers in miles for a kilometre race?** Yes, markers can use a different unit from the race distance.

**What if my goal time has no hours?** Type mm:ss, such as 22:30.
