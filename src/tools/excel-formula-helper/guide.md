---
name: Excel formula
num: 3116
shelf: everyday
code: T1097
section: spreadsheets
title: "Excel formula helper: build VLOOKUP, XLOOKUP, SUMIFS, COUNTIFS and IF step by step"
summary: "Build VLOOKUP, XLOOKUP, INDEX and MATCH, SUMIFS, COUNTIFS, IF and IFS formulas from plain choices. Each part is explained, with versions for Excel, older Excel and Google Sheets."
status: live
ads: true
order: 3116
icon: calculator
works: offline
updated: 2026-12-05
related: [csv-profiler, sql-playground, merge-csv]
sources:
  - "Microsoft Support function reference for VLOOKUP, XLOOKUP, INDEX, MATCH, SUMIFS, COUNTIFS, IF and IFS (support.microsoft.com, checked 2026-12-05). Argument names follow those pages."
  - "Google Docs Editors Help function list (support.google.com/docs): the same functions, including XLOOKUP and IFS, work in Google Sheets with the same arguments."
flow:
  - { icon: table, label: "Pick" }
  - { icon: pencil, label: "Fill in" }
  - { icon: eye, label: "Read" }
  - { icon: copy, label: "Copy" }
---

## What it does

This helper writes spreadsheet formulas for you. Pick the kind you need, fill in plain boxes (the cell to look up, the table to search, the column to return) and it builds the formula, shows each part with a one-line meaning, and gives you a copy button. XLOOKUP and IFS also get an older-Excel version that works in Excel 2016 and before.

Everything stays in your browser; your cell addresses and words are never sent anywhere. To look at the data first, try [[csv-profiler]]; to join big tables, [[sql-playground]] or [[merge-csv]] can do it without formulas.

## How to use it

1. Choose the formula: VLOOKUP, XLOOKUP, INDEX and MATCH, SUMIFS, COUNTIFS, IF or IFS.
2. Fill in the boxes. Cell addresses, ranges, numbers and words all work; words are put in quotes for you.
3. Read the plain sentence and the table of parts to check it says what you meant.
4. Copy the Excel or Google Sheets version and paste it into a cell.

## What each setting does

- **Look up this value**: the thing to find, usually a cell such as A2.
- **Table and column number (VLOOKUP)**: the first column of the table is searched; the number says which column to return.
- **Match type**: exact match is right for names and codes. The closest-value options need a sorted list.
- **Conditions (SUMIFS, COUNTIFS)**: a word, a number, a cell, or a comparison such as `>=100` or `>=F1`.
- **Separator**: some regional settings use semicolons between parts instead of commas.

## Worked example

With a lookup in A2, a table in `$F$2:$H$100` and the price in the third column, the formula is `=VLOOKUP(A2,$F$2:$H$100,3,FALSE)`. To add up sales in column D where the region in column B is North and the amount in C is at least 100: `=SUMIFS($D$2:$D$500,$B$2:$B$500,"North",$C$2:$C$500,">=100")`.

## FAQs

**Why the dollar signs?** They lock the range, so it stays the same when you copy the formula down.

**VLOOKUP or XLOOKUP?** XLOOKUP can look left, defaults to exact match and has a not-found message built in. Use VLOOKUP or INDEX and MATCH only if your Excel is older than 2021.

**Why #N/A?** The value was not found; check for extra spaces and that numbers are not stored as text.
