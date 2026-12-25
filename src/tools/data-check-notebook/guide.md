---
name: Data check notebook
num: 3293
shelf: science
code: T1274
section: data-management
title: "Data check notebook: repeatable CSV analysis steps with a log"
summary: "Paste or open a CSV, then add steps in order (filter, sort, new column from a formula, group and summarise, plot). Each step is logged with its result, so you can export the log as Markdown and the final table as CSV and repeat the analysis exactly."
status: live
ads: false
order: 3293
icon: table
works: offline
updated: 2026-12-05
related: [csv-profiler, plot-maker, data-dictionary, sql-playground]
sources:
  - "Repeatability: Sandve G.K. et al. (2013), Ten Simple Rules for Reproducible Computational Research, PLoS Computational Biology 9(10): e1003285 (rules on recording every step and keeping the exact input; citation given from memory, not re-checked on 2026-12-05)."
  - "Table reading, missing-value spellings and formula reader: fibub's own shared code, the same as the CSV profiler and the plot maker. The fingerprint is a SHA-256 hash computed by your browser."
flow:
  - { icon: table, label: "Data" }
  - { icon: pencil, label: "Add steps" }
  - { icon: check, label: "Read log" }
  - { icon: download, label: "Export" }
---

## What it does

When an article or a report says a figure was "checked", someone should be able to repeat the check and get the same answer. This notebook keeps a data analysis as an ordered list of small steps instead of a pile of clicks. You paste or open a CSV, and then add steps: filter rows, sort, make a new column from a formula, group and summarise, or plot. After every step you see how many rows are left and the first rows of the table, so a mistake shows up where it happens.

The log can be downloaded as Markdown (each step in words, as a small JSON line and with its result, plus the row and column counts and a SHA-256 fingerprint of the input) and the final table as CSV. The steps can also be saved as a JSON file and opened again on the same data to get the identical result. Nothing is uploaded or stored. For a first look at a file try the [[csv-profiler]], for charts with more options use the [[plot-maker]], and to describe your columns use the [[data-dictionary]].

## How to use it

1. Paste a table with column names in the first row, or open a CSV or Excel file. Press "Load the example" to see it work.
2. Pick a kind of step, fill in its boxes and press "Add this step". The result appears in the log at once.
3. Keep adding steps. A step that cannot run (for example a column that no longer exists) shows why, and is not added.
4. Remove a step if you change your mind: it and the steps after it are removed, because they depended on it.
5. Download the log, the final table, or the steps file.

## What each step does

- **Filter rows**: keep rows where a column is, is not, is more than, is at least, is less than, is at most, contains a value, or is empty or not empty. Numbers are compared as numbers, text without caring about capital letters.
- **Sort**: smallest or largest first, as numbers when the whole column is numbers, otherwise as text. Empty cells go last.
- **New column**: a formula using column names, such as `sales - returns`. A cell that is missing or not a number leaves the new cell empty, and the log says how many.
- **Group and summarise**: one row per value of a column, with count, sum, mean, median, min or max of other columns.
- **Plot**: scatter, line, histogram or bars. A plot does not change the table.

## Worked example

The example has 8 monthly rows for four cities. Step 1 keeps rows with sales above 100: 6 of 8 remain (London's 95 and an empty cell are dropped). Step 2 adds net = sales - returns, so Toronto January is 120 - 4 = 116. Step 3 groups by city and takes the mean of net: Mumbai (201 + 187) / 2 = 194, Dubai 161.5, Toronto 122.5. The log shows each result, and the same steps give these numbers every time.

## FAQs

**Can I repeat it later?** Yes: save the steps (JSON), paste the same data, press "Open saved steps". If the fingerprint in the log matches, the input is identical.

**Does it keep my data?** No. Nothing is stored or sent, so keep the downloads you want.

**Which cells count as missing?** Empty cells and NA, N/A, NaN, null, None, ? and -.

**How big can the data be?** Up to 10 MB, 60 columns and 50,000 rows.
