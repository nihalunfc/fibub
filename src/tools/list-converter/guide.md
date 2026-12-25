---
name: List converter
num: 3540
shelf: everyday
code: T1440
section: dev-text
title: "List converter: column to comma list, SQL IN, JSON array, and back"
summary: "Turn a column of values into a comma list, quoted list, SQL IN (...) clause or JSON array, or turn those back into a column. Trim, remove blanks and repeats, sort, add text and count the most frequent items."
status: live
ads: false
order: 3540
icon: table
works: offline
updated: 2026-12-07
related: [sort-lines, csv-to-sql, json-formatter]
sources:
  - "SQL string literals double a single quote inside the text, as in the SQL standard (ISO/IEC 9075) and the PostgreSQL, MySQL and SQL Server manuals (checked 2026-12-07). Check the official source for your database."
  - "JSON arrays follow RFC 8259 (rfc-editor.org, checked 2026-12-07)."
flow:
  - { icon: pencil, label: "Paste" }
  - { icon: sliders, label: "Tidy" }
  - { icon: convert, label: "Format" }
  - { icon: copy, label: "Copy" }
---

## What it does

A very common small job: you have a column of values from a spreadsheet, and you need them as a comma list for an email, a quoted list for code, a SQL IN clause for a query or a JSON array for a config file. Or you have one of those and want it back as a column. The list converter does both directions on one page and updates as you type.

Before converting it can tidy the list: trim spaces, remove blank lines and repeats, sort, and add text before or after each item. It can break a long list into rows of N items, and it has a counting mode that shows the most frequent items first. If you only need to sort or clean lines, try [[sort-lines]]. For whole tables, see [[csv-to-sql]] and [[json-formatter]].

## How to use it

1. Paste your list. Leave "It is separated by" on "Work it out" unless the guess is wrong.
2. Tick the tidy options you need.
3. Choose the output format and, if you like, the separator and a line break after every N items.
4. Copy the result.

## What each setting does

- **Work it out**: reads a JSON array, a SQL list in brackets, a column or a comma list. Quoted items such as "Smith, Ann" stay in one piece.
- **Remove repeats / Ignore capitals**: keep the first of each item; with the second box ticked, Apple and apple count as the same.
- **Sort**: A to Z, Z to A, smallest number first, or shortest first.
- **Add before / after**: put text on every item, for example a prefix like "ID-".
- **Quoted list**: single or double quotes with your separator. **SQL** always uses single quotes and doubles any quote inside an item.
- **Leave numbers without quotes**: 10 stays 10 in SQL and JSON.
- **Count instead**: lists each different item with how many times it appears, most frequent first.

## Worked example

Paste five lines: b, " a " (with spaces), a blank line, b, and it's. By default the result is the comma list b, a, b, it's. Tick Remove repeats to get b, a, it's. Choose SQL and you get IN ('b', 'a', 'it''s'); choose JSON and you get ["b","a","it's"]. Paste the SQL version back, choose One per line, and the column returns.

## FAQs

**Is my list uploaded?** No. It is converted in your browser and never leaves your device.

**Will this protect against SQL injection?** The quotes are doubled for you, but the best protection is a parameterised query in your own code. Use this for one-off queries and quick checks.

**Why did my numbers get quotes?** Tick "Leave numbers without quotes". Without it every item is treated as text.

**How many items can it handle?** Tens of thousands are fine on most devices.
