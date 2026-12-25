---
name: Emoji picker
num: 3563
shelf: everyday
code: T1463
section: dev-text
title: "Emoji picker: search, copy and paste emojis with skin tones"
summary: "Search emojis by name, pick a skin tone, tap to copy, and collect several in one box. See each emoji's code point and HTML entity."
status: live
ads: false
order: 3563
icon: search
works: offline
updated: 2026-12-07
related: [fancy-text, case-converter, text-encoder]
sources:
  - "Emoji names follow the Unicode CLDR short names and skin tone modifiers U+1F3FB to U+1F3FF from Unicode Technical Standard #51 (unicode.org/reports/tr51, checked 2026-12-07). The list is a hand-picked set of about 600 common emojis, not the whole standard."
flow:
  - { icon: search, label: "Search" }
  - { icon: pointer, label: "Tap" }
  - { icon: copy, label: "Paste" }
---

## What it does

The emoji picker lets you find an emoji by name or by a word people use for it ("lol", "party", "idea"), choose a skin tone for hands and people, and copy it with one tap. Each tap also adds the emoji to a collection box, so you can build a whole line of emojis and copy it in one go. For the emoji you tapped last, the tool shows its Unicode code points and the HTML entity, handy for web pages and code.

It holds about 600 of the most used emojis in groups such as smileys, people, animals, food, travel, objects, symbols and flags. It is not the full Unicode list, so a very new or rare emoji may be missing. Everything runs on this page and nothing you pick is sent anywhere. If you want to style words as well, try [[fancy-text]], and for turning text into codes see [[text-encoder]] or [[case-converter]].

## How to use it

1. Type a word in the search box, or choose a group.
2. Pick a skin tone if you want one. It applies to hands and people only.
3. Tap an emoji. It is copied, shown with its code points, and added to your collection box.
4. Press Copy all to copy everything in the box, or Clear box to start again.

## What each setting does

- **Search**: matches the start of any word in the name or the keywords. Typing two words needs both.
- **Skin tone**: adds a Unicode modifier after the emoji so it shows in that tone. Other emojis stay the same.
- **Group**: shows one group only.
- **Code points and HTML entity**: the numbers behind the emoji. Some emojis are several code points joined together.

## Worked example

Type "thumbs" and the thumbs up emoji comes first. Choose "Medium" skin tone and tap it: you copy 👍 followed by the modifier U+1F3FD. The info line shows "U+1F44D U+1F3FD" and the entity "&#x1F44D;&#x1F3FD;".

## FAQs

**Why does an emoji look different on my friend's phone?** Each company draws its own pictures for the same code point.

**Why does a skin tone not change some emojis?** Only emojis showing hands or people have tones.

**Why do some show as boxes?** Your device is too old to have that emoji. Try another.

**Can I use the HTML entity on a web page?** Yes, paste it into your HTML and the emoji appears.
