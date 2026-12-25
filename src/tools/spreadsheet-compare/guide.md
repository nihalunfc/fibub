---
name: Spreadsheet compare
num: 3709
shelf: documents
code: T1579
section: doc-checks
title: "Spreadsheet compare: find the differences between two CSV or Excel files"
summary: "Open two CSV or Excel files, pick a key column, and see added rows, removed rows and changed cells with old and new values side by side. Download the differences as a CSV."
status: live
ads: false
order: 3709
icon: table
works: offline
updated: 2026-12-08
related: [compare-documents, data-cleaner, merge-csv]
sources:
  - "CSV format: RFC 4180, Common Format and MIME Type for CSV Files (rfc-editor.org/rfc/rfc4180), checked 2026-12-07. Cells with commas, quotes or new lines are quoted in the download."
  - "Excel files: the Office Open XML spreadsheet format (.xlsx), ECMA-376 (ecma-international.org), checked 2026-12-07. Only the stored values are read, not formulas."
flow:
  - { icon: file, label: "Open two" }
  - { icon: sliders, label: "Pick key" }
  - { icon: check, label: "Compare" }
  - { icon: download, label: "Download" }
---

## What it does

You have two versions of a spreadsheet, last month's price list and this month's, or an export from two systems, and you need to know exactly what is different. Looking by eye misses things. This tool reads both files, lines up the rows using a key column such as an ID or email address, and lists every row that was added, every row that was removed, and every cell whose value changed, with the old value crossed out beside the new one.

It also tells you which columns exist in only one file, so a renamed or missing column is obvious straight away. Everything is worked out on this page. Your files are never uploaded. For comparing plain text such as contracts, use [[compare-documents]]; to tidy a file before comparing, try [[data-cleaner]] or [[merge-csv]].

## How to use it

1. Open the first file (A), then the second file (B). CSV, TSV, TXT and Excel .xlsx work. If an Excel file has several sheets, pick the sheet from the drop-down.
2. Choose how to match rows. Usually this is a key column: tick the column that identifies a row, such as an order number. Tick two columns if one is not enough, for example first name and last name.
3. Read the counts, then the table of differences. Use the filter to show only changed cells, added rows or removed rows, or type a word to find one value.
4. Press Download diff CSV to keep the list, or Copy summary to paste the counts into an email.

## What each setting does

- **Match rows by a key column**: row 5 in one file may be row 9 in the other, so rows with the same key are compared with each other.
- **Match rows by row position**: row 2 is compared with row 2, row 3 with row 3. Use it when the files have no ID and have not been re-sorted. Extra rows at the end count as added or removed.
- **Ignore capital letters**: "Pen" and "pen" count as the same.
- **Ignore spaces at the ends of cells**: " Pen" and "Pen" count as the same. On by default, because stray spaces are common in exports.
- **Numbers**: 10 and 10.0 are treated as equal.

## Worked example

File A has three items: 1 Pen (qty 10), 2 Book (qty 5), 3 Bag (qty 2). File B has 1 Pen (qty 10), 2 Book (qty 7), 4 Cup (qty 1). With id as the key, the tool shows 1 unchanged row, 1 changed cell (Book quantity 5 changed to 7), 1 removed row (id 3, Bag) and 1 added row (id 4, Cup). Press "Try an example" to see it.

## FAQs

**Do the columns have to be in the same order?** No. Columns are matched by name, ignoring capitals and spaces around the name, so a different order does not matter.

**What if two rows have the same key?** They are matched in the order they appear, and the tool tells you that keys repeat so you can check. Adding a second key column often fixes it.

**Does it compare formulas or formatting?** No. It compares the values stored in the cells. Colours, fonts and formulas are ignored, and a formula is compared by its last calculated value.

**Is there a size limit?** Files up to 15 MB, 100 columns and 100,000 rows each. The table shows the first 200 differences and the download has all of them.

**Are my files uploaded?** No. They are read in your browser and nothing leaves your device.
