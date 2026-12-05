---
name: Text encoder
num: 3112
shelf: everyday
code: T1093
section: encode-decode
title: "Text encoder: text to HTML entities, Unicode, binary, hex and back"
summary: "Turn text into HTML entities, Unicode code points (U+), binary, hex or decimal UTF-8 bytes, and turn any of them back into text."
status: live
ads: false
order: 3112
icon: convert
works: offline
updated: 2026-12-05
related: [base64-converter, url-encoder, hash-checker, regex-tester, morse-code-translator, number-base-converter, nato-phonetic-alphabet, roman-numeral-converter]
sources:
  - "UTF-8 as defined in RFC 3629, Unicode code points from the Unicode Standard, and HTML character references from the WHATWG HTML Standard; fibub's own working."
flow:
  - { icon: pencil, label: "Type text" }
  - { icon: convert, label: "See codes" }
  - { icon: copy, label: "Copy" }
  - { icon: check, label: "Decode" }
---

## What it does

Computers store text as numbers. Which numbers depend on the character and on the encoding: Unicode gives every character a code point (an "A" is U+0041), and UTF-8 turns each code point into 1 to 4 bytes for files and web pages. This tool shows all of those views of your text at once: HTML entities (`&eacute;`), Unicode code points (`U+00E9`), binary, hex and decimal bytes. You can also paste any of them and get the text back.

It is useful for fixing garbled characters, writing special symbols into HTML, checking how many bytes a message takes, or learning how text works. Nothing leaves your browser. For other encodings see [[base64-converter]] for binary data in text form, [[url-encoder]] for web addresses and [[hash-checker]] for fingerprints of text.

## How to use it

1. Choose **Text to code** and type or paste your text. Each format is shown in its own box with a **Copy** button.
2. Tick **Use names** (like `&copy;`) to get readable HTML entities (`&amp;`, `&copy;`), or **Encode every character** to turn even plain letters into numbers.
3. To go back, choose **Code to text**, paste the code, and leave **The code is** on "Detect it" or pick the format yourself.

## What each format is

- **HTML entities**: `&amp;` or `&#233;` are safe ways to write `&`, `<`, `>` and any special character in HTML.
- **Unicode code points**: the character's number, written U+ followed by hex. A character outside the first 65,536, like an emoji, has a longer number.
- **Binary / Hex / Decimal bytes**: the UTF-8 bytes of the text, as 8 bits, 2 hex digits or a number from 0 to 255. Separate bytes with spaces or commas when decoding.

## Worked example

The example text `Héllo €` has 7 characters but 10 bytes. In hex it is `48 c3 a9 6c 6c 6f 20 e2 82 ac`: the "é" takes two bytes (c3 a9) and the euro sign three (e2 82 ac). As code points it is `U+0048 U+00E9 U+006C U+006C U+006F U+0020 U+20AC`. In decimal bytes it is `72 195 169 108 108 111 32 226 130 172`. Pasting any of these in **Code to text** gives back `Héllo €`.

## FAQs

**Why are characters and bytes different counts?** One character can use several bytes in UTF-8. Message and database limits are usually in bytes.

**Why does decoding say the bytes are not valid UTF-8?** A multi-byte character was cut off, or the bytes are from another encoding such as Latin-1. UTF-8 only is supported.

**Which HTML entity names are known?** When encoding, a short set of common names is used (amp, lt, gt, quot, nbsp, copy, euro and a few more); everything else is a number. When decoding, every standard name your browser knows works.

**Is anything uploaded?** No, it all happens in your browser.
