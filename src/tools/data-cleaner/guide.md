---
name: Data cleaner
num: 3549
shelf: documents
code: T1449
section: convert-files
title: "Data cleaner: tidy a CSV or Excel file online"
summary: "Open or paste a CSV, TSV or Excel table, then trim spaces, remove blank and duplicate rows, fix dates and capital letters, fill gaps, split columns and download a clean CSV."
seoTitle: "CSV data cleaner: remove duplicates and fix dates"
status: live
ads: false
order: 3549
icon: table
works: offline
updated: 2026-12-07
related: [csv-profiler, merge-csv, csv-to-sql]
sources:
  - "CSV format: RFC 4180, Common Format and MIME Type for CSV Files (rfc-editor.org/rfc/rfc4180), checked 2026-12-07. Cells with the separator, quotes or new lines are wrapped in quotes in the download."
  - "Dates: ISO 8601 calendar dates, written YYYY-MM-DD (iso.org/iso-8601-date-and-time-format.html), checked 2026-12-07. Day-first and month-first dates cannot always be told apart, so you choose the order."
flow:
  - { icon: file, label: "Open data" }
  - { icon: sliders, label: "Add steps" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "Download" }
---

## What it does

Messy spreadsheets cause quiet mistakes: a name typed with a trailing space, the same customer listed twice, dates written three different ways, blanks that mean "unknown". This tool lets you open or paste a table and clean it with a short list of steps, applied in the order you add them. After each change it shows how many cells or rows it touched, so you can see exactly what happened, and a preview of the table as it stands.

You can open a CSV, TSV, TXT or Excel (.xlsx) file, or paste cells straight from a sheet. Nothing is uploaded; the cleaning happens in your browser, so it is safe for customer lists and other private files. To look at the shape of a table first use [[csv-profiler]], to stack several files into one use [[merge-csv]], and to load the clean file into a database use [[csv-to-sql]].

## How to use it

1. Paste your table or press Open a CSV or Excel file. Leave "The first row has column names" ticked if it does.
2. Choose a step, set its options and press Add this step. Add more; they run from top to bottom. Use Up, Down and Remove to change the order.
3. Read the counts under "The result" and check the preview.
4. Pick the separator you want and press Download clean CSV.

## What each step does

- **Trim spaces**: removes spaces at the start and end of cells, and optionally squeezes double spaces inside a cell.
- **Remove blank rows**: drops rows where every cell is empty.
- **Remove duplicate rows**: keeps the first copy. Tick columns to compare only those (for example email), or none to compare whole rows.
- **Fix capital letters**: Title Case, lower case or UPPER CASE for the ticked columns.
- **Dates to YYYY-MM-DD**: understands 31/01/2026, 01-31-2026, 5 Mar 2026, March 5, 2026 and 2026/1/31. Pick day first or month first; "work it out" looks for a date with a number above 12 to decide, and says so when it cannot tell.
- **Missing values**: treats empty, NA, N/A, NaN, null, None, #N/A, ? and - as missing. Fill with your text, the value above, the most common value, the average or the median, flag the rows, or remove them.
- **Split a column**: cuts "Rao, Asha" or "red;green" into several columns.
- **Transpose, rename, move, delete**: reshape the columns.

## Worked example

The example table has four columns and five rows: one blank row, one row repeated, a name with extra spaces, "delhi" and "TORONTO" in different cases and a score of NA. Trim spaces changes 2 cells, Remove blank rows removes 1 row, Remove duplicate rows removes 1 more, Fix capital letters (Title Case) on city gives Delhi and Toronto, and Dates to YYYY-MM-DD turns 31/01/2026 into 2026-01-31 (the 31 shows the dates are day first).

## FAQs

**Is my file uploaded?** No. It is read and cleaned in your browser and goes nowhere.

**Why did a date not change?** The tool only changes values it is sure are real dates. Others are left as they were and counted as "not recognised".

**What about very large files?** The limit is 15 MB and 100,000 rows. Filtering a bigger file into parts first works well.

**Does it change my original file?** No. You download a new file; your original is untouched.
