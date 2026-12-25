---
name: CSV to SQL
num: 3150
shelf: everyday
code: T1131
section: spreadsheets
title: "CSV to SQL: turn a CSV file into CREATE TABLE and INSERT statements"
summary: "Paste a CSV or TSV, or choose a file, and get a CREATE TABLE with guessed column types plus INSERT statements for SQLite, PostgreSQL, MySQL or SQL Server. Pick the table name and batch size, then copy or download a .sql file. Your file never leaves your browser."
status: live
ads: false
order: 3150
icon: sliders
works: offline
updated: 2026-12-05
related: [sql-playground, csv-profiler, merge-csv, mock-data-maker]
sources:
  - "fibub's own CSV reader (quoted cells, doubled quotes, line breaks inside quotes, byte-order mark) and writer. Type names follow each database's documentation: SQLite type affinity, PostgreSQL data types, MySQL and SQL Server data types (checked 2026-12-05). SQL Server allows up to 1,000 rows in one VALUES list. The guessed types are a starting point, so check them before running the SQL."
flow:
  - { icon: file, label: "Add CSV" }
  - { icon: sliders, label: "Choose" }
  - { icon: check, label: "Types" }
  - { icon: download, label: "Get .sql" }
---

## What it does

Moving a spreadsheet into a database usually means writing a CREATE TABLE and a long list of INSERT lines by hand. This tool does both. It reads your CSV (or tab-separated text), guesses a type for each column, and writes the SQL for **SQLite, PostgreSQL, MySQL or MariaDB, or SQL Server**, with the right quotes around names and the right type names for that database.

The file is read on your device and nothing is uploaded. Before you load data, look at it with [[csv-profiler]]; to try the SQL straight away, paste it into [[sql-playground]]; and to tidy the result, use [[sql-formatter]].

## How to use it

1. Paste your CSV, or choose a file. A small example is already loaded.
2. Pick the database, type the table name and say whether the first row is a header.
3. Check the **Columns found** table. If a type looks wrong, the data probably has a stray value in that column.
4. Press **Copy SQL** or **Download .sql**.

## What each option does

- **Cells are separated by**: the tool guesses comma, tab, semicolon or bar. Change it if the columns look wrong.
- **Rows per INSERT**: how many rows go into one INSERT. Bigger batches load faster. SQL Server allows at most 1,000.
- **Write CREATE TABLE** and **Add DROP TABLE IF EXISTS**: the second is handy for repeat runs, but it deletes an existing table of that name when you run it.
- **Empty cells become NULL**: untick it to keep empty text as an empty string.
- **Lower-case column names**: names are also cleaned so spaces and symbols become underscores.

## Worked example

The example has three rows and the columns id, name, price, joined and active. For PostgreSQL the types are INTEGER, TEXT, DOUBLE PRECISION, DATE and BOOLEAN. The apostrophe in O'Neil is written as `'O''Neil'`, and all three rows go into one INSERT (3 rows, 1 statement, 318 characters of SQL). With 2 rows per INSERT there would be 2 statements.

## FAQs

**How are types guessed?** Every value in a column is checked. All whole numbers give INTEGER (BIGINT if large), decimals give a decimal type, true or false give a boolean, ISO dates (2026-03-01) give a date, and anything else is text. A number with a leading zero, like 00123, stays text so the zero is not lost.

**Is money stored correctly?** Decimals are written as floating-point numbers, which can round in the last digits. For money, change the type to DECIMAL(12,2) yourself.

**What about quotes and special characters?** Apostrophes are doubled, and for MySQL backslashes are escaped. Text with accents is written as N'...' for SQL Server.

**Does it run the SQL?** No. It only writes it. Run it in your own database, or in [[sql-playground]].
