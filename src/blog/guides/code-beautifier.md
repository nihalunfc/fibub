---
title: "What minifying code does, and why tidy code is bigger"
summary: "Why web code is squashed onto one line for visitors and indented for people, what a minifier removes, and what tabs, spaces and comments really cost."
tools: [code-beautifier, json-formatter, sql-formatter, text-encoder]
updated: 2026-12-06
sources:
  - "fibub's own simple formatters for HTML, CSS and JavaScript. They change white space and comments only. They were checked by beautifying and minifying 80 real JavaScript files and confirming each result still parses. They are not a replacement for a build tool such as Terser or esbuild when you ship a large app."
  - "Byte counts in this article are UTF-8 sizes measured in Node, no outside rates."
---

Open the source of almost any web page and you find code crammed onto one enormous line. Open the same project in its author's editor and it is spread out over hundreds of neat, indented lines. Both are the same program. This article explains why code lives in two shapes, what a minifier takes out, what a beautifier puts back, and how much space the layout really costs. For data rather than code, the [[json-formatter]] does the same job for JSON and the [[sql-formatter]] for database queries; to turn text into Base64 or URL-safe form, use the [[text-encoder]].

## What it is

A computer reading HTML, CSS or JavaScript ignores most **white space**: the spaces, tabs and line breaks between the parts that matter. People do not. Indents show which lines sit inside which block, line breaks separate one statement from the next, and comments explain why.

**Beautifying** (also called pretty-printing or formatting) adds that layout. Each level of nesting is pushed in by one indent: 2 spaces, 4 spaces or one tab character. A line nested five levels deep with 4-space indents starts with 20 spaces, and every one of them is a byte the browser has to download.

**Minifying** goes the other way. It removes comments and every space the language does not need, so the file is smaller and arrives sooner. A careful minifier knows the rules it must not break:

- Text inside strings, template literals and regular expressions is copied exactly, because a space inside `"a b"` is part of the value.
- In JavaScript, a line break can end a statement when there is no semicolon (automatic semicolon insertion). Where removing a break could change the meaning, it is kept.
- In HTML, white space inside `pre` and `textarea` is shown on the page, so it stays.

Build tools for large sites go further and rename variables to single letters. A plain minifier like this one does not touch names, so the result still reads, just tightly.

The cost of indenting grows faster than the code. Every line pays for all the levels above it, so the total indent in deeply nested code grows roughly with the square of the depth. That is why 4-space indents swell nested code much more than 2 spaces or a tab, as the chart below shows.

## How to use it

1. Paste HTML, CSS or JavaScript into the box of the [[code-beautifier|code formatter and minifier]].
2. Leave **Language** on "Find out for me", or pick the right one if the guess is wrong.
3. Choose an **Indent**: 2 spaces, 4 spaces or Tab.
4. Press **Beautify** to lay it out or **Minify** to shrink it. The line above the result gives the bytes before and after.
5. Use **Copy result** or **Download**, and test the result before you publish it.

## A worked example

Here is a squashed JavaScript function of 122 bytes, with a comment:

`function price(items){let total=0;for(const it of items){if(it.qty>0){total+=it.qty*it.cost}}// add tax` then a line break and `return total*1.13}`.

- **Beautify, 2 spaces:** 10 lines and 169 bytes. The page reports 47 bytes bigger, 39% more. The loop sits one level in, the `if` two levels, and the comment gets its own line.
- **Beautify, 4 spaces:** the same 10 lines, 193 bytes.
- **Beautify, tab:** 157 bytes, because each indent level is one byte instead of two or four.
- **Minify:** 112 bytes, 10 bytes saved, 8% smaller. The comment and spaces go. One line break stays before `return`, a cautious choice the minifier makes after a removed comment.

The squashed version was already short, so minifying saved little; run the 169-byte beautified copy back through Minify and the 57 bytes of layout disappear again.

## Checked with the tools

Every byte count above came from running the example through the tool's own `beautifyJs()` and `minifyJs()` (in `src/lib/dev/beautify.ts`) in Node, measured as UTF-8 bytes like the page does. For the chart, the same functions formatted a block nested 1 to 12 levels deep: `if(a0){if(a1){...x++;...}}`.

<!-- fig:depth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 12 levels the same code is 726 bytes with 4-space indents, 438 with 2 spaces, 294 with tabs and 101 minified." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>File size of nested code, by indent style</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">File size of nested code, by indent style</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198.8" y2="198.8" style="stroke:var(--line)"/><text x="52" y="202.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="145.7" y2="145.7" style="stroke:var(--line)"/><text x="52" y="149.7" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="92.5" y2="92.5" style="stroke:var(--line)"/><text x="52" y="96.5" text-anchor="end" style="fill:var(--muted)">600</text><line x1="102.4" x2="102.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="102.4" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="191.1" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="279.8" x2="279.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="279.8" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="368.5" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="457.3" x2="457.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="457.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Blocks nested inside each other</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Bytes</text><path d="M58 246.7L102.4 240.3L146.7 231.8L191.1 221.2L235.5 208.4L279.8 193.5L324.2 176.5L368.5 157.4L412.9 136.1L457.3 112.7L501.6 86.9L546 59" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 247.2L102.4 242.4L146.7 236.6L191.1 229.7L235.5 221.7L279.8 212.7L324.2 202.6L368.5 191.4L412.9 179.2L457.3 165.9L501.6 151.3L546 135.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 247.5L102.4 243.5L146.7 239L191.1 233.9L235.5 228.3L279.8 222.2L324.2 215.6L368.5 208.4L412.9 200.7L457.3 192.5L501.6 183.4L546 173.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 249.1L102.4 247L146.7 244.8L191.1 242.7L235.5 240.6L279.8 238.4L324.2 236.3L368.5 234.2L412.9 232.1L457.3 229.9L501.6 227.5L546 225.2" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">4 spaces</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">2 spaces</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">Tab</text><line x1="272.8" x2="284.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="288.8" y="40" style="fill:var(--muted)">Minified</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The same nested JavaScript run through the Code beautifier at each indent setting, and through Minify. Indent bytes grow with depth squared, because every line pays for every level above it. Worked out with the tool's own beautifyJs() and minifyJs().</figcaption></figure>
<!-- /fig:depth -->

At one level the four versions are within a few bytes of each other. By twelve levels the 4-space version is far larger than the minified one, while the code itself has not changed. The tab line stays lowest of the readable versions because a tab is one byte, however wide your editor draws it.

## Where it is used

- **Reading someone else's code.** A minified script from a web page becomes readable after one press of Beautify, which helps when checking what a script does before you use it.
- **Web performance.** Smaller CSS and JavaScript files download and parse sooner, which matters most on slow mobile connections.
- **Email templates.** Some email programs clip messages over a size limit, so minified HTML helps a long newsletter fit.
- **Teaching.** Students see structure better when every block is indented the same way.

## Common mistakes

- **Editing the minified copy.** Keep the readable file as your source and minify a copy each time you publish.
- **Expecting a formatter to fix errors.** A missing bracket stays missing; beautifying only shows the shape of what is there.
- **Mixing tabs and spaces.** Lines then look aligned in one editor and ragged in another. Pick one setting for a whole project.
- **Counting on minifying alone.** Servers usually compress files (gzip or Brotli) as well, which already shrinks repeated spaces a lot, so real savings on the wire are smaller than the byte counts suggest.

## Questions people ask

**Is minified code harder to steal?** Not really. Anyone can beautify it again in seconds. Minifying is about speed, not secrecy.

**Do comments slow a website down?** Only by their size. Browsers skip them, but they still have to be downloaded, so minifying removes them from the public copy.

**Tabs or spaces?** Either works if a whole team uses the same one. Tabs make files a little smaller; spaces look the same in every viewer.
