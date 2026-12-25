---
name: Text repeater
num: 3586
shelf: everyday
code: T1486
section: dev-text
title: "Text repeater: repeat text many times, plus blank text"
summary: "Repeat any text up to 10,000 times with a separator, number each line, then copy or download it. Also copies invisible blank characters."
status: live
ads: false
order: 3586
icon: copy
works: offline
updated: 2026-12-07
related: [fancy-text, case-converter, list-converter]
sources:
  - "Unicode code charts: U+3164 Hangul Filler, U+2800 Braille Pattern Blank, U+200B Zero Width Space (unicode.org, checked 2026-12-07)."
flow:
  - { icon: pencil, label: "Type text" }
  - { icon: sliders, label: "Set rules" }
  - { icon: copy, label: "Copy" }
---

## What it does

Text repeater copies a piece of text as many times as you ask, up to 10,000, and puts what you choose between the copies: nothing, a space, a new line, a comma or your own text. You can also number each copy. It is handy for test data, filling a form to try its limits, practice lines, party messages, and quick lists. The result is cut off before it passes 5 MB so your browser stays quick.

Below it is a small blank text section. It copies characters that look empty, such as the Hangul filler, the Braille blank and the zero-width space, for places that do not accept an empty name or message. Everything happens on your device. To style the text first, try [[fancy-text]]; to tidy or change the case afterwards, [[case-converter]] or [[list-converter]].

## How to use it

1. Type or paste the text to repeat.
2. Set how many times, and what goes between copies.
3. Tick Number each copy if you want 1. 2. 3. in front.
4. Press Copy or Download .txt. For blank text, press the button for the character you want.

## What each setting does

- **Repeat how many times**: from 1 to 10,000.
- **Put between copies**: nothing, a space, a new line, a comma with a space, or your own text. In your own text, \n means a new line and \t a tab.
- **Number each copy**: puts "1. ", "2. " and so on before each copy.
- **How many characters** (blank text): how many invisible characters to copy, 1 to 1000.

## Worked example

Type "hi", set 3 times, separator a new line and tick Number each copy. You get three lines: "1. hi", "2. hi" and "3. hi". Turn numbering off and choose a comma, and you get "hi, hi, hi".

## FAQs

**Why does it stop before my number?** The result is limited to 10,000 copies and about 5 million characters. A long text repeated 10,000 times can reach that, and the tool tells you when it stopped.

**Where does blank text work?** It depends on the app. Many accept the Hangul filler or Braille blank in names or bios, but apps change their rules and some remove these characters, so try it. Do not use blank text to mislead anyone.

**Is it the same as a space?** No. A normal space is often trimmed or refused. These are different characters that look empty.

**Is my text uploaded?** No. It is made in your browser and never sent anywhere.
