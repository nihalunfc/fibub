---
name: Mock data maker
num: 3110
shelf: everyday
code: T1091
section: spreadsheets
title: "Mock data generator: fake names, emails, dates and numbers as CSV or JSON"
summary: "Make made-up test data in your browser: pick the columns and row count, get CSV, JSON or SQL, and use a seed so the same rows come back."
status: live
ads: false
order: 3110
icon: table
works: offline
updated: 2026-12-05
related: [table-converter, merge-csv, csv-profiler, uuid-generator, sql-playground]
sources:
  - "All names and values come from short generic lists written for this tool. Emails use example.com (RFC 2606) and phone numbers use the 555-0100 to 555-0199 range set aside for fiction. fibub's own working."
flow:
  - { icon: table, label: "Columns" }
  - { icon: sliders, label: "Rows, seed" }
  - { icon: check, label: "Preview" }
  - { icon: download, label: "Save" }
---

## What it does

When you build a spreadsheet, test a report, fill a database or demonstrate an app, you need rows that look real but are not. This tool makes them for you: names, emails, phone numbers, cities, companies, dates, numbers, yes/no flags, statuses and unique IDs, in the columns you choose and as many rows as you need, up to 10,000. Download them as CSV, JSON or SQL INSERT lines.

All the data is made up from short generic lists written for this tool. Emails end in `example.com`, a domain reserved for examples, and phone numbers use the 555-01xx range kept for fiction, so no real person is matched. A **seed** makes the result repeatable: the same seed with the same settings always gives the same rows, so tests and demos can be rerun. Open the file in a spreadsheet, check it with the [[csv-profiler]], load it in the [[sql-playground]], or convert it with the [[table-converter]].

## How to use it

1. Tick the columns you want and rename the headings if you like.
2. Set the number of rows, the seed, the date range and the number range.
3. Choose the format: **CSV**, **JSON** or **SQL INSERT lines** (with a table name).
4. Check the preview of the first 10 rows, then **Copy all** or **Download file**. **New random seed** gives a different set.

## What each setting does

- **Seed**: any word. Same seed, same data. Change it for a new set.
- **Dates from / to**: every date column falls on or between these days, one of them picked evenly.
- **Numbers from / to**: whole numbers and 2-decimal amounts fall in this range, including both ends.
- **Row number** counts 1, 2, 3 and so on. **Random ID** looks like a version 4 UUID but is made from the seed, so it is not secure; use the [[uuid-generator]] for real identifiers.
- Choosing fewer columns does not change the other columns for the same seed.

## Worked example

With the seed `fibub`, 5 rows, columns id, full name, email, city, date and quantity, dates in 2026 and numbers from 1 to 100, the first row is `1,Yuki Nair,yuki_nair28@example.com,New York,2026-05-13,42`. Running it again gives exactly the same five rows; changing the seed to `x` gives different ones. Each quantity is between 1 and 100 and each date between 2026-01-01 and 2026-12-31.

## FAQs

**Can I use this data in production or for real people?** No, it is for testing and demos. It is made up and does not describe any real person.

**Why do the same names repeat?** The name lists are short (40 first names and 40 last names). For many rows, repeats are expected, and the ID column keeps rows unique.

**Is the data uploaded or stored?** No. It is generated in your browser and nothing is kept.

**Is the random ID safe for passwords or tokens?** No. The seed makes it predictable on purpose.
