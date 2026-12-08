---
name: Fancy text
num: 3562
shelf: everyday
code: T1462
section: dev-text
title: "Fancy text generator: bold, italic, script and more Unicode styles"
summary: "Turn plain text into bold, italic, script, fraktur, circled, upside-down and other Unicode styles, then copy the one you like. Works offline."
status: live
ads: false
order: 3562
icon: bold
works: offline
updated: 2026-12-07
related: [case-converter, text-encoder, linkedin-post-formatter]
sources:
  - "Unicode Standard, Mathematical Alphanumeric Symbols block U+1D400 to U+1D7FF, and Letterlike Symbols U+2100 to U+214F, unicode.org (checked 2026-12-07). The reserved holes in the block are filled from Letterlike Symbols as the standard says."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: eye, label: "Pick style" }
  - { icon: copy, label: "Copy" }
---

## What it does

Fancy text changes ordinary letters into look-alike symbols from Unicode, so your words show up as bold, italic, script, fraktur, circled, upside down and more. Because they are characters and not formatting, you can paste them anywhere that accepts text: a social media bio, a chat name, a poll or a document title. Everything is worked out on this page and nothing is sent anywhere.

These styles are not real fonts. Some screen readers read them letter by letter ("mathematical bold capital H") or skip them, and search engines and spell checkers do not treat them as normal words. Use them for decoration, not for anything people must read. If your next step is tidying case or encoding text, try [[case-converter]] or [[text-encoder]], and [[linkedin-post-formatter]] if the text is for a post.

## How to use it

1. Type or paste your text in the box.
2. Every style updates at once in the list below.
3. Press Copy next to the style you like, then paste it where you want it.

## What each setting does

- **Bold, italic, bold italic, sans, monospace**: swap letters for the mathematical styles. Bold, sans and monospace also change digits.
- **Script, bold script, fraktur, bold fraktur, double-struck**: fancier alphabets. A few letters (such as script e, g, o or double-struck R) live in a different part of Unicode, and the tool uses them, so no letter is missing.
- **Circled, black circled, squared, black squared**: enclosed letters. The black and squared versions exist only as capitals, so small letters turn into capitals.
- **Small caps**: small capital letters. There is no small capital for every letter on every device, so check the result.
- **Upside down**: flips each letter and reverses the order so the line reads upside down.
- **Strikethrough and underline**: add a combining mark after each letter. Some apps draw the line unevenly.
- **Full-width**: wide letters used in East Asian text.

## Worked example

Type "Hello 123". Bold gives 𝐇𝐞𝐥𝐥𝐨 𝟏𝟐𝟑 and circled gives Ⓗⓔⓛⓛⓞ ①②③. Type "Beg" in script and you get ℬℯℊ: the capital B, e and g are the reserved holes, filled with their Letterlike Symbols twins.

## FAQs

**Why do some letters show as empty boxes?** Your device does not have a font with that symbol. Try a different style or another app.

**Will these work on Instagram, X or WhatsApp?** Usually yes, because they are plain text. Some sites filter a few styles.

**Are they good for usernames?** Often not. Searching for the name fails and screen readers may read it badly.

**Can I turn the fancy text back?** Not with a click. Keep your original text.
