---
title: "What is a JSON Schema? A plain guide with a real example"
seoTitle: "What is a JSON Schema? A plain guide"
summary: "What a JSON Schema is, how to read one, why sample data can mislead a generated schema, and how many samples you need before you trust it."
tools: [json-schema-generator, json-formatter, json-compare]
updated: 2026-12-25
sources:
  - "JSON Schema draft 2020-12 (json-schema.org). The event data and the product samples are made up for this guide."
---

JSON will carry anything: a price as a number today and as text tomorrow, or a date that is simply missing. A JSON Schema is the written agreement about what the data must look like, in a form that a program can check. This guide explains how to read one and how far you can trust one made from examples. Make a first draft from your own data with the [[json-schema-generator|JSON Schema generator]]. If the data is hard to read, tidy it in the [[json-formatter]] first, and use [[json-compare]] to see what changed between two versions.

## What it is

A schema is itself JSON. It describes other JSON with a small set of words.

- `type` says what a value is: object, array, string, number, integer, boolean or null.
- `properties` lists the keys of an object, each with its own little schema.
- `required` names the keys that must be there. A key in `properties` but not in `required` is allowed to be missing.
- `items` describes every entry of a list.
- `format` says that a text is a date, an email or a link.
- `enum`, `minimum` and `pattern` narrow down the values.

A checker walks through the data and the schema side by side and reports each place where they disagree, with a path such as `$[0].seats`, which means: the first item, its key "seats".

Two points surprise beginners. First, a schema allows whatever it does not mention, so an extra key is fine unless you add `additionalProperties: false`. Second, `integer` is stricter than `number`: 12.5 is a number but not an integer.

A **generated** schema is worked out from examples. It can see which keys were always there and which types turned up. It cannot know what you meant.

## How to use it

1. Collect several real examples, including odd ones: an empty list, a missing field, an old record.
2. Put them in one list and paste it in.
3. Make the schema and read `required` first. Remove what may be missing in real life.
4. Add the rules that only you know, such as a minimum of 0 for a price.
5. Test it with data that should pass and with data that should fail.
6. Keep the schema next to the code and change them together.

## A worked example

Two events come from a booking system. The first has an id, a time, 40 seats and a price of 0. The second has the same keys, a price of 7.5 and also a host with an email address.

The generated schema says that `id`, `at`, `seats` and `price` are required and `host` is optional, because the first event had none. `at` is a string with the format date-time. `seats` is an integer. `price` is a number, since 7.5 is not whole.

Now a third event arrives: `{"id": "e3", "at": "tomorrow", "seats": 12.5}`. The checker finds 3 problems:

- `$[0]` is missing "price".
- `$[0].at` should be a valid date-time.
- `$[0].seats` should be integer, but is number.

One thing still needs a person. Is an event without a host really all right, or was the first record incomplete? The samples cannot say.

## Checked with the tools

The schema and the three problems came from `makeSchema()` and `validate()` in `src/lib/everyday/json-schema-generator.ts`, the page's own code. For the chart, `infer()` was given 1 to 40 made-up products with 7 keys. Three keys are always there, and the others are missing in every 3rd, 7th, 11th and 23rd product.

<!-- fig:samples -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="One item makes all 7 keys required. The count falls to 6 at 3 items, 5 at 7, 4 at 11 and 3 at 23." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>More samples, fewer keys wrongly required</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">More samples, fewer keys wrongly required</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">8</text><line x1="170.6" x2="170.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="170.6" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="295.7" x2="295.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="295.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="420.9" x2="420.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="420.9" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Sample items</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Keys marked as required</text><path d="M58 77.8L70.5 77.8L70.5 77.8L83 77.8L83 105.5L95.5 105.5L95.5 105.5L108.1 105.5L108.1 105.5L120.6 105.5L120.6 105.5L133.1 105.5L133.1 133.3L145.6 133.3L145.6 133.3L158.1 133.3L158.1 133.3L170.6 133.3L170.6 133.3L183.1 133.3L183.1 161L195.6 161L195.6 161L208.2 161L208.2 161L220.7 161L220.7 161L233.2 161L233.2 161L245.7 161L245.7 161L258.2 161L258.2 161L270.7 161L270.7 161L283.2 161L283.2 161L295.7 161L295.7 161L308.3 161L308.3 161L320.8 161L320.8 161L333.3 161L333.3 188.8L345.8 188.8L345.8 188.8L358.3 188.8L358.3 188.8L370.8 188.8L370.8 188.8L383.3 188.8L383.3 188.8L395.8 188.8L395.8 188.8L408.4 188.8L408.4 188.8L420.9 188.8L420.9 188.8L433.4 188.8L433.4 188.8L445.9 188.8L445.9 188.8L458.4 188.8L458.4 188.8L470.9 188.8L470.9 188.8L483.4 188.8L483.4 188.8L495.9 188.8L495.9 188.8L508.5 188.8L508.5 188.8L521 188.8L521 188.8L533.5 188.8L533.5 188.8L546 188.8L546 188.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 188.8L546 188.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">From the generator</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="229.6" y="40" style="fill:var(--muted)">Really always there</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>infer() in src/lib/everyday/json-schema-generator.ts on 1 to 40 made-up products, where 3 of the 7 keys are always present.</figcaption></figure>
<!-- /fig:samples -->

From one sample, all 7 keys look required, and 4 of those are wrong. It takes 3 items to find the first optional key, 11 to find the third and 23 to find the last. A key that is rarely missing needs many samples before it shows. If you only have a few, read the `required` list with suspicion.

## Where it is used

- **APIs**, to refuse bad requests with a clear message.
- **Settings files**, where many editors use a schema to suggest keys and mark mistakes.
- **Data pipelines**, to stop a broken file before it reaches a report.
- **AI tools and forms**, which use schemas to ask for answers in a fixed shape.

## Common mistakes

- **Trusting one sample.** It turns every key into a required one.
- **Forgetting null.** A value that is sometimes null needs both types, such as `["string", "null"]`.
- **Closing the schema too early.** With no extra keys allowed, every new field breaks older checks.
- **Leaving out the failing tests.** A schema that accepts everything also passes all your good examples.

## Questions people ask

**Is a schema the same as a TypeScript type?** They describe similar things. A type is checked while you write code and a schema is checked on real data while the program runs.

**Which draft should I use?** 2020-12 is the current one that this tool writes. If your library is older, look up which drafts it reads.

**Can a schema check that the end date is after the start date?** No. It looks at values one by one. Rules between fields belong in your code.
