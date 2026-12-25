---
title: "What makes XML well-formed, and why spacing it out changes nothing"
seoTitle: "Well-formed XML explained: the rules and the usual errors"
summary: "The five rules every XML file must follow, why a stray & or a mistyped tag breaks the whole file, and why indenting XML only changes the spaces between tags."
tools: [xml-formatter, json-formatter, config-converter, regex-tester]
updated: 2026-12-06
sources:
  - "Well-formedness rules from the W3C Extensible Markup Language (XML) 1.0 recommendation, checked by fibub's own reader and the browser's DOMParser."
---

XML is the format behind sitemaps, RSS feeds, SVG pictures, Android layouts, office documents and many settings files. It is strict: one missing closing tag and every reader gives up. This article explains the rules that make a file "well-formed", the mistakes that break them most often, and why laying a file out with indents is safe for the data. If your data is in JSON instead, the [[json-formatter]] does the same job; to turn XML into JSON or YAML, use the [[config-converter]]; and to pull values out of a long file by pattern, try the [[regex-tester]].

## What it is

An XML file is a tree of **elements**. Each element has an opening tag such as `<title>`, some content, and a matching closing tag `</title>`. An element with no content can close itself: `<note/>`. Elements can carry **attributes**, small name and value pairs inside the opening tag, such as `version="2.0"`.

A file is **well-formed** when it follows the grammar rules of XML 1.0. The ones that matter day to day are:

1. **Every tag closes, in the right order.** Tags nest like boxes: `<a><b></b></a>` is fine, `<a><b></a></b>` is not.
2. **There is exactly one root element.** Everything else sits inside it.
3. **Attribute values are in quotes**, single or double, and no attribute appears twice in one tag.
4. **`<` and `&` are reserved.** In text, write `&lt;` for a less-than sign and `&amp;` for an ampersand. Only five named entities exist in plain XML: `&amp;`, `&lt;`, `&gt;`, `&quot;` and `&apos;`. Anything else, such as `&nbsp;`, needs a number like `&#160;`.
5. **Names are case-sensitive.** `<Title>` and `</title>` do not match.

**Well-formed is not the same as valid.** A valid file also matches a schema (an XSD or DTD) that says which elements are allowed where. A file can be perfectly well-formed and still be the wrong shape for the program that reads it. The formatter checks well-formedness only.

**Pretty-printing** puts each tag on its own line and indents it by its depth in the tree. **Minifying** removes the spaces and line breaks between tags. Neither touches the elements, attributes or text, so a program reads the same data either way.

## How to use it

1. Paste your XML into the box at the top of the tool page. A sample catalogue is there to start with.
2. Choose **Pretty-print** to lay it out or **Minify** to squeeze it onto one line.
3. Pick the indent: 2 spaces, 4 spaces or a tab.
4. Tick **Remove comments** if you want `<!-- ... -->` notes dropped from the result.
5. If the file is broken, read the line and column in the message and press **Go to it** to jump to the spot in your text.
6. Use **Copy result** or **Download .xml** when it is clean.

## A worked example

Here is a small two-item feed typed on one line, 224 characters long:

`<rss version="2.0"><channel><title>Garden notes</title><item><title>Mulch</title><link>https://example.com/mulch</link></item><item><title>Seeds &amp; soil</title><link>https://example.com/seeds</link></item></channel></rss>`

- The checker counts **9 elements, 1 attribute** (`version`) and **4 levels** of nesting: rss, channel, item, then title or link.
- Pretty-printed with 2 spaces it becomes **13 lines and 284 bytes**. With 4 spaces it is 332 bytes, with tabs 260 bytes, and minified it is back to 224 bytes.
- Type a plain `&` in "Seeds & soil" and the file breaks at **line 1, column 146**, the position of the ampersand, with a note to write `&amp;`.
- Drop the quotes so it reads `version=2.0` and the error moves to **line 1, column 14**: the value must be in quotes.
- In the pretty-printed copy, misspell the first `</item>` as `</itme>` and the message is "Closing tag `</itme>` does not match the open `<item>` from line 4, column 5", reported at **line 7, column 5**.

## Checked with the tools

Every number above came from the formatter's own code (`src/lib/dev/xml.ts`) run in Node: `stats()` gave the counts, `formatXml()` and `minifyXml()` the layouts, and `tokenize()` with `lineCol()` the three error positions. The chart repeats the same feed with 1 to 50 `<item>` records and measures each layout in bytes. Indents add a steady share on top of the data: at 50 records the 4-space file is about 62% bigger than the minified one, which is why feeds and sitemaps are often served minified and only pretty-printed for reading.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="At 50 records the minified feed is 3.51 KB and the 4-space layout 5.68 KB." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Same feed, four layouts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Same feed, four layouts</text><line x1="58" x2="546" y1="226.1" y2="226.1" style="stroke:var(--line)"/><text x="52" y="230.1" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="167.5" y2="167.5" style="stroke:var(--line)"/><text x="52" y="171.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="108.9" y2="108.9" style="stroke:var(--line)"/><text x="52" y="112.9" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50.4" y2="50.4" style="stroke:var(--line)"/><text x="52" y="54.4" text-anchor="end" style="fill:var(--muted)">6</text><line x1="147.6" x2="147.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="147.6" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="247.2" x2="247.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="247.2" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="346.8" x2="346.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="346.8" y="249" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="446.4" x2="446.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="446.4" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Number of &lt;item&gt; records</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">File size (KB)</text><path d="M58 222.3L97.8 214.3L147.6 204.4L247.2 184.2L346.8 164L446.4 143.5L546 123.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 221.7L97.8 212.3L147.6 200.3L247.2 176L346.8 151.7L446.4 127.4L546 103.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 221.4L97.8 210.5L147.6 197.4L247.2 170.1L346.8 142.9L446.4 115.7L546 88.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 220.5L97.8 207.6L147.6 191.2L247.2 158.4L346.8 125.6L446.4 92.5L546 59.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Minified</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">Tab</text><line x1="189.2" x2="201.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="205.2" y="40" style="fill:var(--muted)">2 spaces</text><line x1="272.8" x2="284.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="288.8" y="40" style="fill:var(--muted)">4 spaces</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>File size of a feed with 1 to 50 records, laid out by the XML formatter's own minify and pretty-print code. The data is identical in every line; only the spaces and line breaks differ.</figcaption></figure>
<!-- /fig:size -->

## Where it is used

- **Websites.** Sitemaps and RSS feeds must be well-formed or search engines and feed readers skip them. A stray `&` in a product name is the classic cause.
- **Graphics.** An SVG picture is XML, so a hand-edited icon that will not display often has an unclosed tag.
- **Apps and office files.** Android layouts, Maven and .NET project files, and the inside of Word and Excel files are XML.

## Common mistakes

- **Pasting HTML entities.** `&nbsp;`, `&eacute;` and `&copy;` are HTML, not XML. Use the numbered form, such as `&#160;`, or the character itself.
- **Mixing letter case.** `<Item>` opened and `</item>` closed is a mismatch. Copy the opening name when you write the closing tag.
- **Two roots.** Joining two files by pasting one after the other gives two root elements. Wrap them in a new parent.
- **Something before the declaration.** The `<?xml ... ?>` line must be the very first thing, with no blank line or invisible character before it.
- **Pretty-printing text where spaces matter.** Line breaks inside text are folded to single spaces, so do not re-lay a file whose text holds a poem or fixed-width table.

## Questions people ask

**Why does one error stop the whole file?** The XML standard tells readers to stop at the first well-formedness error rather than guess, so that two programs never read a broken file in two different ways.

**Is the error always on the line shown?** It is where the reader noticed the problem. For an unclosed tag that can be much later than the real mistake; the message names where the open tag started.

**Does minifying make XML faster to read?** Slightly smaller files download faster, but most servers compress text anyway, which removes most of the gap.
