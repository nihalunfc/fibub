---
name: Retention index
num: 4191
shelf: science
code: T1891
section: analytical-chemistry
title: "Retention index calculator: Kovats and van den Dool and Kratz indices from n-alkanes"
summary: "Turn gas chromatography retention times into Kovats or linear retention indices from an n-alkane ladder, convert indices between columns and match peaks against your own index list."
status: live
ads: false
order: 4191
icon: sliders
works: offline
updated: 2026-12-08
related: [chromatogram-integrator, chromatography-calculator, calibration-curve]
sources:
  - "Kovats E (1958) Gas-chromatographische Charakterisierung organischer Verbindungen. Helvetica Chimica Acta 41:1915 (logarithmic index for isothermal runs). van den Dool H, Kratz PD (1963) A generalization of the retention index system including linear temperature programmed gas-liquid partition chromatography. Journal of Chromatography 11:463."
  - "Peterson DW, Hirsch RF (1959) dead time from three consecutive n-alkanes, as used in the page. Indices were checked against an independent python implementation of both formulas, the regression and its standard errors against scipy.stats.linregress. Drawings are fibub's own."
flow:
  - { icon: table, label: "Alkanes" }
  - { icon: sliders, label: "Peaks" }
  - { icon: curve, label: "Indices" }
  - { icon: check, label: "Match" }
---

## What it does

A retention time depends on the column, the oven program, the carrier gas flow and how old the column is, so a time on its own cannot be compared between labs or instruments. A retention index fixes that by placing every peak between two n-alkanes that were run under the same conditions: a peak halfway between decane (C10) and undecane (C11) has an index of 1050. This tool gives you the index for every peak from your alkane ladder, the time a library compound should appear at, a conversion between two columns, and a match against your own list of reference indices. It covers the everyday retention-index jobs people do by hand or with the retention-index functions of vendor software such as ChemStation or MassHunter (this tool is not affiliated with any of them).

Two definitions are built in. For temperature-programmed runs the van den Dool and Kratz index is linear in time. For isothermal runs the Kovats index is linear in the logarithm of the adjusted time, the retention time minus the dead time. Everything runs in your browser and nothing you type or open is uploaded. To get the retention times in the first place, integrate your chromatogram with [[chromatogram-integrator]]; to work out column and flow settings use [[chromatography-calculator]], and to fit a line through standards use [[calibration-curve]].

![Retention time against carbon number for the made-up example: nine alkanes joined by a line and five peaks marked between them](/guides/retention-index/ladder.png)

*The made-up example: the alkane ladder C8 to C16 and five peaks plotted at index / 100.*

**Privacy:** your times and lists stay in the browser. Nothing is uploaded or stored.

## How to use it

1. Choose the index type: temperature programmed (van den Dool and Kratz) or isothermal (Kovats). For Kovats enter the dead time t0, the time of an unretained peak such as methane, in the same unit as your times.
2. Paste the alkane ladder, one line per alkane: carbon number, then retention time. "C10, 8.37" and "10 8.37" both work. Or open a CSV file.
3. Paste your peaks, one per line, optionally with a name in front. The table shows each index and which two alkanes it lies between. A star means the peak is outside the ladder and the index is extrapolated.
4. To identify peaks, paste your own list of reference indices (name, index, optional tolerance) and set the window. Matches come back closest first.
5. To plan a run, type an index in step 4 and read the time where it should elute. To move indices to another column, paste compounds measured on both columns in step 5; the line is fitted as you type.
6. Save the table as CSV, copy it, or download the plot as PNG or SVG, or the whole result as an image, PDF or Word file.

## What each setting does

- **Index type**: picks the formula. Use the wrong one and the index is biased by a few index units in the middle of each alkane gap and not at all at the alkanes themselves.
- **Dead time t0**: only used by Kovats. If you do not know it, the page estimates it from three consecutive alkanes of an isothermal run (Peterson and Hirsch).
- **Fit index** (isothermal runs): a single straight line of log t' against carbon number through the whole ladder. It smooths noise in individual alkanes but is less exact than the two bracketing alkanes when the ladder is not perfectly log-linear.
- **Window**: how far a library index may differ from the measured one and still count as a match. 10 to 20 index units is common for the same phase; use a larger window across brands of similar columns.

## The method

Van den Dool and Kratz: I = 100 [ n + (t(x) - t(n)) / (t(n+1) - t(n)) ], where n and n+1 are the alkanes that elute just before and just after the peak x. Kovats: I = 100 [ n + (log t'(x) - log t'(n)) / (log t'(n+1) - log t'(n)) ] with t' = t - t0. The inverse, used for the expected time, solves the same equation for t(x). The column conversion is an ordinary least-squares line through pairs (I on column A, I on column B); the page shows R squared and the root-mean-square error of the pairs.

## Worked example

Alkanes C10 at 8.37 min and C11 at 10.55 min, and a peak at 9.02 min, temperature programmed. The index is 100 [ 10 + (9.02 - 8.37) / (10.55 - 8.37) ] = 1029.8, so the peak sits about 30 index units above decane. Treated as isothermal with t0 = 1.2 min, the Kovats index of the same peak is 1032.7. Both numbers were checked against an independent python calculation; the page's example reproduces them. Against the example library with a 10-unit window the peak matches limonene (1030).

## Limits

Retention indices narrow a search; they do not identify a compound. Several compounds often share an index within the window, and the example shows a peak at 1101 that fits both linalool and nonanal. Confirm with a mass spectrum or an authentic standard. Indices from a library belong to a stationary phase and a type of run: do not compare Kovats values from an isothermal run with linear indices from a temperature program. This tool does not read instrument files or integrate peaks, it does not apply two-dimensional GC corrections, and it has no built-in compound library: you bring your own list.

## FAQs

**Which alkanes do I need?** At least one below and one above your peaks. The more alkanes in the range, the better the interpolation.

**Why is my Kovats index off by a few units compared with the linear one?** The two definitions are different curves between the same alkanes. They agree at every alkane and differ in between.

**Can I use other standards than n-alkanes?** The formulas work with any homologous series if you enter the carbon number it stands for; for fatty acid methyl esters you would use equivalent chain lengths instead.

**What if the times are in seconds?** Any unit works as long as the ladder, the peaks and the dead time use the same one.
