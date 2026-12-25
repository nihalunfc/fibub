---
name: JSON Schema
num: 4685
shelf: everyday
code: T2385
section: dev-text
title: "JSON Schema generator and validator from sample JSON"
summary: "Paste sample JSON to get a JSON Schema (draft 2020-12), edit it, then check other data against it with clear messages and paths. Nothing is uploaded."
status: live
ads: true
order: 4685
icon: table
works: offline
updated: 2026-12-25
related: [json-formatter, json-compare, config-converter, mock-data-maker]
seoDescription: "Make a JSON Schema from sample JSON and check data against it, with clear error paths. Draft 2020-12, in your browser, nothing uploaded."
sources:
  - "JSON Schema draft 2020-12 (json-schema.org). The generator and checker are fibub's own code and cover the everyday keywords named on this page, not the whole specification."
flow:
  - { icon: file, label: "Paste JSON" }
  - { icon: table, label: "Get schema" }
  - { icon: pencil, label: "Edit it" }
  - { icon: check, label: "Check data" }
---

## What it does

A JSON Schema says what a piece of JSON must look like: which keys, which types, which are required. Writing one by hand is slow. Paste a real example here and the tool writes the first version for you. Then use the same page to check other data against it and see exactly where it does not fit.

The generator looks inside lists too. If one order has a "note" and another does not, "note" becomes optional. If a price is 30 in one place and 12.5 in another, the type becomes number, not integer. Tidy the sample first with the [[json-formatter]], and see what changed between two versions with [[json-compare]].

## How to use it

1. Paste sample JSON. A list with several different items gives a better schema than one item.
2. Choose the options, then press "Make the schema".
3. Read the schema and add rules the sample cannot show, such as a minimum or a list of allowed values.
4. Paste other JSON into the third box. Each problem is listed with its path, such as `$.orders[0].qty`.
5. Copy the schema or download it as schema.json.

## What each option does

- **Required**: keys present in every sample are listed as required.
- **Spot formats**: text that always looks like a date, a date and time, an email, a link or a UUID gets a format.
- **Do not allow extra keys**: adds `additionalProperties: false`. Use it to catch typing mistakes. Leave it off if new keys may be added later.

## What the checker covers

Types, enum and const, required and extra keys, number and length limits, patterns, unique and fixed-position list items, allOf, anyOf, oneOf, not, and references inside the same schema. If your schema uses something else, such as if/then or patternProperties, the page names it under "Not checked here", so you never get a false all-clear.

## Worked example

The sample customer has two orders, and only the second has a note. The schema makes `sku`, `price` and `qty` required and `note` optional. Now check a customer whose id is "x", whose email is "no" and whose order has no quantity. The page reports 3 problems: `$.id` should be an integer, `$.email` should be a valid email, and `$.orders[0]` is missing "qty".

## Questions

**Can I trust a schema made from one sample?** Use it as a first draft. One example cannot show what is allowed to be empty, missing or null.

**Does it check formats?** Yes, for the five it can spot. Many other validators ignore formats unless you turn them on.

**Does it load schemas from the web?** No. References to other files are named as not checked, and nothing is fetched or sent.
