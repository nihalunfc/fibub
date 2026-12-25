---
title: "Why one character can take four bytes: UTF-8, code points and HTML entities"
seoTitle: "How UTF-8 bytes, code points and HTML entities work"
summary: "How computers store letters as numbers: Unicode code points, UTF-8 bytes, hex and binary, and HTML entities, with why an emoji takes four bytes."
tools: [text-encoder, base64-converter, url-encoder, number-base-converter]
updated: 2026-12-06
sources:
 - "UTF-8 as defined in RFC 3629, Unicode code points from the Unicode Standard, and HTML character references from the WHATWG HTML Standard; fibub's own working."
---

Every letter on your screen is stored as a number, and the same letter can be written as several different numbers depending on which view you take. This article explains those views, why "é" can turn into "Ã©" in a badly read file, and why a text message limit can run out before you hit the character count. It is for web writers, students, support staff and anyone who has pasted text and got garbage back. When you need to carry raw bytes inside plain text, the [[base64-converter]] is the next step; to put text safely inside a web address use the [[url-encoder]]; and to see the same numbers in other bases try the [[number-base-converter]].

## What it is

There are two layers, and most confusion comes from mixing them up.

**Code points.** Unicode gives every character one number, called its code point, written as U+ followed by hexadecimal (base 16) digits. "A" is U+0041, "é" is U+00E9, the euro sign is U+20AC and the smiling face 🙂 is U+1F642.

**Bytes.** A file or a web page is a row of bytes, each a number from 0 to 255. UTF-8 is the rule that turns code points into bytes, and it uses a variable length:

- U+0000 to U+007F (plain English letters, digits, punctuation): **1 byte**
- U+0080 to U+07FF (accented Latin, Greek, Cyrillic, Hebrew, Arabic): **2 bytes**
- U+0800 to U+FFFF (most other scripts, including Devanagari, Chinese and the euro sign): **3 bytes**
- U+10000 and up (emoji and rare scripts): **4 bytes**

A byte can be shown in **hex** (two digits, 00 to ff), **binary** (eight 0s and 1s) or **decimal** (0 to 255). These are the same number written three ways.

**HTML entities** are a third way to write a character inside a web page: a name such as `&euro;` or a number such as `&#x20AC;`. They let you put `<`, `&` or any special symbol into HTML without it being read as code.

## How to use it

1. Open the Text encoder and leave it on **Text to code**. Type or paste your text.
2. Read the count line: characters (code points) and bytes in UTF-8.
3. Pick the view you need from the five boxes (HTML entities, Unicode code points, binary, hex, decimal) and press its **Copy** button.
4. Untick **Use names like &copy;** to get numbered entities only, or tick **Encode every character** to turn plain letters into numbers too.
5. To go back, switch to **Code to text**, paste the code and leave **The code is** on "Detect it", or pick the format if the guess is wrong.

## A worked example

Take the word "naïve" followed by a space and 🙂, so the text is `naïve 🙂`.

- **Characters:** n, a, ï, v, e, space and 🙂 make **7 code points**.
- **Code points:** U+006E U+0061 U+00EF U+0076 U+0065 U+0020 U+1F642.
- **Bytes:** n, a, v, e and the space take 1 byte each (5 bytes). "ï" (U+00EF) is in the 2-byte range, and 🙂 (U+1F642) is in the 4-byte range. Total: 5 + 2 + 4 = **11 bytes**.
- **Hex:** `6e 61 c3 af 76 65 20 f0 9f 99 82`. The pair `c3 af` is "ï"; the four bytes `f0 9f 99 82` are the face.
- **Decimal:** `110 97 195 175 118 101 32 240 159 153 130`.
- **HTML entities:** `na&#xEF;ve &#x1F642;`. With **Encode every character** ticked, the plain letters become numbers too: `&#110;&#97;&#xEF;&#118;&#101;&#32;&#x1F642;`.

So a 7-character word costs 11 bytes. A program that counts in UTF-16 (the way JavaScript strings are measured) would say 8, because the emoji uses two 16-bit units. Three different counts, one piece of text.

## Checked with the tools

Every value above came from the tool's own code (`src/lib/dev/encode.ts`) run in Node: `cps()` gave 7 code points, `bytes()` gave 11, and `toUPlus()`, `toHex()`, `toDec()` and `toEntities()` gave exactly the strings shown. The chart below uses the same `bytes()` and `cps()` functions on one short greeting in six scripts and plots how many UTF-8 bytes each character needs on average. It shows the ranges in the list above: English sits at 1 byte, Greek and Russian at about 2, Hindi and Chinese at 3, and the emoji line at 4. (Spaces count too, which pulls some averages a little below the range.)

<!-- fig:bytes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="English 1, Greek 1.85, Russian 1.91, Hindi 2.83, Chinese 3, Emoji 4 bytes per character." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>UTF-8 bytes per character, one greeting in six scripts</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">UTF-8 bytes per character, one greeting in six scripts</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="173.6" y2="173.6" style="stroke:var(--line)"/><text x="52" y="177.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="133.1" y2="133.1" style="stroke:var(--line)"/><text x="52" y="137.1" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="92.7" y2="92.7" style="stroke:var(--line)"/><text x="52" y="96.7" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="52.2" y2="52.2" style="stroke:var(--line)"/><text x="52" y="56.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="98.7" x2="98.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="98.7" y="231" text-anchor="middle" style="fill:var(--muted)">English</text><line x1="180" x2="180" y1="214" y2="218" style="stroke:var(--muted)"/><text x="180" y="231" text-anchor="middle" style="fill:var(--muted)">Greek</text><line x1="261.3" x2="261.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="261.3" y="231" text-anchor="middle" style="fill:var(--muted)">Russian</text><line x1="342.7" x2="342.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="342.7" y="231" text-anchor="middle" style="fill:var(--muted)">Hindi</text><line x1="424" x2="424" y1="214" y2="218" style="stroke:var(--muted)"/><text x="424" y="231" text-anchor="middle" style="fill:var(--muted)">Chinese</text><line x1="505.3" x2="505.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="505.3" y="231" text-anchor="middle" style="fill:var(--muted)">Emoji</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Script</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Bytes per character</text><circle cx="98.7" cy="173.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="139.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="261.3" cy="136.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="342.7" cy="99.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="92.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="52.2" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>UTF-8 bytes divided by code points for one greeting in six scripts, worked out with the Text encoder's bytes() and cps(). Spaces (1 byte) pull the Greek, Russian and Hindi averages below their 2 or 3 bytes per letter.</figcaption></figure>
<!-- /fig:bytes -->

## Where it is used

- **Web writing.** Content systems sometimes strip special characters; numbered entities like `&#x20AC;` survive.
- **Fixing mojibake.** "CafÃ©" means UTF-8 bytes `c3 a9` were read as two Latin-1 characters. Seeing the bytes tells you which encoding went wrong.
- **Databases and SMS.** Column sizes and message limits are often in bytes. A name in Hindi can need three times the room of the same length in English.

## Common mistakes

- **Counting characters when the limit is bytes.** Check the byte count line before you trust a "255 characters" field.
- **Hex with no letters read as decimal.** `48 65` contains only digits, so "Detect it" reads it as decimal bytes. Set **The code is** to Hex bytes when your hex happens to have no a to f.
- **Cutting a character in half.** Copying only `c3` from `c3 af` leaves bytes that are not valid UTF-8, and the tool says so. Copy whole groups.

## Questions people ask

**Is UTF-8 the same as Unicode?** No. Unicode is the list of characters and their numbers; UTF-8 is one way of storing those numbers as bytes. UTF-16 is another.

**Why do emoji with skin tones count as several characters?** Many emoji are built from two or more code points joined together, such as a face plus a skin-tone modifier, so each part adds its own bytes.

**Are HTML entities needed in modern pages?** Only for `<`, `>`, `&` and quotes inside attributes. If your page is saved as UTF-8, you can type "é" directly.

