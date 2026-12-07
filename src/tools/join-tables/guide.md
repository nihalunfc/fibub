---
name: Join tables
num: 3402
shelf: science
code: T1342
section: data-management
title: "Join tables: VLOOKUP and dplyr joins on a key column (inner, left, right, full, anti, semi)"
summary: "Match two tables on one or more key columns, like VLOOKUP, XLOOKUP or dplyr joins. See which keys found no partner and which are repeated before you download the result. Nothing leaves your browser."
status: live
ads: false
order: 3402
icon: link
works: offline
updated: 2026-12-07
related: [merge-csv, csv-profiler, reshape-data, data-dictionary, missing-data]
sources:
  - "Join types and row counts follow R dplyr: inner_join, left_join, right_join, full_join, anti_join and semi_join. Columns with the same name get the suffixes .x and .y as in dplyr. A blank key never matches, as in Excel."
  - "Tables you open are read on the page only. They are never uploaded or stored."
flow:
  - { icon: file, label: "Open two" }
  - { icon: link, label: "Pick keys" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "Download" }
---

## What it does

Research data often lives in two files: the measurements, and a second sheet with site details, sample IDs or patient codes. A join puts them side by side, row by row, wherever the *key* (the shared ID) matches. It is what VLOOKUP and XLOOKUP do in Excel and what `merge()` does in R and pandas, but you also get a plain report of what did *not* match, which is where most errors hide.

Merging files that share the *same columns* (stacking rows) is a different job: use [[merge-csv]] for that. Check your key column for typos first with the [[csv-profiler]], and reshape either table with [[reshape-data]].

## How to use it

1. **Paste or open** the left table and the right table (CSV, TSV or Excel). The first row must hold column names.
2. **Pick the key column** in each table. The page suggests two columns with the same name. Add up to two extra key pairs when one column is not enough (for example site and year).
3. **Choose the kind of join** and the matching options.
4. **Read the report**, then download CSV or Excel.

## What each setting does

- **Left**: keeps every row of the left table and adds matching columns from the right; no match leaves the right cells empty. This is VLOOKUP.
- **Inner**: only rows whose key is in both tables.
- **Right**: every right row, with left columns added where they match.
- **Full**: every row from both tables.
- **Anti**: left rows that have *no* partner. Handy for finding what is missing from a lookup list.
- **Semi**: left rows that do have a partner, with only left columns, and no row copied twice.
- **Ignore spaces / capitals**: " Ann" and "ann" match.
- **Numbers as numbers**: 7, 7.0 and 007 match. Switch it off when leading zeros matter (postcodes, codes).

## Worked example

The example has five samples on the left (IDs 1 to 5) and five readings on the right: IDs 1, 2, 3, 3 and 9. ID 3 has two readings.

- Left join: 6 rows (1, 2, then 3 twice, and 4 and 5 with empty readings).
- Inner join: 4 rows. Right join: 5 rows. Full join: 7 rows (the left join plus ID 9).
- Anti join: 2 rows (IDs 4 and 5). Semi join: 3 rows (1, 2, 3).

The report lists "4 and 5 have no partner in the right table", "9 has no partner in the left table" and "key 3 is repeated in the right table", which explains why the left join has more rows than the left table.

## FAQs

**What is the many-to-many warning?** The same key appears more than once on both sides, so every pair is produced (2 x 2 = 4 rows). It is usually a sign that a table is not one row per subject; combine or remove the repeats first.

**Why did a row not match although the IDs look the same?** Hidden spaces, capitals or text versus number. Keep the first three options on. Rows with an empty key never match.

**What happens to columns with the same name?** The left one becomes `name.x` and the right one `name.y`. The right key column is dropped, because it equals the left one.

**Is my data uploaded?** No. It works offline once loaded.
