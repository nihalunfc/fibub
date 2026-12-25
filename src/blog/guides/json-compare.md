---
title: "How to read a JSON diff: paths, added keys and why list order matters"
seoTitle: "How to read a JSON diff: paths and list order"
summary: "What a key-by-key JSON comparison reports, how paths like $.window.max are written, why key order is ignored but list order is not, and how to read the result."
tools: [json-compare, json-formatter, config-converter, xml-formatter]
updated: 2026-12-06
sources:
  - "JSON syntax as defined in RFC 8259. The comparison is fibub's own working."
---

When two versions of an API reply or a settings file differ, the question is rarely "which lines changed?" but "which values changed?". This article explains how a structural JSON comparison answers that, what its paths mean, and where it can surprise you. To tidy a messy document before you compare it, run it through the [[json-formatter]]; to bring YAML or TOML into JSON first, use the [[config-converter]]; and for XML files, the [[xml-formatter]] does the same tidying job.

## What it is

JSON (JavaScript Object Notation) has only a few kinds of value: **objects** (a set of named keys, written in curly brackets), **arrays** or lists (values in order, in square brackets), and plain values: text in double quotes, numbers, `true`, `false` and `null`.

A text compare looks at lines, so new indentation or a new key order makes every line look different even when the data is the same. A **structural compare** reads both documents into data first and walks through them together:

- For two objects, it takes each key in A. If B has no such key, that key was **removed**. If both have it, the compare goes one level deeper. Keys only in B were **added**.
- For two arrays, it pairs item 0 with item 0, item 1 with item 1, and so on. Extra items at the end of B are added; extra items at the end of A are removed.
- For anything else, it checks whether the two values are the same. If not, the path is **changed**. A number and a piece of text are never the same, so `1` and `"1"` differ.

Each difference gets a **path** that says how to reach it from the top. `$` is the whole document, `.name` steps into a key, and `[2]` steps into the third item of a list (counting starts at 0).

Objects have no order in JSON, so key order is ignored; arrays do, so position matters.

## How to use it

1. Open the JSON compare page and paste the older document into **Original (A)**.
2. Paste the newer one into **Changed (B)**. If either has a mistake, the page names the box, the line and the column, and waits.
3. Read the count of differences, then the **Changes by path** table, with the old value under **Was** and the new one under **Now**.
4. Untick **Added**, **Removed** or **Changed** to look at one kind at a time.
5. Scroll the **Side by side** view, where both documents are laid out with sorted keys and only real differences are marked.
6. Press **Copy list** or **Download CSV** to share the result, or **Swap A and B** to read the change the other way round.

## A worked example

An editor's settings file before an update:

`{"theme":"light","fontSize":14,"plugins":["spell","grammar"],"window":{"w":1200,"h":800},"beta":false}`

and after it:

`{"theme":"dark","fontSize":14,"plugins":["lint","spell","grammar"],"window":{"w":1200,"h":800,"max":true}}`

The compare finds **6 differences: 2 added, 1 removed, 3 changed**.

- `$.theme` changed from "light" to "dark".
- `$.plugins[0]` changed from "spell" to "lint", and `$.plugins[1]` changed from "grammar" to "spell".
- `$.plugins[2]` was added, holding "grammar".
- `$.window.max` was added, holding `true`.
- `$.beta` was removed; it held `false`.

The plugin list shows the catch: only one plugin, "lint", was really new, but it was put at the front, so every item after it moved one place and is reported as changed.

## Checked with the tools

The example above was run through the page's own code, `parseJson()` and `diffJson()` in `src/lib/dev/json.ts`, in Node, and gave the six differences listed. The chart shows the list effect from the example on a bigger scale: a list of 20 items gets one new item inserted at position 0, 1, 2 and so on up to 20 (the end), and the script counts what `diffJson()` reports each time. Inserting at the front gives 21 differences (20 changed and 1 added); appending at the end gives just 1.

<!-- fig:shift -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Inserting one item at the front of a 20-item list gives 21 differences; at the end, just 1." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>One item inserted into a list of 20</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">One item inserted into a list of 20</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="190.6" y2="190.6" style="stroke:var(--line)"/><text x="52" y="194.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="149.3" y2="149.3" style="stroke:var(--line)"/><text x="52" y="153.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="107.9" y2="107.9" style="stroke:var(--line)"/><text x="52" y="111.9" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="66.5" y2="66.5" style="stroke:var(--line)"/><text x="52" y="70.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Position of the new item (0 = front)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Differences reported</text><circle cx="58" cy="58.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="82.4" cy="66.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="106.8" cy="74.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="131.2" cy="83.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="155.6" cy="91.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="99.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="107.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="228.8" cy="116.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="253.2" cy="124.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="277.6" cy="132.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="141" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="326.4" cy="149.3" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="350.8" cy="157.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="375.2" cy="165.8" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="174.1" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="182.4" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="190.6" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="472.8" cy="198.9" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="207.2" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="521.6" cy="215.5" r="3.5" style="fill:var(--c-blog);opacity:1"/><circle cx="546" cy="223.7" r="3.5" style="fill:var(--c-blog);opacity:1"/><path d="M58 66.5L82.4 74.8L106.8 83.1L131.2 91.4L155.6 99.6L180 107.9L204.4 116.2L228.8 124.5L253.2 132.7L277.6 141L302 149.3L326.4 157.5L350.8 165.8L375.2 174.1L399.6 182.4L424 190.6L448.4 198.9L472.8 207.2L497.2 215.5L521.6 223.7L546 232" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">All differences</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">Of which "changed"</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One new item inserted at each position of a 20-item list, compared with diffJson() from the tool. Lists are compared by position, so every item after the insert counts as changed.</figcaption></figure>
<!-- /fig:shift -->

While checking, we found that a key named like a built-in property of every JavaScript object, such as `constructor` or `toString`, was looked up in the wrong place: a removed `constructor` key showed as "changed" and an added `toString` key was missed. The compare now checks only the document's own keys, and the test file checks both cases.

## Where it is used

- **API testing.** Compare a saved good reply with today's reply to spot a field that vanished or changed type.
- **Configuration reviews.** Before deploying, compare the old and new settings to see exactly what a change will switch on.
- **Data exports.** Compare two snapshots of a record to see what an import or a sync touched.

## Common mistakes

- **Comparing lists that were sorted differently.** If one export sorts users by name and the other by ID, nearly every item shows as changed. Sort both the same way first.
- **Treating a moved item as many edits.** One insert near the start of a list shifts everything after it. Read the added item at the end of the list to see what was really inserted.
- **Missing a type change.** `"14"` (text) and `14` (number) look alike but are reported as changed, and a program may break on it.
- **Pasting JavaScript, not JSON.** Single quotes, comments and a trailing comma are not allowed in JSON; the error message points to the exact spot.

## Questions people ask

**Why is a key I renamed shown twice?** A rename is the same as removing the old key and adding a new one, so it appears once as removed and once as added.

**Does the compare care about spaces or line breaks?** No. Both documents are read as data first, so spacing and indentation make no difference.

**Can it tell me that a list item moved rather than changed?** No. Lists are compared by position, the way most programs read them. For lists where order does not matter, sort both before comparing.
