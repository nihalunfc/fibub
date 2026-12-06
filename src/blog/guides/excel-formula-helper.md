---
title: "VLOOKUP, XLOOKUP or INDEX and MATCH: how spreadsheet lookups and conditions work"
seoTitle: "VLOOKUP vs XLOOKUP vs INDEX MATCH, explained"
summary: "Why VLOOKUP breaks when columns move, what XLOOKUP fixes, how SUMIFS reads a condition like >=100, and why IFS is easier to read than nested IF."
tools: [excel-formula-helper, csv-profiler, sql-playground, merge-csv]
updated: 2026-12-06
sources:
  - "Microsoft Support function reference for VLOOKUP, XLOOKUP, INDEX, MATCH, SUMIFS, COUNTIFS, IF and IFS (support.microsoft.com, checked 2026-12-05). Argument names follow those pages."
  - "Google Docs Editors Help function list (support.google.com/docs): the same functions, including XLOOKUP and IFS, work in Google Sheets with the same arguments."
---

Most spreadsheet trouble comes from a handful of functions: one that finds a value in a table, one that adds up rows that meet a rule, and one that picks a label from a score. This article explains how those formulas think, for anyone who inherited a sheet full of lookups. To look over a file before you write formulas, open it in the [[csv-profiler]]; when two big tables need joining, [[merge-csv]] or the [[sql-playground]] can do it without a single formula.

## What it is

**A lookup** answers "find this key, give me something from the same row". Three ways to write it are common.

- **VLOOKUP(lookup_value, table_array, col_index_num, range_lookup)** searches only the **first column** of a block and returns the column you name by number. Insert a column inside the block and column 3 silently means something else, and it cannot look left of the key.
- **INDEX(return_range, MATCH(lookup_value, lookup_range, 0))** splits the job in two. MATCH finds the **position** of the key (say, row 17 of the range); INDEX returns the 17th item of another range. Because the two ranges are separate, the answer column can sit anywhere, and inserting columns does not break it.
- **XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode])** is the modern version of the same idea, in Excel 2021 and Microsoft 365 and in Google Sheets. It matches exactly unless told otherwise and has a built-in message for "not found".

The last argument of each lookup decides **exact or approximate** matching. Approximate mode (TRUE in VLOOKUP, 1 in MATCH) returns the largest value that is not bigger than the key, which is right for tax bands or price breaks but only if the list is sorted.

**A condition function** answers "add up, or count, the rows where these things are true". SUMIFS takes the column to add, then pairs of (range to test, rule). Every pair must hold for a row to count, so the pairs act as AND. A rule is text: `"North"`, `">=100"`, or `">="&G1` when the limit sits in a cell. That last form is the one people get wrong, because `">=G1"` compares with the letters G1, not with the cell.

**IF and IFS** choose an answer from a test. IFS checks its tests in order and stops at the first true one, so the order of grade bands matters. `TRUE` as the last test is a catch-all.

## How to use it

1. Open the [[excel-formula-helper|formula builder]] and press the button for the formula you need.
2. Fill in the boxes with your own cell addresses. Words such as North are put in quotes for you; rules such as `>=G1` are split correctly.
3. Pick **Exact match** unless your search column is sorted and you really want the nearest value.
4. Read the plain sentence under the formula and the table of parts. If the sentence is not what you meant, fix a box.
5. Choose the **Separator** your copy of Excel uses: semicolons in many European settings.
6. Copy the Excel, older-Excel or Google Sheets version and paste it into your sheet.

## A worked example

A small shop keeps product codes in column J, names in K and prices in L, rows 2 to 300. The code to find is in A2.

- **Find the price with XLOOKUP:** the helper gives `=XLOOKUP(A2,$J$2:$J$300,$L$2:$L$300,"No such code")`. For Excel 2016 it also gives `=IFERROR(INDEX($L$2:$L$300,MATCH(A2,$J$2:$J$300,0)),"No such code")`, which does the same job.
- **The VLOOKUP version** is `=VLOOKUP(A2,$J$2:$L$300,3,FALSE)`: the block starts at J, so price is the 3rd column.
- **Add up sales:** sales amounts in E, regions in B, quantities in D, rows 2 to 400, and a minimum quantity typed in G1. The helper writes `=SUMIFS($E$2:$E$400,$B$2:$B$400,"West",$D$2:$D$400,">="&G1)`. Change G1 and the total follows.
- **Count the same rows with semicolons:** `=COUNTIFS($B$2:$B$400;"West";$D$2:$D$400;">="&G1)`.
- **Grade a mark in C2:** 85 or more is Distinction, 65 Merit, 50 Pass, anything else Fail. IFS gives `=IFS(C2>=85,"Distinction",C2>=65,"Merit",C2>=50,"Pass",TRUE,"Fail")` (67 characters); the nested IF for older Excel is `=IF(C2>=85,"Distinction",IF(C2>=65,"Merit",IF(C2>=50,"Pass","Fail")))` (69 characters, three pairs of brackets to close).

## Checked with the tools

Every formula above was produced in Node by the helper's own `build()` function (`src/lib/web/excel.ts`), with the same boxes filled in as listed, and copied here exactly. The chart builds the grading formula with one, two and three tests and counts its opening brackets.

<!-- fig:brackets -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 258" role="img" aria-label="IFS keeps one pair of brackets however many tests it has; the nested IF version adds a pair for every test, 1, 2 then 3." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Brackets to balance as grade bands are added</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Brackets to balance as grade bands are added</text><line x1="58" x2="546" y1="212" y2="212" style="stroke:var(--line)"/><text x="52" y="216" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="171.5" y2="171.5" style="stroke:var(--line)"/><text x="52" y="175.5" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="131" y2="131" style="stroke:var(--line)"/><text x="52" y="135" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="90.5" y2="90.5" style="stroke:var(--line)"/><text x="52" y="94.5" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="58" y1="212" y2="216" style="stroke:var(--muted)"/><text x="58" y="229" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="212" y2="216" style="stroke:var(--muted)"/><text x="302" y="229" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="546" x2="546" y1="212" y2="216" style="stroke:var(--muted)"/><text x="546" y="229" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="212" y2="212" style="stroke:var(--muted)"/><text x="302" y="250" text-anchor="middle" style="fill:var(--ink)">Number of tests</text><text transform="translate(14 131) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Opening brackets</text><path d="M58 171.5L302 171.5L546 171.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 171.5L302 131L546 90.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">IFS</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="121.6" y="40" style="fill:var(--muted)">Nested IF (older Excel)</text><text class="fibub-mark" x="546" y="250" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The grading formula built by the Excel formula helper with 1, 2 and 3 tests. IFS stays at one pair of brackets; the older nested IF needs one more pair per test, which is where most "missing bracket" errors come from.</figcaption></figure>
<!-- /fig:brackets -->

The length barely changes (67 against 69 characters), but each extra test in the old style opens another bracket to close at the end.

## Where it is used

- **Finance and sales:** pulling a price or a rate into an invoice line, and adding sales by region and month with SUMIFS.
- **HR and school offices:** turning scores into grades or bands with IFS, and counting staff or students who meet two rules with COUNTIFS.
- **Data clean-up:** checking which IDs in one list are missing from another with a lookup and an "if not found" message.

## Common mistakes

- **Approximate match on an unsorted list.** Leaving VLOOKUP's last argument out means TRUE. Always write FALSE (or 0 in MATCH) for names and codes.
- **Ranges that slide when copied.** Without `$` signs, `F2:H100` becomes `F3:H101` one row down. Lock table ranges.
- **Comparing with a cell inside quotes.** `">=G1"` looks for text. Use `">="&G1`.
- **Bands in the wrong order.** IFS stops at the first true test, so `C2>=50` before `C2>=85` makes everyone a Pass. Put the highest band first.

## Questions people ask

**Is INDEX and MATCH faster than VLOOKUP?** On normal sheets the difference is too small to notice. The real gain is that it does not break when columns are inserted.

**Can SUMIFS use OR instead of AND?** Not inside one formula. Add two SUMIFS together, one for each choice, as long as the choices cannot both be true for one row.

**Why does XLOOKUP show #NAME?** Your Excel is older than 2021 and does not know the function. Use the older-Excel version the helper gives.

