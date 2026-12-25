---
name: Aspect ratio
num: 4084
shelf: everyday
code: T1784
section: images-icons
title: "Aspect ratio calculator: simplify, resize and find black bars"
seoTitle: "Aspect Ratio Calculator: Resize and Keep the Ratio"
summary: "Simplify a width and height to a ratio like 16:9, resize without stretching, and see the black bars when a wide film is shown on a 16:9 screen."
status: live
ads: false
order: 4084
icon: crop
works: offline
updated: 2026-12-08
related: [image-resizer, screen-size-calculator, photo-print-sizer, projector-throw-calculator, ratio-calculator]
sources:
  - "Standard arithmetic: ratio = width / height; simplifying divides both by their greatest common divisor. Common ratios (16:9, 4:3, 3:2, 21:9, 2.39:1 and others) are widely used industry shapes, not rules. No outside rates."
flow:
  - { icon: ruler, label: "Size" }
  - { icon: crop, label: "Ratio" }
  - { icon: calculator, label: "Resize" }
  - { icon: check, label: "Bars" }
---

## What it does

The aspect ratio is how wide a picture is compared with how tall it is. This page does three jobs. It turns a width and height into the simplest ratio (1920 by 1080 is 16:9). It resizes a picture to a new width or height without stretching it. And it shows what happens when a picture of one shape sits in a screen of another: the black bars on the top and bottom (letterbox) or the sides (pillarbox).

Everything runs in your browser. To actually resize an image file, use the [[image-resizer]]; to find a screen's size and sharpness, try [[screen-size-calculator]]; for print shapes, see [[photo-print-sizer]].

## How to use it

1. In step 1 type a width and a height. The ratio shows at once; if it is a little off a common ratio (1366 by 768) it tells you the closest one.
2. In step 2 type the ratio to keep, or tap one of the chips, then a new width or a new height. The other side fills in.
3. In step 3 type your screen size and the picture's ratio, for example 2.39:1 for a wide film. A small drawing shows the bars and the text gives their size in pixels.
4. Press Copy result to paste the lot.

## What each setting does

- **Ratio chips**: the shapes people ask for most, from 1:1 to 21:9, and the tall versions for phone video.
- **Ratio to keep**: type 16:9, 16/9 or just 1.78.
- **New width / new height**: whichever you typed last drives the other.
- **Picture ratio** (step 3): the shape of the film or photo you want to fit on the screen.

## Worked example

1920 by 1080 divides by 120 to give 16:9. A 1280 pixel wide copy at 16:9 is 720 pixels high. A 2.39:1 film on a 1920 by 1080 screen is 1920 wide and 803 high, which leaves bars of about 138 pixels at the top and bottom.

## FAQs

**Why does 1366 by 768 not simplify neatly?** It is 683:384 exactly, but it is the standard laptop shape and is treated as 16:9 (within 0.1 percent).

**Should I crop or add bars?** Cropping loses the edges; bars keep everything. Resizing without keeping the ratio stretches the picture, which almost always looks wrong.
