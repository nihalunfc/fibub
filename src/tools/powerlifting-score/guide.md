---
name: Powerlifting score
num: 4221
shelf: everyday
code: T1921
section: body-health
title: "Powerlifting score calculator: Wilks (2020), DOTS and IPF GL points"
seoTitle: "Powerlifting score calculator: Wilks, DOTS, IPF GL"
summary: "Work out your Wilks (2020), DOTS and IPF GL points from bodyweight and total, in kg or lb, with the multiplier and the working shown."
status: live
ads: false
order: 4221
icon: scale
works: offline
updated: 2026-12-08
related: [one-rep-max, body-fat-calculator, calorie-calculator, heart-rate-zones, barbell-plate-calculator]
sources:
  - "IPF GL: points = total x 100 / (A - B x e^(-C x bodyweight kg)), with the constants for classic and equipped, three-lift and bench-only, men and women, from the IPF GL Coefficients 2020 table (PDF in powerlifting.sport/fileadmin/ipf/data/ipf-formula/) and a second published copy of the same table; the two agreed. Opened 2026-12-08 through a page-summary tool, not read as the original layout; check the official source."
  - "DOTS: points = total x 500 / (A x BW^4 + B x BW^3 + C x BW^2 + D x BW + E), coefficients men -0.000001093, 0.0007391293, -0.1918759221, 24.0900250, -307.75076; women -0.0000010706, 0.0005158568, -0.1126655495, 13.6175032, -57.96288. Read from one published methods page (aifithub.pages.dev, checked 2026-12-08); not confirmed against the original DOTS spreadsheet."
  - "Wilks (2020): points = total x 500 / (a + b x + c x^2 + d x^3 + e x^4 + f x^5), revised coefficients as listed on the Wikipedia Wilks coefficient page (checked 2026-12-08); not confirmed against the original source."
  - "Bodyweight 1 lb = 0.45359237 kg. Goal totals and the working table are fibub's own."
flow:
  - { icon: scale, label: "Bodyweight" }
  - { icon: pencil, label: "Total" }
  - { icon: calculator, label: "Formulas" }
  - { icon: chart, label: "Points" }
---

## What it does

A 100 kg lifter and a 60 kg lifter cannot be compared by weight lifted alone. Powerlifting points fix that by multiplying your total (squat, bench press and deadlift) by a number that falls as bodyweight rises. This tool gives you three scores from the same two numbers: IPF GL points (the International Powerlifting Federation's formula since 2020), DOTS and the 2020 Wilks update. It shows the multiplier it used and the total you would need for round goals at your bodyweight.

Choose kg or lb, male or female formulas, and classic (raw) or equipped for the GL score. Bench-only works too, using the GL bench constants. To see where a total comes from, try the [[one-rep-max]] calculator; for the body behind the lift, see the [[body-fat-calculator]] and the [[calorie-calculator]].

## How to use it

1. Pick units and the formula set (male or female).
2. Type your bodyweight and your total, or open "Add up three lifts for me" and type the squat, bench and deadlift.
3. Choose classic or equipped, and three lifts or bench only.
4. Read the three scores, the working table and the totals needed for DOTS 300, 400 and 500 or GL 60, 80 and 100.
5. Press Copy result to paste the numbers.

## What each setting does

- **Sex**: the formulas have separate coefficients for men and women, because they were fitted to separate data.
- **Gear**: classic and equipped have different GL constants. Wilks and DOTS do not use it.
- **Bench only**: switches the GL constants to the bench-press set. Wilks and DOTS are meant for a three-lift total.

## Worked example

A male lifter weighs 83 kg and totals 600 kg in classic. Wilks (2020) multiplier is 0.6680, so 400.82 points. DOTS multiplier is 0.6751, so 405.05 points. IPF GL multiplier is 0.138427, so 83.06 points. At the same bodyweight, DOTS 400 needs a total of about 593 kg.

## FAQs

**Which score should I use?** Use whatever your meet or club uses. IPF events use GL; many apps use DOTS.

**Why do the three scores differ?** Each formula was fitted to different data with a different scale, so only compare scores from the same formula.

**Does bodyweight outside 40 to 200 kg work?** The tool still answers, but warns: the polynomial formulas become rough at the extremes.
