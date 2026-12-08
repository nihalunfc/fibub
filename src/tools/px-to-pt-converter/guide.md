---
name: PX to pt converter
num: 4329
shelf: documents
code: T2029
section: text-tools
title: "PX to pt converter: px, pt, em, rem, inches and mm"
summary: "Convert px to pt, em, rem, %, inches, mm and cm at the DPI and font size you choose, with a table of common font sizes."
seoTitle: "PX to pt converter: free online, with em and rem"
status: live
ads: false
order: 4329
icon: ruler
works: offline
updated: 2026-12-08
related: [css-generator, screen-size-calculator, unit-converter]
sources:
  - "CSS Values and Units Level 3, absolute lengths: 1in = 2.54cm = 96px, 1pt = 1/72 in, 1pc = 1/6 in; read at w3.org/TR/css-values-3 on 2026-12-08. em and rem are relative to font sizes you set (browsers default to 16 px; not re-checked per browser)."
flow:
  - { icon: pencil, label: "Value" }
  - { icon: sliders, label: "DPI, font" }
  - { icon: ruler, label: "All units" }
  - { icon: copy, label: "Copy" }
---

## What it does

Type a size in any unit and see it in all the others at once: px, pt, pc, em, rem, %, inches, mm and cm. It is for designers moving a layout to print, developers turning a design in points into CSS, and anyone who needs 12 pt in pixels or 1.5 rem in points.

Two settings change the answer. DPI sets how many pixels make an inch (96 on the web). The font sizes set what 1 rem and 1 em mean. A table of common font sizes follows your settings. For other CSS jobs open the [[css-generator]], and the [[screen-size-calculator]] and [[unit-converter]] cover screens and everyday units.

## How to use it

1. Type the value and choose the unit it is in.
2. Read every other unit in the grid below.
3. Open Settings to change DPI, the root font size or the parent font size.
4. Copy the result, or use the table of common sizes.

## What each setting does

- **DPI**: pixels per inch. 96 is the CSS standard, where 1 pt is 1.333 px. At 72 DPI, 1 px equals 1 pt (many print design apps). At 300 DPI, 1 inch is 300 px.
- **Root font size**: the size of 1 rem. Browsers start at 16 px, but a page or a user's browser can change it.
- **Parent font size**: the size of 1 em and of 100%. It is the font size of the element the text sits in.

## Worked example

On the web, 12 pt is 12 × 96 ÷ 72 = **16 px**, which is 1 rem or 1 em at the default sizes, 100%, 0.1667 in and 4.2333 mm. A 24 px heading in a parent of 20 px is 18 pt, 1.2 em, 1.5 rem (against a 16 px root) and 120%. For a print file at 300 DPI, 1 inch is 300 px and 72 pt.

## FAQs

**Why does 12 pt equal 16 px?** CSS defines 1 inch as 96 px and 72 pt, so 1 pt is 96/72 = 1.333 px.

**Is rem the same as em?** Rem follows the page's root size; em follows the parent element, so it can compound when nested.

**Do screens really have 96 pixels per inch?** No. It is a CSS reference, not the real density of your screen. Use mm results for print with care and check the official source for your output.

**Which unit should I use?** Rem for text that respects the user's browser size, px for fine borders, pt for print styles.
