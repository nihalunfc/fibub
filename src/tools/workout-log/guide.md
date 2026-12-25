---
name: Workout log
num: 3760
shelf: everyday
code: T1563
section: body-health
title: "Workout log: gym sets, reps, volume and estimated 1RM"
summary: "Log your gym sets with weight, reps and sets. See total volume, your best set per exercise and an estimated one-rep max, then download a CSV. Saved only if you tick the box."
status: live
ads: false
order: 3760
icon: chart
works: offline
updated: 2026-12-08
related: [one-rep-max, calorie-calculator, heart-rate-zones, tally-counter]
sources:
  - "Estimated one-rep max uses the same seven published formulas as fibub's One-rep max tool (Epley, Brzycki, Lombardi, O'Connor, Wathan, Mayhew, Lander). They are estimates, most reliable for sets of 10 reps or fewer, and are not medical or coaching advice."
  - "Volume (also called volume load) is weight x reps x sets, the usual way strength training is totalled."
flow:
  - { icon: pencil, label: "Add a set" }
  - { icon: calculator, label: "Volume" }
  - { icon: chart, label: "Best set" }
  - { icon: download, label: "CSV" }
---

## What it does

This is a simple gym diary that works out the numbers for you. For each exercise you enter the weight, the reps in a set and how many sets you did. The page adds up your total volume (weight x reps x sets), shows the best set for each exercise and estimates your one-rep max (1RM) from that set, so you can see progress without lifting a true max.

It uses the same formulas as the [[one-rep-max]] tool, which also shows a table of the weight for each rep count. For fuel and effort around your sessions see [[calorie-calculator]] and [[heart-rate-zones]].

## How to use it

1. Type the exercise, weight, reps, sets and the date (today is filled in).
2. Press "Add to log". The summary and the table update at once.
3. Add one line for each group of sets that used the same weight and reps.
4. Download the CSV to keep a copy or open it in a spreadsheet. "Copy summary" copies the totals as text.

## What each setting does

- **Unit**: kg or lb. It changes the labels only; numbers are not converted, so pick it before you start.
- **1RM formula**: Epley is the most common. Brzycki gives lower numbers at higher reps. The best set is the one with the highest estimate.
- **Keep my log on this device**: off by default. When ticked, the log is saved in this browser so it is there next visit. It is never sent anywhere. "Clear what is saved" removes it.

## Worked example

Squat 100 kg x 5 reps x 3 sets is 1,500 kg of volume, and the Epley estimate is 100 x (1 + 5/30) = 116.7 kg. Add 110 kg x 3 reps x 2 sets: volume 660 kg and an estimate of 110 x (1 + 3/30) = 121 kg. Total volume is 2,160 kg over 5 sets, and the best set is 110 kg x 3 with an estimated 1RM of 121 kg. With Brzycki the first set estimates 112.5 kg.

## FAQs

**Is the 1RM accurate?** It is an estimate. Sets of 1 to 10 reps are the most reliable, and a set of one rep is simply that weight. Brzycki and Lander give no answer at 37 reps or more, so the page shows n/a.

**What should I put for body-weight moves?** Use 0 for pure body weight, or add your own weight if you want it counted. Volume then reflects only the weight you typed.

**Is this medical advice?** No. Increase loads gradually and ask a qualified coach or doctor if you are unsure.

**Where is my log stored?** Only in this tab unless you tick the keep box. Then it stays in this browser on this device.
