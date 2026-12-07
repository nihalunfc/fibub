---
title: "What JSON is, its syntax rules, and how to read a JSON error"
summary: "JSON's six value types and strict rules in plain words, why parsers reject trailing commas and single quotes, and how to find a mistake from its line and column."
tools: [json-formatter, json-compare, config-converter, regex-tester]
updated: 2026-12-07
sources:
  - "JSON syntax as defined in RFC 8259 and ECMA-404, checked by fibub's own small parser. fibub's own working."
---

JSON is the text format most apps, websites and settings files use to pass data around. It is simple, but strict: one stray comma and a whole file is rejected, often with an error that names a position rather than a problem. This article explains what JSON is, the rules a valid file must follow, and how to read the mistakes the JSON formatter points out. It is for developers, testers, analysts who get data from an API, and students meeting JSON for the first time. When two versions of a file disagree, [[json-compare]] shows what changed; to turn JSON into YAML, XML, TOML or CSV, use [[config-converter]]; and to pull values out of log lines, try [[regex-tester]].

## What it is

JSON stands for JavaScript Object Notation. It grew out of JavaScript but is now its own standard (RFC 8259 and ECMA-404), read by almost every programming language.

A JSON document is one **value**, and there are exactly six kinds:

- **Object**: keys and values in curly braces, `{"city": "Pune"}`. Keys are always strings in double quotes.
- **Array**: an ordered list in square brackets, `[2, 1]`.
- **String**: text in double quotes, with escapes such as `\"`, `\\`, `\n` and `A`.
- **Number**: `42`, `-3.5`, `1e6`. No leading zeros, no `+` sign, no `NaN` or `Infinity`.
- **true** and **false**.
- **null**.

Objects and arrays can nest to any depth.

What JSON does **not** allow surprises people who know JavaScript: single quotes, comments, a comma after the last item, keys without quotes, and text after the closing brace. A parser that follows the standard stops at the first of these.

Spaces, tabs and line breaks between values carry no meaning. That is why the same data can be **minified** to one line for sending, or **pretty-printed** with indents for reading, and both are equally valid.

## How to use it

1. Paste the JSON into **Paste your JSON**, or press **Example** to load a sample.
2. Choose **Pretty-print** or **Minify**. For text that has to sit inside another string, use **Escape as string**, or **Unescape string** to turn it back.
3. Pick the **Indent** (2 spaces, 4 spaces or a tab) and tick **Sort keys A to Z** if you want them in order.
4. If there is a mistake, read the message with its line and column, press **Go to it**, and fix the spot shown with "^ here".
5. Browse nested data in the tree with **Open all** and **Fold all**.
6. Press **Copy result** or **Download**, or **Clear** to start again.

## A worked example

An online shop's order arrives from an API as one line:

`{"order":1042,"items":[{"sku":"A7","qty":2},{"sku":"B3","qty":1}],"paid":true,"customer":{"name":"Asha","city":"Pune"}}`

That is **119 characters**. Pretty-printed with 2 spaces, it becomes **18 lines and 206 characters**: each key on its own line, each item in the list in its own block. With 4 spaces it grows to **266 characters**. The data is identical in all three; only the white space changes.

Sorting the keys puts `customer` first, then `items`, `order` and `paid`, and inside each item `qty` comes before `sku`. The list keeps its order: item A7 is still first, because order in an array means something.

Now a broken copy. Someone edited it by hand and lost a comma:

```
{"order": 1042,
 "items": [{"sku": "A7", "qty": 2}, {"sku": "B3" "qty": 1}],
 "paid": true}
```

The formatter reports **Mistake at line 2, column 50: Expected "," or "}" but found """**. Column 50 is the opening quote of the second `"qty"`. The parser had just read the value `"B3"`, so the only things allowed next were a comma (more keys follow) or a closing brace (the object ends). It found another quote instead. Add the comma after `"B3"` and the file is valid.

A last test: `{"order": 1042, "note": 'gift'}` gives **line 1, column 25: Strings need double quotes ("), not single quotes**.

## Checked with the tools

Each number above came from the formatter's own parser (`src/lib/dev/json.ts`) run in Node. `tryParse()` returned the two errors with the same line, column and message the page shows; `sortKeys()` gave the key order; and the pretty-printed lengths come from the same `JSON.stringify` call the tool makes, at indents of 2 and 4. The tool counts bytes, which equal characters here because the example is plain ASCII.

The chart grows the same order from 1 to 40 items and measures each layout with the same functions.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="With 40 items the order is 917 characters minified, 1582 with tabs, 1992 with 2 spaces and 2812 with 4 spaces." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Same order, four layouts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Same order, four layouts</text><line x1="58" x2="546" y1="237.9" y2="237.9" style="stroke:var(--line)"/><text x="52" y="241.9" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="174.7" y2="174.7" style="stroke:var(--line)"/><text x="52" y="178.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="111.6" y2="111.6" style="stroke:var(--line)"/><text x="52" y="115.6" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="170.6" x2="170.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="170.6" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="295.7" x2="295.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="295.7" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="420.9" x2="420.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="420.9" y="259" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Items in the order</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Characters</text><path d="M58 225.3L70.5 221.1L83 216.9L95.5 212.6L108.1 208.4L120.6 204.2L133.1 199.9L145.6 195.7L158.1 191.5L170.6 187.2L183.1 183L195.6 178.8L208.2 174.6L220.7 170.3L233.2 166.1L245.7 161.9L258.2 157.6L270.7 153.4L283.2 149.2L295.7 144.9L308.3 140.7L320.8 136.5L333.3 132.2L345.8 128L358.3 123.8L370.8 119.5L383.3 115.3L395.8 111.1L408.4 106.8L420.9 102.6L433.4 98.4L445.9 94.1L458.4 89.9L470.9 85.7L483.4 81.4L495.9 77.2L508.5 73L521 68.7L533.5 64.5L546 60.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 227.9L70.5 224.9L83 221.9L95.5 219L108.1 216L120.6 213L133.1 210L145.6 207.1L158.1 204.1L170.6 201.1L183.1 198.2L195.6 195.2L208.2 192.2L220.7 189.3L233.2 186.3L245.7 183.3L258.2 180.4L270.7 177.4L283.2 174.4L295.7 171.5L308.3 168.5L320.8 165.5L333.3 162.5L345.8 159.6L358.3 156.6L370.8 153.6L383.3 150.7L395.8 147.7L408.4 144.7L420.9 141.8L433.4 138.8L445.9 135.8L458.4 132.9L470.9 129.9L483.4 126.9L495.9 124L508.5 121L521 118L533.5 115L546 112.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 229.1L70.5 226.8L83 224.5L95.5 222.1L108.1 219.8L120.6 217.4L133.1 215.1L145.6 212.8L158.1 210.4L170.6 208.1L183.1 205.8L195.6 203.4L208.2 201.1L220.7 198.7L233.2 196.4L245.7 194.1L258.2 191.7L270.7 189.4L283.2 187.1L295.7 184.7L308.3 182.4L320.8 180L333.3 177.7L345.8 175.4L358.3 173L370.8 170.7L383.3 168.4L395.8 166L408.4 163.7L420.9 161.3L433.4 159L445.9 156.7L458.4 154.3L470.9 152L483.4 149.7L495.9 147.3L508.5 145L521 142.7L533.5 140.3L546 138" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 231.7L70.5 230.4L83 229.1L95.5 227.7L108.1 226.4L120.6 225.1L133.1 223.8L145.6 222.4L158.1 221.1L170.6 219.8L183.1 218.4L195.6 217.1L208.2 215.8L220.7 214.5L233.2 213.1L245.7 211.8L258.2 210.5L270.7 209.2L283.2 207.8L295.7 206.5L308.3 205.2L320.8 203.9L333.3 202.5L345.8 201.2L358.3 199.9L370.8 198.6L383.3 197.2L395.8 195.9L408.4 194.6L420.9 193.2L433.4 191.9L445.9 190.6L458.4 189.3L470.9 187.9L483.4 186.6L495.9 185.3L508.5 184L521 182.6L533.5 181.3L546 180" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:2 3"/><text x="74" y="40" style="fill:var(--muted)">4 spaces</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">2 spaces</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text x="241.2" y="40" style="fill:var(--muted)">Tab</text><line x1="272.8" x2="284.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="288.8" y="40" style="fill:var(--muted)">Minified</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The example order with 1 to 40 items in its list, written by the tool's pretty() at each indent and minified. The data is the same in every line; the gap is white space, and it grows with every nested item.</figcaption></figure>
<!-- /fig:size -->

## Where it is used

- **Web and app development.** API replies, config files such as `package.json`, and browser storage are all JSON.
- **Testing and support.** Testers paste a reply into a formatter to see whether a field is missing or `null`.
- **Data analysis.** Exports from survey tools, analytics and open-data portals often come as JSON before they become a table.

## Common mistakes

- **A comma after the last item.** JavaScript allows it, JSON does not. Delete it.
- **Single quotes or unquoted keys.** Use double quotes around every key and every string.
- **Comments.** `//` and `/* */` are not JSON. Move notes into a `"_note"` field or a separate file.
- **Long IDs as numbers.** Most parsers store numbers as doubles, so `9007199254740993` comes back as `9007199254740992`. Keep big IDs as strings.
- **Line breaks inside a string.** A string cannot run onto a new line; write `\n` instead.

## Questions people ask

**Is JSON the same as a JavaScript object?** No. JSON is text with stricter rules. Every valid JSON document is valid JavaScript, but not the other way round.

**Does key order matter?** Not to the meaning of an object. It can matter to people comparing two files, which is why sorting helps.

**What is JSON Lines?** A file with one complete JSON value per line, used for logs and large exports. Each line must be valid on its own; the whole file is not one JSON document.
