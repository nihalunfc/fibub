---
name: Big number calculator
num: 3718
shelf: everyday
code: T1588
section: maths-calcs
title: "Big number calculator: exact maths with huge numbers"
summary: "Add, subtract, multiply, divide, power, factorial up to 5000, square root, GCD and LCM on numbers of any size with no rounding errors, plus digit count and scientific notation."
status: live
ads: false
order: 3718
icon: calculator
works: offline
updated: 2026-12-08
related: [scientific-calculator, fraction-calculator, percentage-calculator]
sources:
  - "Arbitrary-precision integer arithmetic: ECMAScript BigInt (MDN Web Docs, checked 2026-12-08). Decimals are stored as a whole number and a count of decimal places, so results are exact."
  - "Factorial, GCD (Euclid's algorithm), LCM and integer square root: standard number theory (any discrete-maths text; see also Wolfram MathWorld pages for Factorial and Greatest Common Divisor, checked 2026-12-08). Rounding: half away from zero."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: calculator, label: "Operation" }
  - { icon: sigma, label: "Result" }
  - { icon: copy, label: "Copy" }
---

## What it does

An ordinary calculator keeps about 15 digits and then rounds, so 2^100 or 30! comes out as a rounded power of ten. This big number calculator keeps every digit. It adds, subtracts, multiplies, divides, finds remainders, raises to whole-number powers, takes factorials up to 5000, square roots to as many decimal places as you like, and finds the GCD and LCM of two whole numbers.

For each answer it counts the digits and shows scientific notation. Decimals are handled exactly too, so 0.1 + 0.2 is 0.3. For everyday maths use [[scientific-calculator]], and for ratios try [[fraction-calculator]] or [[percentage-calculator]].

## How to use it

1. Pick an operation.
2. Type Number A, and Number B if the operation needs one. Long numbers can be pasted.
3. For division, square roots and negative powers, set the decimal places.
4. Read the result, the digit count and the scientific notation. Copy result copies the full number.

## What each setting does

- **Decimal places**: how many digits after the point for division, square root and negative powers. The result is rounded, and trailing zeros are dropped.
- **Remainder**: A mod B has the sign of A, like the % operator in most languages.
- **Power**: B must be a whole number. A result over 200,000 digits is refused to keep your browser responsive.
- **Factorial**: A must be a whole number from 0 to 5000. 5000! has 16,326 digits.
- **Scientific notation**: shows up to 20 significant digits, rounded.

## Worked example

Choose Power with A = 2 and B = 100. The answer is 1267650600228229401496703205376, which has 31 digits and is about 1.2676506002282294 × 10^30. Choose Divide with A = 1, B = 7 and 30 places to get 0.142857142857142857142857142857. Subtract 98765432109876543210 from 12345678901234567890 and you get -86419753208641975320.

## FAQs

**Why not just use a normal calculator?** Normal calculators use floating-point numbers with about 15 to 17 correct digits. Beyond that the answer is rounded or shown as 1.2676506e30. This tool keeps every digit.

**Is there a size limit?** Add, subtract and multiply have no fixed limit, only your device's memory. Factorial stops at 5000, powers at 200,000 digits and decimal places at 10,000.

**Is division exact?** Division is rounded to the places you choose, half away from zero. Everything else is exact.

**Can I use decimals?** Yes for add, subtract, multiply, divide, remainder, power (whole exponent) and square root. GCD, LCM and factorial need whole numbers.

**Does my input leave the page?** No. All the maths runs in your browser.
