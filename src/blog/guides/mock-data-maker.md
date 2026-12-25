---
title: "Why test with fake data, and what a random seed does"
summary: "Why made-up rows are safer than real ones for testing, how a seed makes random data repeat, and why fake names start repeating sooner than you expect."
tools: [mock-data-maker, csv-profiler, sql-playground, table-converter]
updated: 2026-12-06
sources:
  - "All names and values come from short generic lists written for this tool. Emails use example.com (RFC 2606) and phone numbers use the 555-0100 to 555-0199 range set aside for fiction. fibub's own working."
  - "The chance of a repeated name is the standard birthday-problem arithmetic, no outside rates."
---

Anyone who builds a spreadsheet, a report, a database or an app needs rows to try it on before the real ones arrive. This article explains why those rows should be made up, what a seed does, and why fake names repeat sooner than you expect. Once you have a file, look at its columns with the [[csv-profiler]], run queries on it in the [[sql-playground]], or turn it into another format with the [[table-converter]].

## What it is

**Mock data** (also called fake, dummy or synthetic test data) is a table that looks like real records but describes nobody. It has the right shape, so it tests your formulas, filters and charts the way real data would, without the risk.

Why not copy a slice of the real customer list? Because every copy on a laptop, in a demo or in a bug report can leak, and privacy laws treat it as personal data wherever it ends up. Made-up rows can be emailed or projected in a classroom without a second thought.

Two details keep it from touching anyone real: **example.com** is reserved for examples (RFC 2606), so mail to it reaches nobody, and **555-0100 to 555-0199** are North American phone numbers set aside for fiction.

**A seed** is the starting value for the random number generator. A computer's "random" numbers come from a formula: the same starting value gives the same sequence every time. The tool turns your seed word into a number and fills every column from that sequence, so a colleague who types the same seed and settings gets your rows exactly, and a test that failed yesterday can be rerun on identical data.

**Repeats come early.** With 40 first names and 40 last names there are 40 × 40 = 1,600 possible full names. That sounds like plenty, but it is the birthday problem again: the chance that some pair of rows shares a name passes 50% at only 48 rows. The general rule is that repeats become likely once the row count nears the square root of the number of choices.

## How to use it

1. Open the [[mock-data-maker|fake data generator]] and tick the columns you need, such as row number, full name, email and date. Rename any heading to match your own table.
2. Type how many rows you want, from 1 to 10,000.
3. Pick a seed word you will remember, or press **New random seed** for a fresh set.
4. Set date and number ranges that look like your real data, choose CSV, JSON or SQL INSERT lines (give a table name for SQL), check the preview, then **Copy all** or **Download file**.

## A worked example

A teacher wants a small class list for a spreadsheet lesson in September 2026. Settings: seed `class-demo`, 3 rows, dates from 2026-09-01 to 2026-09-30, numbers from 10 to 50, all columns ticked.

- Row 1 is **Hugo Reyes**, hugoreyes27@example.com, phone 555-0144, Leeds, UK, date 2026-09-19, quantity 33, amount 31.55.
- Row 2 is **Felix Turner**, felix.turner66@example.com, Calgary, Canada, date 2026-09-21, quantity 27.
- Row 3 is **Felix Turner** again, but felix.turner40@example.com in Vancouver, date 2026-09-10, quantity 11.

The same name twice in three rows looks like a fault, but it shows the class why a database uses a row ID, not a name, to tell people apart. Unticking all columns but row number, full name and email keeps the same names and emails, because each row draws its values in the same order whatever is shown. As SQL, row 1 becomes `INSERT INTO people ("id", "full_name", "email") VALUES (1, 'Hugo Reyes', 'hugoreyes27@example.com');`.

## Checked with the tools

The rows above were made in Node with the tool's own `generate()` and `toSql()` from `src/lib/dev/mock.ts`, with the same settings. The chart uses the same function to make 4,000 rows with the seed `fibub` and counts the different full names in the first 100, 200, ... 4,000 rows. It sets them beside the number expected if each row picked one of the 1,600 names at random: 1,600 × (1 − (1 − 1/1,600)^N).

<!-- fig:names -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With 40 first and 40 last names, 770 of 1,000 rows have different full names and 1466 of 4,000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Distinct full names as the row count grows (seed fibub)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Distinct full names as the row count grows (seed fibub)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="192.6" y2="192.6" style="stroke:var(--line)"/><text x="52" y="196.6" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="133.2" y2="133.2" style="stroke:var(--line)"/><text x="52" y="137.2" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="73.8" y2="73.8" style="stroke:var(--line)"/><text x="52" y="77.8" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">3e+3</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Rows made</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Different full names</text><line x1="58" x2="546" y1="61.9" y2="61.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="56.9" text-anchor="end" style="fill:var(--muted)">1,600 possible names</text><circle cx="58" cy="252" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="70.2" cy="240.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="82.4" cy="229.8" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="94.6" cy="219.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="209.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="119" cy="200.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="131.2" cy="191.6" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="143.4" cy="182.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="175.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="167.8" cy="167.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="160.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="192.2" cy="155.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="149.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="216.6" cy="144.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="228.8" cy="139" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="133.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="129.8" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="265.4" cy="125" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="277.6" cy="121.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="289.8" cy="116.8" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="113.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="314.2" cy="111" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="326.4" cy="107.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="338.6" cy="104.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="101.2" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="98.8" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="375.2" cy="96.6" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="387.4" cy="95" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="93.6" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="411.8" cy="91.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="89.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="436.2" cy="88.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="87.7" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="460.6" cy="86.4" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="472.8" cy="85.2" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="84.1" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="82.6" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="509.4" cy="81.5" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="521.6" cy="80.3" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="533.8" cy="78.9" r="2.6" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="77.8" r="2.6" style="fill:var(--c-blog);opacity:1"/><path d="M58 252L70.2 240.5L82.4 229.6L94.6 219.5L106.8 209.9L119 201L131.2 192.5L143.4 184.6L155.6 177.2L167.8 170.2L180 163.6L192.2 157.5L204.4 151.7L216.6 146.2L228.8 141.1L241 136.3L253.2 131.8L265.4 127.6L277.6 123.6L289.8 119.8L302 116.3L314.2 113L326.4 109.9L338.6 107L350.8 104.3L363 101.7L375.2 99.3L387.4 97L399.6 94.9L411.8 92.9L424 91L436.2 89.3L448.4 87.6L460.6 86L472.8 84.6L485 83.2L497.2 81.9L509.4 80.7L521.6 79.6L533.8 78.5L546 77.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Tool output</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">Expected for 1,600 names</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Distinct full names in the first N rows made with the seed fibub (dots), against the number expected when every row picks one of 1,600 names at random (dashed). Worked out with the tool's own generate() function.</figcaption></figure>
<!-- /fig:names -->

The tool's counts sit on the expected curve: about 97 different names in 100 rows, 770 in 1,000 and 1,166 in 2,000. Emails repeat far less, because each adds a two-digit number and a choice of dot, underscore or nothing, but with the seed `fibub` 3 of the first 1,000 emails are still duplicates.

## Where it is used

- **Spreadsheet training.** A class practises sorting, pivot tables and charts with nobody's data on screen.
- **Software testing.** A test database checks that pages and exports cope with hundreds of rows and dates at the edges of a range.
- **Report design.** Analysts build a dashboard before the real feed is ready.
- **Bug reports.** A seed and settings reproduce the exact table a problem happened on.

## Common mistakes

- **Using email or name as a unique key.** As the chart shows, both repeat. Use the row number or the random ID column as the key.
- **Treating the random ID as secure.** It is built from the seed, so anyone with the seed can make it again. For real identifiers use the [[uuid-generator]].
- **Forgetting the seed.** If you need the same rows next week, write the seed and settings down next to the file.
- **Ranges that do not match reality.** Quantities of 1 to 100 in a table of house prices hide problems.

## Questions people ask

**Is fake data the same as anonymised data?** No. Anonymised data starts from real records, and done badly it can be traced back. Mock data never had a real person in it.

**Why do two seeds that look alike give completely different rows?** The seed is scrambled into a number by a hash, so changing one letter changes the whole sequence.
