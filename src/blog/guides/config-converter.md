---
title: "JSON, YAML, TOML and XML compared: what changes when you convert"
seoTitle: "JSON vs YAML vs TOML vs XML: what changes in a conversion"
summary: "Why the same settings look so different in JSON, YAML, TOML, XML and CSV, what survives a conversion and what does not, and the traps with numbers and lists."
tools: [config-converter, json-formatter, xml-formatter, table-converter]
updated: 2026-12-06
sources:
  - "Formats follow JSON (RFC 8259), TOML 1.0 (toml.io), YAML 1.2 common subset and XML 1.0 (W3C); fibub's own small readers and writers."
---

Settings files and data exports come in five common text formats, and sooner or later a project asks you to move from one to another: a Docker file wants YAML, a Python project wants TOML, an old system sends XML. This article explains what each format is good at, what a conversion keeps and what it quietly changes, so you can trust the result of the converter. Before converting, check a broken file with the [[json-formatter]] or read an XML tree with the [[xml-formatter]]; when the data is really a table, the [[table-converter]] is the better next step.

## What it is

All five formats store the same few things: **maps** (named keys with values), **lists** (values in order), and **plain values** (text, numbers, true or false, and sometimes "nothing", called null). A converter reads your text into that shared shape, then writes the shape out in the new format.

- **JSON** is strict: every key and every piece of text is in double quotes, and braces and brackets mark maps and lists.
- **YAML** uses indentation instead of brackets, so it is short and easy for people to read. The cost is that spacing matters, and an unquoted value is guessed: `3` is a number, `"3"` is text.
- **TOML** looks like an old-style settings file: `key = value` lines under `[table]` headings, and `[[name]]` for each item in a list of tables. It has no null, and the top level must be a map.
- **XML** wraps every value in an opening and a closing tag. It also has attributes (`<item id="7">`), which have no twin in the other formats, so the converter writes them as keys starting with `@`.
- **CSV** is a grid: one row per record, one column per key. It can hold a list of flat records and little else, so nested keys are joined with dots (`db.host`).

## How to use it

1. Paste the file you have into the big box. The tool works as you type.
2. Leave **From** on "Detect it", or pick the format if the guess is wrong (for example a one-line file).
3. Choose the format you need under **To** and read the result. The line above it says what was read and how many lines came out.
4. Read the notes under the result: they tell you what changed, such as nulls written as empty text for TOML.
5. Press **Swap From and To** to convert the result back and compare it with your original.
6. Use **Copy result** or **Download file** when it looks right.

## A worked example

Take a small settings file for a web shop (our own made-up example): a name `shop-api`, version `3`, `debug` set to false, a database block with host `db.local`, port `5432` and pool `10`, and two workers, `web` with a count of 4 and `jobs` with a count of 2.

| Written as | Lines | Characters |
|---|---|---|
| JSON (2-space indent) | 20 | 252 |
| YAML | 12 | 147 |
| TOML | 16 | 162 |
| XML | 19 | 341 |

YAML is the shortest because indentation does the work that braces and quotes do in JSON. TOML puts the database under a `[db]` heading and each worker under its own `[[workers]]` heading. XML is the longest because every key is written twice, once to open and once to close, and the whole file gets a `<root>` wrapper because XML allows only one top element.

Converting the YAML back to JSON, and the TOML back to JSON, gives exactly the same data as the start. Written as CSV, the file becomes one header row and one data row, with the two workers squeezed into a single cell as JSON text, which is a sign that CSV is the wrong home for this file.

## Checked with the tools

The table and the chart were made by running the converter's own writers (`dumpAs` and `parseAs` in `src/lib/dev/config.ts`) in Node with the script `scripts/blog-figures/config-converter-guide.mjs`. It also checked that YAML and TOML both convert back to the identical data. The chart grows the workers list from 1 to 20 and counts the characters each format needs.

<!-- fig:sizes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="File size against list length: at 20 workers YAML is 743 characters, TOML 920, JSON 1280 and XML 1657." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same settings, written in four formats</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same settings, written in four formats</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="160.7" x2="160.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="160.7" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="289.2" x2="289.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="289.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="417.6" x2="417.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="417.6" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Workers in the list</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters in the file</text><path d="M58 229L83.7 222.7L109.4 216.4L135.1 210.1L160.7 203.9L186.4 197.6L212.1 191.3L237.8 185L263.5 178.7L289.2 172.3L314.8 165.9L340.5 159.5L366.2 153.1L391.9 146.7L417.6 140.3L443.3 133.9L468.9 127.5L494.6 121.1L520.3 114.8L546 108.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 238.1L83.7 234.5L109.4 230.9L135.1 227.3L160.7 223.7L186.4 220.1L212.1 216.5L237.8 212.9L263.5 209.4L289.2 205.7L314.8 201.9L340.5 198.2L366.2 194.5L391.9 190.8L417.6 187.1L443.3 183.4L468.9 179.7L494.6 176L520.3 172.3L546 168.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 237.4L83.7 232.8L109.4 228.2L135.1 223.6L160.7 219L186.4 214.4L212.1 209.8L237.8 205.2L263.5 200.6L289.2 195.9L314.8 191.2L340.5 186.5L366.2 181.7L391.9 177L417.6 172.3L443.3 167.6L468.9 162.9L494.6 158.2L520.3 153.5L546 148.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 220.8L83.7 212.7L109.4 204.6L135.1 196.6L160.7 188.5L186.4 180.4L212.1 172.3L237.8 164.2L263.5 156.2L289.2 148L314.8 139.8L340.5 131.6L366.2 123.4L391.9 115.2L417.6 107L443.3 98.8L468.9 90.6L494.6 82.4L520.3 74.2L546 66" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">JSON</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">YAML</text><line x1="167.6" x2="179.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="183.6" y="40" style="fill:var(--muted)">TOML</text><line x1="222.4" x2="234.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="238.4" y="40" style="fill:var(--muted)">XML</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The example settings with 1 to 20 workers, written by the converter's own code. Indentation-based YAML stays smallest; XML repeats every key in a closing tag.</figcaption></figure>
<!-- /fig:sizes -->

At 20 workers the YAML file is 743 characters, TOML 920, JSON 1,280 and XML 1,657.

## Where it is used

- **Containers and cloud.** Docker Compose, Kubernetes and most CI pipelines read YAML, while many API examples are given in JSON.
- **Programming projects.** Python (`pyproject.toml`) and Rust (`Cargo.toml`) use TOML for project settings.
- **Older business systems.** Invoices, bank files and feeds are often XML; turning them into JSON makes them easier to read in modern tools.

## Common mistakes

- **Leading zeros and version numbers in YAML.** Unquoted `zip: 01234` is read as the number 1234, and `ver: 1.10` as 1.1. Put quotes around postcodes, phone numbers and versions.
- **Mixing tabs and spaces in YAML.** Indentation must be consistent. The converter names the line where it found extra indentation.
- **Expecting TOML to hold a list on its own.** TOML needs named keys at the top. Wrap a list in a key first, such as `items`.
- **Using CSV for nested data.** Nested maps become dotted column names and lists become text in one cell. Keep nested settings in JSON, YAML or TOML.

## Questions people ask

**Is YAML a superset of JSON?** Nearly: valid JSON is almost always valid YAML 1.2, which is why `[a, b]` flow lists work in YAML. The reverse is not true, because YAML allows comments and unquoted text.

**Which format should I choose for a new project?** Use what your tools expect. If you are free to choose, TOML or YAML suit hand-edited settings, and JSON suits data that programs exchange.
