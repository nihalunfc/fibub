---
name: Braille translator
num: 3730
shelf: everyday
code: T1530
section: reading-help
title: "Braille translator: text to braille and braille to text (Grade 1)"
summary: "Type text and get Unicode braille cells you can copy, or paste braille and read it as text. Grade 1 (uncontracted) English braille only, with a printable dot chart."
status: live
ads: false
order: 3730
icon: book
works: offline
updated: 2026-12-08
related: [morse-code-translator, dyslexia-friendly-reader, reading-ruler]
sources:
  - "Unicode Standard, Braille Patterns block (U+2800 to U+28FF): the 6-dot cell codes used here. unicode.org, checked 2026-12-08."
  - "Unified English Braille (UEB) rules for Grade 1: letters, number sign, capital sign, capital word indicator, grade 1 symbol indicator and punctuation. International Council on English Braille, iceb.org, checked 2026-12-08. fibub uses only the uncontracted part; check the official source for the full code."
  - "Dot drawings are fibub's own."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: convert, label: "Translate" }
  - { icon: copy, label: "Copy" }
  - { icon: file, label: "Print" }
---

## What it does

This page turns ordinary text into **Grade 1 braille**, also called uncontracted braille: every letter, number and punctuation mark gets its own cells, with no short forms. It shows the result as Unicode braille characters (such as ⠓⠑⠇⠇⠕) that you can copy into a document, a label or a message, and as a drawn dot chart you can print. You can also go the other way: paste braille, or build it cell by cell with the six dot buttons, and read it as text.

**This is not Grade 2.** Most braille books, signs and exams use contracted (Grade 2) braille, where common words and letter groups are shortened. This tool does not do that, so it is good for learning, labels, puzzles, names and short notes, but it is not a replacement for a certified braille transcriber. Unicode braille on screen is also not a physical embosser file; a screen reader or braille display may read it differently. For a similar code, see [[morse-code-translator]]; for easier reading on screen, try [[dyslexia-friendly-reader]] or [[reading-ruler]].

## How to use it

1. Choose **Text to braille** or **Braille to text**.
2. Type or paste into the box. The result appears as you type.
3. Press **Copy result** to copy the braille (or the text).
4. Under the result, the **dot chart** shows each cell as six dots, filled dots being raised. Press **Print dot chart** for a paper copy.
5. Open **Dot pad** to build braille by tapping dots 1 to 6 and adding the cell. Open **Reference chart** for the whole alphabet and numbers.

## What each part does

- **Capital sign** (dot 6): one capital letter follows. Two of them (a capital word) mean a whole all-capitals word such as NASA.
- **Number sign** (dots 3456): the letters a to j after it mean the digits 1 to 9 and 0, until the next space. A decimal point is dot 46 and a comma inside a number is dot 2.
- **Letter sign** (dots 56): used when a letter a to j comes straight after a number, so it is not read as a digit.
- **Unknown characters** (emoji, accents, symbols) are left out and listed, so you can see what was not translated.
- In Braille to text, a cell the tool does not know is shown as a question mark.

## Worked example

Type `Hello 42`. The H gets the capital sign, so the result is ⠠⠓⠑⠇⠇⠕⠀⠼⠙⠃: capital sign and h, e, l, l, o, a blank cell, then the number sign, d (4) and b (2). Reading that braille back gives Hello 42. And `NASA` becomes ⠠⠠⠝⠁⠎⠁, two capital signs then n, a, s, a.

## FAQs

**Is this Grade 2 braille?** No. It is Grade 1 only, with every letter written out. Grade 2 needs many contraction rules.

**Can I emboss this?** The Unicode text is for screens and printing. Embossers and braille displays need their own file or table settings; ask the maker.

**Why is a space shown as a blank cell?** Braille uses an empty cell (U+2800) for a space so the characters line up. Normal spaces also work when pasting.

**Does it work offline?** Yes. Nothing you type is sent anywhere.
