---
title: "Why an incline changes treadmill effort, and how to turn speed into pace"
seoTitle: "Treadmill incline and effort: how speed becomes pace"
summary: "How treadmill speed becomes pace per mile or km, how the ACSM running equation turns an incline into a flat pace, and where calorie estimates come from."
tools: [treadmill-pace, pace-calculator, calories-burned, heart-rate-zones]
updated: 2026-12-08
sources:
  - "ACSM running equation, VO2 (ml/kg/min) = 3.5 + 0.2 x speed (m/min) + 0.9 x speed x grade (decimal), about 5 kcal per litre of oxygen; engramkinetics.com, ACSM-EP Metabolic Calculations (checked 2026-12-08). Most accurate above about 134 m/min (5 mph). Not re-opened at the ACSM Guidelines; check the official source."
  - "1 mile = 1,609.344 m. The flat-equivalent speed is fibub's own algebra from the equation. Calories are an average-person estimate."
---

A treadmill reports speed, but plans, races and watches use pace. This guide explains how the two connect and what an incline really does to your effort, so you can plan indoor runs that match outdoor targets. Compare with road times in the [[pace-calculator]], check intensity with [[heart-rate-zones]], and total up the session in [[calories-burned]].

## What it is

**Pace** is time per distance, and **speed** is distance per time, so one is the reciprocal of the other. A treadmill set to 6 mph covers 1,609.344 m in 10 minutes, so the pace is 10:00 per mile, or 6:13 per kilometre. A pace of 9:00 per mile is 6.67 mph.

An **incline** makes you lift your body weight as you go. The American College of Sports Medicine (ACSM) running equation estimates oxygen use from speed and grade: VO2 = 3.5 + 0.2 × speed + 0.9 × speed × grade, with speed in metres per minute and grade as a decimal (5% is 0.05). The 3.5 is resting use, the 0.2 term is the cost of moving forward, and the 0.9 term is the cost of climbing.

Setting a slope's oxygen cost equal to a flat run's gives the **flat equivalent**: flat speed = speed × (1 + 4.5 × grade). Every 1% of incline therefore adds about 4.5% to the effective speed. The equation fits running best above about 5 mph, and very steep slopes are less certain.

## How to use it

1. Choose mph or km/h and type the speed the treadmill shows.
2. Type the incline in percent, using 0 for flat.
3. Type your body weight if you want the calorie estimate.
4. Read the pace per mile and per km, then the flat-equivalent line.
5. To set a goal pace, use the second box: choose per mile or per km, type the pace as minutes:seconds and read the speed to dial in.

## A worked example

A 60 kg runner plans 45 minutes at 10 km/h and 3% incline. 10 km/h is 166.7 m/min, a pace of 6:00 per km. The equation gives 3.5 + 0.2 × 166.7 + 0.9 × 166.7 × 0.03 = 41.3 ml/kg/min. The flat equivalent speed is 166.7 × 1.135 = 189.2 m/min, which is 5:17 per km. Oxygen use of 41.3 ml/kg/min at 60 kg is 2.48 litres a minute, about 12.4 kcal a minute, so 45 minutes is roughly 558 kcal in total, including what the body burns at rest anyway.

## Checked with the tools

The pace conversions and flat equivalents come from `src/lib/everyday/treadmill-pace.ts`, which the page imports. The functions returned 6:00 per km, 5:17 per km flat-equivalent, 41.3 ml/kg/min and 558 kcal for the example. The chart plots flat-equivalent pace against incline for two treadmill speeds. At 6 mph a 5% slope matches flat running at 8:10 per mile, 1:50 faster than the 10:00 on the display. At 7.5 mph (8:00 per mile) the same 5% slope matches 6:32, and 10% matches 5:31. Lower on the chart is faster.

<!-- fig:incline -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 6 mph a 5% incline costs the same as flat running at 8.16 minutes per mile; at 7.5 mph, 6.53." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Flat-equivalent pace as the incline rises</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Flat-equivalent pace as the incline rises</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0%</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">2%</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">4%</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">6%</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">8%</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">10%</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Treadmill incline (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pace (min per mile)</text><path d="M58 50L106.8 67.4L155.6 83.5L204.4 98.1L253.2 111.8L302 124.3L350.8 136.1L399.6 147L448.4 157.1L497.2 166.4L546 175.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 130.8L106.8 144.5L155.6 157.5L204.4 169.2L253.2 180.1L302 190.2L350.8 199.5L399.6 208.4L448.4 216.4L497.2 224.1L546 231" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">6 mph</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">7.5 mph</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From flatEquivalent() in the treadmill pace tool, which follows the ACSM running equation: flat speed = speed x (1 + 4.5 x grade). Lower is faster. The 5% point at 6 mph is 8:10 per mile (8.16 minutes).</figcaption></figure>
<!-- /fig:incline -->

## Where it is used

Runners use incline to train hills when the outdoors is flat, to ease impact while keeping effort up, or to match an outdoor route's effort. Walkers choose an incline for a harder session at a gentle speed. Coaches convert track and treadmill paces so one plan works in both places, and gym staff use oxygen-cost equations like this one behind the calorie readout on many machines.

## Common mistakes

- **Reading the flat equivalent as a speed record.** It describes oxygen cost, not how fast you are travelling.
- **Trusting the equation at walking speed.** Below about 5 mph it is less accurate; the page warns you.
- **Forgetting the display may be off.** Treadmills can read a little fast or slow, and belts wear. A quick timed check helps.
- **Taking the calories as exact.** They are an average estimate; handrail use, fitness and technique change them.
- **Mixing mph and km/h.** Check the unit on the console before typing.

## Questions people ask

**Is 1% incline the same as running outdoors?** Some sources say so. This page does not use that rule because the equation alone is what we checked.

**Why do calories drop when I hold the rails?** Holding on takes some of your weight, so the equation overstates your effort.

**Can I use it for walking?** The pace conversions are fine at any speed; the effort and calorie lines are rougher below 5 mph.
