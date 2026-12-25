---
name: Roman numeral converter
num: 3279
shelf: everyday
code: T1260
section: encode-decode
title: "Roman numeral converter: numbers to Roman and back, with steps and years"
summary: "Change a number from 1 to 3,999,999 into Roman numerals and back, with each step shown, and checks that tell you why a numeral is wrong. Includes a year and date mode."
status: live
ads: false
order: 3279
icon: calculator
works: offline
updated: 2026-12-05
related: [number-base-converter, text-encoder, morse-code-translator, date-calculator]
sources:
  - "Rules are the standard subtractive notation (I, V, X, L, C, D, M; IV, IX, XL, XC, CD, CM). Numbers over 3,999 use a bar over a letter to multiply by 1,000, a long-standing convention."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: calculator, label: "Convert" }
  - { icon: table, label: "Steps" }
  - { icon: copy, label: "Copy" }
---

## What it does

Roman numerals write numbers with seven letters: I is 1, V is 5, X is 10, L is 50, C is 100, D is 500 and M is 1,000. This converter turns a number into Roman numerals and Roman numerals into a number, and shows each step so you can learn the pattern. It checks what you type: a numeral such as IIII or VX is not valid in the standard form, and the tool tells you why instead of guessing.

Plain letters stop at 3,999 (MMMCMXCIX). For bigger numbers Romans put a bar over a letter to multiply it by 1,000, so a barred IV is 4,000, up to 3,999,999 here. Type a barred part in brackets, for example (XII)CCCXLV for 12,345. A year and date mode writes a year such as 2026 as MMXXVI and a full date as day.month.year, the way it appears on buildings and film credits. For other number systems use the [[number-base-converter]], to turn text into other codes the [[text-encoder]], and for days between dates the [[date-calculator]].

## How to use it

1. Open **Number to Roman**, type a whole number, and read the answer and the steps.
2. Open **Roman to number**, type letters (any case), and read the value.
3. Open **Year or date** and pick a date or type a year.
4. Press **Copy result**; bars are copied as combining overline marks.

## What each setting does

- **Steps**: the number to Roman side takes the biggest value that still fits each time; the Roman to number side adds each part.
- **Subtractive pairs**: a smaller letter before a bigger one is subtracted (IV is 4, XC is 90).
- **Brackets**: mark the barred, times-1,000 part.
- **Limits**: whole numbers only, 1 to 3,999,999; there is no zero.

## Worked example

Convert 1994. 1,000 is M, 900 is CM, 90 is XC and 4 is IV, so the answer is MCMXCIV, and adding 1000 + 900 + 90 + 4 gives 1994 back. The number 12,345 is (XII)CCCXLV, which is 12,000 plus 345. The year 2026 is MMXXVI.

## FAQs

**Why is IIII wrong?** The standard form writes 4 as IV. Some old clocks show IIII, but the usual rule allows at most three equal letters in a row.

**Is there a zero?** No. Romans had no symbol for zero in this system.

**Why do I see a line over letters?** That is the bar, meaning times 1,000.

**Do I need internet?** No, it works offline once the page has loaded.
