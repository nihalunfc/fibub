---
name: Circular statistics
num: 3935
shelf: science
code: T1636
section: statistics
title: "Circular statistics: mean direction, Rayleigh test and rose diagram (free)"
seoTitle: "Circular statistics online: mean direction and Rayleigh test"
seoDescription: "Free circular statistics for angles, times of day and days of year: mean direction, R, CI, Rayleigh, V, Watson-Williams, rose diagram. Private."
summary: "Analyse angles, compass bearings, times of day or days of the year the right way around the circle. Get the circular mean, resultant length, variance, confidence interval, Rayleigh and V tests, Watson-Williams test for groups, circular-linear correlation, and a rose diagram."
status: live
ads: false
order: 3701
icon: compass
works: offline
updated: 2026-12-08
related: [stereonet, descriptive-stats, hypothesis-tests, correlation-matrix]
sources:
  - "Formulas from Zar (1999) Biostatistical Analysis, chapters 26 and 27, and Fisher (1993) Statistical Analysis of Circular Data (kappa estimate). Numbers match pingouin circ_mean, circ_r, circ_rayleigh, circ_vtest and circ_corrcl, astropy.stats circvar and circstd, and the CircStat toolbox (as ported in pycircstat). Example data made up."
flow:
  - { icon: table, label: "Paste angles" }
  - { icon: compass, label: "Pick unit" }
  - { icon: check, label: "Read tests" }
---

## What it does

Angles, wind directions, the time of day when something happens and the day of the year when birds arrive all live on a circle, where 359° is next to 1° and 23:50 is next to 00:10. An ordinary average gets this wrong: the mean of 350° and 10° is 180° (south) when it should be 0° (north). Circular statistics treats each value as an arrow of length 1 and averages the arrows. This tool does that for angles in degrees or radians, times of day, days of the year and months, with an optional group column and an optional linear variable column.

You get the mean direction, the **resultant length R̄** (from 0, evenly spread, to 1, all the same), circular variance and standard deviation, a confidence interval for the mean direction, and the **Rayleigh test** (is there any preferred direction at all?). Add a direction to run the **V test**, add a group column to run the **Watson-Williams test** (do the groups share a mean direction?), or add a linear variable column (a measurement such as height or temperature, not a count) for the **circular-linear correlation**. If you only have a published table of direction, r and n per group, switch **Each row is** to a group summary. A rose diagram and a dot plot show the data. For rock orientations see [[stereonet]], for ordinary summaries use [[descriptive-stats]], and for classical tests use [[hypothesis-tests]].

## How to use it

1. Paste one angle per line, with a header row if you like. Add a group column (text) and a linear variable column if you need them. For a published table, choose "A group summary" under Each row is.
2. Choose what the angles are: degrees, radians, time of day (07:30 or 7.5), day of the year or month.
3. Check the three column pickers, which are filled in for you.
4. Optionally type a direction for the V test.
5. Read the summary, the tests and the plots. Copy the result, or download the CSV and each plot as PNG or SVG.

## What each setting does

- **Unit**: the full circle is 360°, 2π, 24 hours, 365 days or 12 months. Times can be written 07:30, 7:30 pm or 7.5.
- **R̄ and variance**: R̄ is the length of the average arrow; the circular variance is 1 − R̄. The circular SD, √(−2 ln R̄), is in radians.
- **κ (kappa)**: the concentration of a von Mises distribution, a bell curve for the circle. Larger means more tightly clustered.
- **Confidence interval of the mean**: as in Zar and CircStat; it needs R̄ above about 0.45, and the page says n/a otherwise.
- **Rayleigh test**: the null is that angles are spread evenly. A small p-value means a preferred direction. It is the right test when you have no direction in mind.
- **V test**: the same question but for a direction named in advance, which gives it more power.
- **Watson-Williams**: the circular version of one-way ANOVA. It assumes each group is fairly tight (R̄ above about 0.45) and similar in spread.
- **Each row is**: "One angle" (the default) reads one observation per row. "A group summary: direction, r, n" reads one row per group, species, animal or site, with its mean direction, its r (the length of its mean vector, 0 to 1) and its n, which is how papers print circular results. The rows are pooled by adding up their resultant vectors (each row is n × r long, pointing in its direction); the pooled mean direction, R̄, circular variance, confidence interval, Rayleigh test and V test then follow, and with a group column the Watson-Williams test compares the groups. Rows with an r outside 0 to 1, an n of 0 or a non-number are left out and counted. The rose diagram is replaced by a plot of the rows. The pooled result is exactly what the raw angles would give, but only if the rows are independent and r is printed with enough digits; r rounded to two places moves the pooled R̄ a little. The circular-linear correlation needs one angle per row, so it is off in this mode.
- **Linear variable column**: the ordinary measurement (height, temperature, speed) whose link with the angle you want to test. It is not a count or a weight. It is only used for the circular-linear correlation.
- **Zero at top, clockwise** (compass, clock) or **right, anticlockwise** (maths): only changes the drawing.

## Worked example

Twelve wind bearings: 20, 35, 45, 10, 355, 30, 60, 15, 5, 40, 25 and 50°. The mean direction is 27.5° (NNE), R̄ = 0.948, circular variance 0.052 and circular SD 0.327 rad (18.7°). The 95 % confidence interval of the mean is 15.6° to 39.4°. The Rayleigh test gives z = 10.78, p = 0.0000004, so the winds clearly prefer a direction. The V test toward 45° gives V = 10.85, p = 0.000005. A second group B (60 to 100°, ten values) differs from group A: Watson-Williams F(1, 20) = 32.48, p = 0.000014. These match pingouin and pycircstat. A plain average of the same 12 numbers would give 57.5°, because the 355° reading is really 5° west of north.

A group-summary example: five species with rows `10° r 0.80 n 12`, `35° 0.55 20`, `350° 0.70 9`, `80° 0.40 15` and `20° 0.90 6`. Pooled, N = 62, the mean direction is 25.4°, R̄ = 0.550, and the Rayleigh test gives z = 18.74, p = 0.0000000016. Each row alone says little (the 80° species has r = 0.40), but together they show a clear preferred direction. Checked against a direct sum of n × r × cos and sin.

## FAQs

**Why not just use the ordinary mean?** Because it ignores wrap-around, so it is wrong for any data that cross 0° (or midnight, or 1 January).

**What if the mean direction is meaningless?** When R̄ is near 0 the angles are spread all around the circle and the mean direction is arbitrary. Check R̄ and the Rayleigh p-value first.

**Can I analyse two-headed (axial) data, like fault strikes?** Double the angles first, analyse, and halve the mean again. This tool does not do that for you.

**Is the circular-linear correlation signed?** No, it runs from 0 to 1. Look at the plot or fit a regression with sine and cosine terms in [[regression-workbench]] for the shape.

**How many points do I need?** The Rayleigh test works from about 8, but confidence intervals and Watson-Williams are better with 20 or more per group.
