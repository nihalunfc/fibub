---
name: Online ruler
num: 3581
shelf: everyday
code: T1481
section: measures
title: "Online ruler: free true-size ruler in cm, mm and inches"
summary: "A ruler on your screen in centimetres, millimetres and inches. Match a bank card or type your screen size once so it shows true size, then drag a mark to measure."
status: live
ads: false
order: 3581
icon: ruler
works: offline
updated: 2026-12-07
related: [screen-size-calculator, unit-converter, shoe-size-converter]
sources:
  - "Bank card size: ISO/IEC 7810 ID-1, 85.60 x 53.98 mm (iso.org), checked 2026-12-07. 1 inch = 25.4 mm exactly. Check the official source."
flow:
  - { icon: ruler, label: "Calibrate" }
  - { icon: pointer, label: "Drag mark" }
  - { icon: eye, label: "Read size" }
---

## What it does

This online ruler draws a ruler with centimetres and millimetres on one edge and inches in sixteenths on the other. Hold a small object up to the screen, or lay a phone flat on your desk, and read its size straight off the ruler. You can also drag a measuring mark along the ruler and read the distance in mm, cm and inches, including the nearest fraction of an inch.

Browsers do not know how big a pixel really is on your screen, so a ruler on a web page is only true to size after calibration. There are two ways. You can resize a grey box until it matches a bank card, or you can type your screen's diagonal and the app works out the pixel size. It is accurate to about a millimetre when done carefully. For screen maths see [[screen-size-calculator]], to convert a measurement use [[unit-converter]], and for footwear [[shoe-size-converter]].

## How to use it

1. Under "Calibrate", choose "Match a bank card". Hold a card against the screen and drag the black corner square (or move the slider) until the grey box is the same size as the card.
2. On a phone, match the card's short side, because the long side may be wider than the screen.
3. Choose Horizontal or Vertical and put the object next to the ruler.
4. Click or drag on the ruler to place the mark and read the number above it.

## What each setting does

- **Match a bank card**: ID-1 cards (bank, ID and loyalty cards) are 85.60 x 53.98 mm. Long side or short side, whichever fits your screen.
- **Type my screen size**: pixels per millimetre is the diagonal length in pixels divided by the diagonal in inches, then by 25.4. Width and height are pre-filled in CSS pixels from your browser.
- **Remember my calibration on this device**: off by default. When ticked, only the pixels-per-millimetre number is saved in this browser. "Clear saved calibration" removes it.
- **Direction**: horizontal for flat objects across a laptop, vertical for tall items on a monitor or phone.
- **Arrow keys**: move the mark by 1 mm, or 10 mm with Shift.

## Worked example

You have a 13.3 inch laptop whose screen is 1920 by 1080 pixels. The diagonal is about 2202.9 pixels, so the screen has 165.6 pixels per inch, or 6.52 pixels per millimetre. Choose "Type my screen size", enter 13.3, 1920 and 1080, and the ruler uses 6.52 pixels per mm. A bank card held to the screen should then be 85.6 mm, about 3 3/8 inches, long on the ruler. If it is not, use the card method instead, as the stated screen size may be slightly off.

## FAQs

**Why does it need calibration?** A CSS pixel is not a fixed length. It depends on screen size, resolution and display scaling, and browsers do not report the true size.

**Why did the size change when I zoomed?** Zooming changes how big a CSS pixel looks. Calibrate again at your usual zoom.

**Is a bank card exactly the same size everywhere?** Yes, ID-1 cards worldwide are 85.60 x 53.98 mm. A worn card may be a hair off.

**Can I measure something taller than the screen?** No. The ruler only goes as far as your screen. Use a real tape measure for longer things.

**Is anything sent anywhere?** No. Only if you tick "Remember", a single number stays in your browser.
