---
name: Swim pace
num: 3221
shelf: everyday
code: T1202
section: swim-cycle
title: "Swim pace calculator: pace per 100 m, CSS, SWOLF and intervals"
summary: "Find your swim pace per 100 m or 100 yd, your critical swim speed (CSS) from a 400 and 200 test, your SWOLF score and the send-off times for an interval set."
status: live
ads: false
order: 3221
icon: wave
works: offline
updated: 2026-12-05
related: [pace-calculator, heart-rate-zones, training-load, calorie-calculator]
sources:
  - "Wakayoshi K, Yoshida T, Ikuta Y, Mutoh Y, Miyashita M (1992). A simple method for determining critical speed as swimming fatigue threshold in competitive swimming. Int J Sports Med 13(5): 367–371 (critical speed = difference in distance divided by difference in time of two maximal swims, here 400 and 200)."
  - "Wakayoshi K, Ikuta K, Yoshida T, et al. (1992). Determination and validity of critical velocity as an index of swimming performance in the competitive swimmer. Eur J Appl Physiol 64: 153–157."
  - "1 yard = 0.9144 m (international yard and pound agreement, 1959). SWOLF = strokes + seconds for one length, as used by swim coaches and watches. Interval maths is fibub's own."
flow:
  - { icon: pencil, label: "Swim times" }
  - { icon: wave, label: "Pace, CSS" }
  - { icon: clock, label: "Intervals" }
  - { icon: copy, label: "Copy" }
---

## What it does

Swimmers talk in pace per 100 metres (or yards), not kilometres per hour. This page gives you four things in one place. First, the **pace per 100** from any swim, such as a 1500 m in 30 minutes. Second, your **critical swim speed (CSS)**: the pace you could in theory hold for a long time, worked out from a 400 m and a 200 m time trial. Third, your **SWOLF** score for one pool length. Fourth, the **send-off interval** for a set such as 10 × 100 with 15 seconds' rest.

CSS is the most useful number for training sets: coaches set repeats "at CSS pace" or a few seconds faster or slower. It is an estimate; a coach can fine-tune it. Use the [[pace-calculator]] for land running, and look at heart rate in [[heart-rate-zones]] and weekly effort in the [[training-load]] tracker.

## How to use it

1. Choose **metres** or **yards**.
2. In **Pace from a swim** type the distance and your time.
3. For CSS, swim a 400, rest 10 to 15 minutes, swim a 200, both at the best even effort. Type both times.
4. In **Interval set**, press **Use my CSS pace** or type any pace, then reps, distance and rest.
5. **Copy all results** to paste into a note.

## What each setting does

- **Pool units**: all four parts use the same unit and show the other unit too.
- **CSS**: (400 − 200) ÷ (time of the 400 − time of the 200). The 400 must take longer than the 200.
- **SWOLF**: strokes plus seconds for one length. Lower means more efficient, but compare only the same stroke and pool length.
- **Send-off**: swim time plus rest. If a rep takes 1:35 and you rest 15 seconds, leave every 1:50.

## Worked example

You swim the 400 m in 6:00 (360 s) and the 200 m in 2:50 (170 s). CSS = (400 − 200) ÷ (360 − 170) = 200 ÷ 190 = **1.053 m/s**, which is **1:35 per 100 m**. A set of 10 × 100 at 1:35 with 15 s rest means each rep takes 1:35, you leave every 1:50, and the set covers 1000 m in **18:05** (the last rest is not counted). A 1500 m swim in 30:00 is 2:00 per 100 m.

## FAQs

**Why is CSS not my 100 m race pace?** It is a long-swim pace: a threshold you could sustain for around 20 to 30 minutes, so it is slower than a sprint.

**Can I use a different test?** Yes, a 200 and a 100, or 400 and 100, give different numbers. This page uses the common 400 and 200.

**Is it the same in yards?** Yes; type yards in the pool units and the maths is the same, with the metre pace shown beside it.

**Does it store my swims?** No. Nothing leaves your device.
