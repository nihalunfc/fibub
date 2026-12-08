---
name: Roulette curves
num: 3912
shelf: science
code: T1625
section: geometry-and-topology
title: "Roulette curves: draw a spirograph, cycloid, rose, Lissajous figure or harmonograph (free)"
summary: "Draw spirograph curves with gear teeth and pen offset, cycloids, rose curves, Lissajous figures, a decaying harmonograph or your own typed parametric curve, see when and why they close, and download PNG or SVG."
seoTitle: "Spirograph and roulette curve maker, online"
status: live
ads: false
order: 3912
icon: curve
works: offline
updated: 2026-12-08
related: [function-grapher, fourier-visualiser, equation-atlas, curved-space-plotter, spline-curves]
sources:
  - "Parametric formulas for hypotrochoids, epitrochoids, trochoids and rose curves as in Lawrence, A Catalog of Special Plane Curves (Dover, 1972) and the MacTutor History of Mathematics curve gallery."
  - "Checked in tests/eqviz2/roulette-curves.mjs against closed forms: astroid length 6R, cardioid length 16r and area 6 pi r squared, cycloid arch length 8r and area 3 pi r squared, rose petal counts, and the 2ab - a - b crossings of a Lissajous figure. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick curve" }
  - { icon: curve, label: "Set gears" }
  - { icon: play, label: "Animate" }
  - { icon: download, label: "Save SVG" }
---

## What it does

A roulette is the path traced by a point fixed to one curve while that curve rolls along another. Roll a small circle round the inside of a big ring with a pen on the wheel and you have a spirograph (the maths name is a hypotrochoid). Roll it round the outside and you get an epitrochoid, whose special cases include the cardioid and the nephroid. Roll a wheel along a straight line and the pen on its rim draws a cycloid. The tool also draws rose curves, Lissajous figures (two signals at different frequencies), a damped harmonograph, and any curve you type as x(t) and y(t).

Everything runs in your browser, nothing is uploaded, and you can download the picture as a PNG or as an SVG that stays sharp at any size. If you want to see these curves as equations next to hundreds of others, try [[equation-atlas]], and for plain graphs of y = f(x) use [[function-grapher]] or [[fourier-visualiser]].

## How to use it

1. Pick a ready-made example from the list, or choose a curve type with the buttons.
2. Change the numbers. Every number box accepts a formula, so `100*sqrt(2)` works.
3. Press **Animate** to watch the small wheel roll (grey) while the pen (orange dot) draws. **Show all** jumps to the finished curve.
4. Tap the picture to read the nearest point on the curve. Download a PNG or SVG when you like it.

## What each setting does

- **Inside / Outside the ring**: whether the wheel rolls on the inside of the ring (hypotrochoid) or the outside (epitrochoid).
- **Ring teeth R and wheel teeth r**: the sizes of the two gears. They do not have to be whole numbers, but toy-gear sets use whole tooth counts.
- **Pen offset d**: how far the pen is from the wheel centre, as a multiple of r. d = 1 puts the pen on the rim, which gives sharp cusps; d below 1 gives rounded petals; above 1 gives loops.
- **Cycloid**: wheel radius, pen offset and number of turns. A pen inside the wheel makes smooth waves (curtate), on the rim makes cusps, outside makes loops (prolate).
- **Rose k**: the curve r = cos(kθ). Whole k gives k petals when k is odd and 2k when it is even. A fraction p/q needs q or 2q half-turns to finish.
- **Lissajous a, b and phase**: x = sin(at + φ), y = sin(bt). Whole-number ratios close into a knot.
- **Harmonograph**: four pendulum frequencies, four phases, a damping rate and the running time. Friction makes the pen spiral in; detuning two frequencies slightly makes the pattern drift.
- **Typed**: your own x(t), y(t), with t, three constants a, b, c and the usual functions.

## Worked example

Take a ring with R = 96 teeth and a wheel with r = 30 teeth, rolling inside. The greatest common divisor of 96 and 30 is 6. So the curve has 96 ÷ 6 = 16 petals and the pen is back where it started after 30 ÷ 6 = 5 laps of the ring. In lowest terms R / r = 16/5, and the tool shows exactly those numbers. Now set R = 4 and r = 1 with the pen on the rim: the curve is an astroid, x = 4 cos³t and y = 4 sin³t, with 4 cusps and total length 6R = 24.

## When it breaks

The sample list has three "broken" cases. If R / r is not a ratio of whole numbers, such as R = 100·√2 with r = 30, the pen never returns to its start: the tool says so and shows how close it got. A rose with k = √2 also never closes and slowly fills the disc. And if the tooth counts have no common factor and are nearly equal, such as 97 and 96, the curve closes only after 96 laps, so the picture is a dense band. The same happens with a Lissajous ratio of √2.

## FAQs

**Why do real spirograph sets always close?** Tooth counts are whole numbers, so R / r is always a fraction and the pen always comes back.

**How many petals will I get?** For whole teeth it is R ÷ gcd(R, r), where gcd is the greatest common divisor. The tool shows the fraction for any ratio.

**What is a cycloid used for?** It is the curve of quickest descent (the brachistochrone) and also the curve on which a pendulum swings with a period that does not depend on the amplitude (the tautochrone). One arch has length 8r and the area under it is 3πr².

**Does the SVG include the animation?** No, it is the finished curve, drawn as one path.

**Is anything stored or sent?** No. The drawing is made on your device.
