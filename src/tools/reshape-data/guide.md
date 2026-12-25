---
name: Reshape data
num: 3401
shelf: science
code: T1341
section: data-management
title: "Reshape data: wide to long, long to wide and transpose (pivot_longer, pivot_wider)"
summary: "Turn a wide table into a long one (melt, unpivot) or a long table into a wide one (pivot), or flip rows and columns. Paste cells or open a CSV or Excel file, preview the result and download it. Nothing leaves your browser."
status: live
ads: false
order: 3401
icon: sliders
works: offline
updated: 2026-12-07
related: [csv-profiler, merge-csv, plot-maker, join-tables, missing-data]
sources:
  - "Results follow R tidyr 1.3 pivot_longer and pivot_wider (row order, names_sep splitting, values_drop_na, values_fn). The tests check a melt and a pivot against pandas and the worked example below by hand."
  - "Tables you open are read on the page only. They are never uploaded or stored."
flow:
  - { icon: file, label: "Open" }
  - { icon: sliders, label: "Choose" }
  - { icon: table, label: "Preview" }
  - { icon: download, label: "Download" }
---

## What it does

Statistics software and plotting tools want data in a particular shape. A spreadsheet that has one column per year (wide) is easy to read, but R's ggplot2, a mixed-effects model or a repeated-measures test usually wants one row per measurement (long). This page converts in both directions, the job of `pivot_longer` and `pivot_wider` in R's tidyr, `melt` and `pivot` in pandas, and Unpivot or PivotTable in Excel.

You can also **transpose** a table so rows become columns. Everything runs in your browser, so unpublished data stays private. Check the shape of a file first with the [[csv-profiler]], find gaps with [[missing-data]], and send the long table on to the [[plot-maker]].

## How to use it

1. **Open.** Paste cells from a spreadsheet, or press *Open a file* for CSV, TSV or Excel (.xlsx). The first row must hold the column names. *Use the example* loads a small table.
2. **Pick the job.** *Wide to long*, *Long to wide* or *Transpose*.
3. **Give each column a role** in the box that appears. Roles are described below.
4. **Check the preview**, then download CSV or Excel, or copy the cells and paste them into your spreadsheet.

## What each setting does

**Wide to long**
- *Keep as ID*: the column is copied onto every new row (plot, subject, site).
- *Turn into rows*: the column becomes rows. Its old name goes into the "old names" column and its cell into the value column.
- *Leave out*: the column is dropped.
- *Split old names at*: if column names look like `wt_2023`, type `_` and give two new names such as `measure, year`, and the name is cut into two columns (tidyr `names_sep`).
- *Leave out rows with an empty value*: like `values_drop_na = TRUE`.
- *Order of the rows*: "by input row" matches tidyr (all values of one input row together); "by old column" matches `melt` in pandas and data.table.

**Long to wide**
- *Row ID*: columns that say which row of the result a value belongs to.
- *New column names*: values in this column become the new headings. Choose several and they are joined with an underscore.
- *Values*: the column that fills the new cells. Exactly one.
- *If several rows fit one cell*: keep the first or last, average, add up, count, smallest or largest. A warning shows how many cells had duplicates, because silent duplicates are a common data error.
- *Text for cells with no data*: written where an ID has no row for a name (for example `NA`).

## Worked example

The example table has three plots and three years of mass, and plot B has no value for 2024:

`plot, mass_2022, mass_2023, mass_2024` / `A, 12.1, 13.4, 14.0` / `B, 9.8, 10.2, (empty)` / `C, 15.5, 15.9, 16.8`

*Wide to long* with `plot` kept as ID gives 9 rows, starting `A, mass_2022, 12.1`, `A, mass_2023, 13.4`, `A, mass_2024, 14.0`. Tick *Leave out rows with an empty value* and it gives 8 rows. Now type `variable, year` as the new names and `_` as the separator: the first row becomes `A, mass, 2022, 12.1`, and you have a `year` column ready for a plot or a model. Paste that long table back, choose *Long to wide* with `year` as the new names and `value` as the values, and you get the original shape.

## FAQs

**Is my data uploaded?** No. The page works offline once loaded.

**What happens to numbers like 007?** Everything is kept as text exactly as it was typed, so leading zeros and dates survive. Only the average, add up, smallest and largest options read cells as numbers, and cells that are not numbers are skipped.

**Which should I use, long or wide?** Long for analysis and plotting in R, Python and most statistics packages; wide for reading, data entry and tools that expect one column per group, such as a paired t-test in a spreadsheet.

**Why did my pivot warn about duplicates?** Two rows had the same ID and the same name, so one cell had two candidate values. Choose how to combine them, or fix the data; the [[csv-profiler]] shows repeated rows.

**How big a file can I use?** Up to 20 MB, 200 columns and 200,000 rows.
