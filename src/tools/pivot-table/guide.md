---
name: Pivot table
num: 3710
shelf: documents
code: T1580
section: doc-checks
title: "Pivot table: summarise a CSV or Excel file online"
summary: "Open a CSV or Excel file and turn it into a pivot table: group by rows and columns, then count, sum, average, find min or max, with filters, sorting, totals and a bar chart. Download as CSV or copy into Excel."
status: live
ads: false
order: 3710
icon: table
works: offline
updated: 2026-12-08
related: [csv-profiler, data-cleaner, plot-maker]
sources:
  - "Aggregate definitions (count, sum, arithmetic mean, minimum, maximum, distinct count) are the standard ones used by spreadsheet pivot tables. Grand totals and averages are worked out from the underlying rows, not from the averages shown."
  - "CSV format: RFC 4180, Common Format and MIME Type for CSV Files (rfc-editor.org/rfc/rfc4180), checked 2026-12-07. Excel files: Office Open XML .xlsx, ECMA-376, checked 2026-12-07."
flow:
  - { icon: file, label: "Open data" }
  - { icon: sliders, label: "Build" }
  - { icon: chart, label: "See" }
  - { icon: download, label: "Export" }
---

## What it does

A pivot table turns a long list into a short summary: total sales by region, number of orders per month, average mark per class. You choose what goes down the side, what goes across the top, and what to calculate, and the table is built straight away. No formulas, no spreadsheet program needed, and nothing leaves your device.

You can open CSV, TSV or Excel .xlsx files (pick the sheet if there are several), filter out rows you do not want, sort the result, add grand totals, show numbers as a percent of the total, and draw a quick bar chart. To see what is in a file first, use [[csv-profiler]]; to fix messy values before pivoting, use [[data-cleaner]]; for a proper chart afterwards, try [[plot-maker]].

## How to use it

1. Open your file, or press "Try an example". The first row must hold the column names.
2. Pick the Rows field (what to group by). Add a second row field or a Columns field if you want a finer breakdown.
3. Pick the Value field and what to Calculate: count, sum, average, minimum, maximum or distinct count. You can add a second value.
4. Add filters if needed, choose a sort order, and tick Grand totals or Bar chart.
5. Press Download CSV, or Copy for Excel and paste straight into a spreadsheet.

## What each setting does

- **Rows and Then by**: one line per different value (or pair of values).
- **Columns**: spreads a field across the top, for example one column per product.
- **Count of rows**: how many rows fall in each group. Other options use the Value field.
- **Sum, Average, Minimum, Maximum**: use only cells that are numbers. Commas, currency signs and % are accepted; text cells are skipped and the tool tells you how many.
- **Distinct count**: how many different non-empty values there are, such as how many customers.
- **Filters**: keep only rows where a column is, or is not, a value. Capital letters do not matter.
- **Percent of grand total**: each number as a share of the overall total. It works for count and sum.
- **Sort**: by name, or by the first value's row total.

## Worked example

The example has eight sales rows. Group by Region and sum Sales: East 340, North 350.5, South 550, West 200, grand total 1,440.5. Switch to Count and the grand total is 8. Spread Product across the top and South shows Bag 300, Book empty, Pen 250 (total 550). Show percent of total and South is 38.2%. Filter to Product is Pen and the grand total becomes 390.

## FAQs

**Why is a cell empty?** There are no rows for that pair of values, or none of them held a number.

**Is the average of the totals the same as the overall average?** No, and this tool does not do that. Totals and grand totals are worked out from all the underlying rows.

**Does it handle dates?** Dates are grouped as the text they appear as. Clean them to one format first with [[data-cleaner]], or group by a month column.

**Are blank cells grouped?** Yes, as "(blank)".

**Is my file uploaded?** No. Everything runs in your browser.
