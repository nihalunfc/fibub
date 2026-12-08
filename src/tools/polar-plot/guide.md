---
name: Polar plot
num: 3721
shelf: science
code: T1591
section: figures-and-data-presentation
title: "Polar plot and wind rose maker: antenna patterns, directions, SVG/PNG/PDF (free)"
summary: "Plot angle and radius data on a polar chart, including dB radial scales for antenna patterns, or count directions into a stacked wind rose with 8, 16 or 36 bins. Choose the zero direction and sense. Download SVG, PNG or PDF."
seoTitle: "Polar Plot and Wind Rose Maker (Free, Online)"
seoDescription: "Draw polar plots with dB scales or a wind rose with 8, 16 or 36 bins and stacked speed classes. Download SVG, PNG or PDF. Free, in your browser."
status: live
ads: false
order: 3708
icon: compass
works: offline
updated: 2026-12-08
related: [plot-maker, stereonet, descriptive-stats, wind-energy-yield]
sources:
  - "Wind rose convention: direction bins centred on north, with the direction the wind blows from, stacked by speed class. Decibel conversions: 20 log10 for amplitude and 10 log10 for power. Example data made up."
flow:
  - { icon: table, label: "Your data" }
  - { icon: compass, label: "Axes" }
  - { icon: chart, label: "Plot" }
  - { icon: download, label: "SVG/PNG/PDF" }
---

## What it does

Some data depends on a direction: how strongly an antenna radiates at each angle, how a sensor responds as it turns, which way the wind blows. A polar plot puts the angle around a circle and the value as the distance from the centre. This tool draws two kinds:

- **Angle and radius**: paste an angle column and one or more radius columns and get lines, points or both. The radius can be linear or in **decibels**, with a floor, which is how antenna and microphone patterns are normally shown.
- **Wind rose**: paste directions (and, if you have them, speeds). The tool counts them into 8, 16 or 36 direction bins and stacks each bar by speed class.

You choose whether angles are in degrees or radians, whether zero is at north or east, and whether angles run clockwise or counter-clockwise, so the plot matches your field's convention. Plot ordinary charts with [[plot-maker]], plot orientations on a sphere with [[stereonet]], and estimate energy from wind speeds with [[wind-energy-yield]].

## How to use it

1. Choose **Angle and radius** or **Wind rose** and paste your table, or open a CSV or Excel file. The first row should be a header.
2. Set the angle unit, where zero is, and which way angles run. Wind directions are normally degrees, north, clockwise.
3. For a pattern in dB, choose the radius scale and the floor (the dB value at the centre).
4. For a rose, choose the number of direction bins and the speed class edges (for example 0, 2, 4, 6, 8).
5. Pick a size (slide, square or a journal column width), then download SVG, PDF or PNG.

## What each setting does

- **Zero is at / Angles run**: together they place every angle. North and clockwise puts 90° on the right; east and counter-clockwise (the maths convention) puts 90° at the top.
- **dB from amplitude**: plotted value is 20 log10(r / peak), so half the peak amplitude is -6.02 dB. **dB from power** uses 10 log10, so half the power is -3.01 dB. A radius of zero is drawn at the centre.
- **Values are already in dB**: no conversion; the highest value is shifted to 0 dB.
- **dB floor**: values below it are drawn at the centre, so deep nulls do not stretch the plot.
- **Direction bins**: bin i covers its centre direction plus or minus half the bin width, so the north bin runs from -11.25° to 11.25° with 16 bins.
- **Speed classes**: each class starts at an edge and ends at the next; the last has no upper limit. Records below the first edge (calm) are counted but not drawn.

## Worked example (made-up data)

The antenna sample has a cardioid pattern, r = (1 + cos θ) / 2, and a figure-eight, r = |cos θ|, every 10°. With the dB-from-amplitude scale the cardioid at 90° is 0.5 of its peak, which the plot draws at -6.02 dB, and the figure-eight has a null at 90° that goes to the floor. The wind sample has 160 records. With 16 direction bins the busiest bin is centred on 247.5° (west-south-west) with 31 records, 19.4 % of all. With 8 bins the south-west bin has 49 records, 30.6 %.

## How it was checked

Direction-bin counts (and the speed-class counts) equal numpy.histogram2d on (direction + half a bin width) mod 360 for 8, 16 and 36 bins on 160 records, including directions exactly on bin edges and a direction of 360°. The zero and sense options, the decibel conversions and the radial scaling were checked by hand against simple cases.

## Frequently asked questions

**Does a wind rose show where the wind blows to or from?** From, by convention. If your directions are "towards", add 180 first.

**Why are some points missing?** Blank or text values are skipped, and negative radii cannot be drawn on a linear or amplitude scale; the page says how many.

**Can I use radians?** Yes; labels then show multiples of π.

**Is my data uploaded?** No. Everything runs in your browser and works offline.
