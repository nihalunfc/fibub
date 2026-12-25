---
name: CSS generator
num: 3516
shelf: everyday
code: T1416
section: web-colours
title: "CSS Generator: box shadow, gradient, border radius and clamp() generator"
summary: "Make layered box shadows, rounded corners, linear and radial gradients and fluid clamp() font sizes with a live preview, then copy the CSS."
status: live
ads: false
order: 3516
icon: sliders
works: offline
updated: 2026-12-07
related: [colour-converter, contrast-checker, code-beautifier, px-to-pt-converter]
sources:
  - "CSS syntax from the W3C specifications: Backgrounds and Borders, Images, and Values and Units (checked 2026-12-07). Check the official source and MDN for browser support."
flow:
  - { icon: sliders, label: "Adjust" }
  - { icon: eye, label: "Preview" }
  - { icon: copy, label: "Copy CSS" }
---

## What it does

Four bits of CSS that are tedious to write by hand: layered box shadows, rounded corners, gradients, and font sizes that grow smoothly with the screen using `clamp()`. Change the controls, watch the preview box react, and copy the finished line. Everything runs in your browser and nothing is uploaded.

The page itself stays plain on purpose; only the preview box shows your design. Once you have the colours right, check them with [[contrast-checker]], convert them with [[colour-converter]], and tidy the stylesheet with [[code-beautifier]].

## How to use it

1. Pick Box shadow, Border radius, Gradient or Fluid font size.
2. Adjust the controls. The preview changes as you type.
3. Press Copy CSS and paste it into your stylesheet.

## What each setting does

- **Shadow X and Y**: how far the shadow moves sideways and down. Negative numbers go left and up.
- **Blur**: how soft the edge is. 0 is a hard edge.
- **Spread**: grows or shrinks the shadow before blurring.
- **Opacity**: how see-through the shadow is. Soft shadows often sit between 0.05 and 0.3.
- **Inside**: draws the shadow inside the box (inset).
- **Layers**: several light shadows look more natural than one heavy one.
- **Border radius**: each corner separately, or all four together. Use % for pills and circles.
- **Gradient angle**: 0 degrees points up, 90 to the right. Radial gradients spread from the centre.
- **Fluid font size**: sets a smallest and largest size and the screen widths between which the text grows.

## Worked example

Smallest size 16 px, largest 24 px, growing between 320 px and 1280 px screens. The result is `clamp(1rem, 0.833rem + 0.833vw, 1.5rem)`: never smaller than 1rem, never larger than 1.5rem, and growing at 0.833% of the screen width in between. A box shadow of 0, 4 px, 12 px blur in black at 25% opacity is written `0 4px 12px 0 rgb(0 0 0 / 0.25)`.

## FAQs

**Why rem in clamp()?** rem follows the reader's own font size setting, which is kinder than fixed pixels. The tool assumes the usual 16 px base.

**Does clamp() work in every browser?** It works in all current major browsers (checked 2026-12-07). Check the official source for older ones.

**Why is my shadow hard to see?** Raise the opacity or blur, or put the box on a coloured background.

**Can I use several gradient stops?** Yes. Add colour stops and set each position.
