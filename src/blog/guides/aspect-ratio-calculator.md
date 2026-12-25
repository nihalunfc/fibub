---
title: "What aspect ratio means, and why black bars and stretched pictures happen"
seoTitle: "What Aspect Ratio Means and Why Black Bars Appear"
summary: "How width and height make an aspect ratio, how to shrink a picture without squashing it, and why wide films and phone videos get bars on the side or top."
tools: [aspect-ratio-calculator, image-resizer, screen-size-calculator, photo-print-sizer]
updated: 2026-12-08
sources:
  - "Standard arithmetic: ratio = width / height; simplifying divides both numbers by their greatest common divisor. Common shapes such as 16:9, 4:3, 3:2 and 2.39:1 are industry conventions. No outside rates."
---

A photo looks squashed, a film has black bars, a phone video sits in a thin strip in the middle of a TV: all three are the same idea, the aspect ratio. This guide is for anyone who edits photos, makes video or just wonders why the picture never quite fits. To change an actual image file, use the [[image-resizer]]; to find the sharpness and size of a screen, try [[screen-size-calculator]]; and to plan prints, see [[photo-print-sizer]].

## What it is

The **aspect ratio** is the width compared with the height. It is written as two numbers with a colon, such as 16:9, or as one number with ":1" after it, such as 2.39:1. They mean the same thing: 16:9 is 1.78 wide for every 1 high.

**Simplifying.** Divide both numbers by their greatest common divisor. 1920 and 1080 are both divisible by 120, which gives 16 and 9. Some sizes do not simplify neatly: 1366 by 768 is 683:384, but it is within 0.1 percent of 16:9, so people call it 16:9.

**Resizing without stretching.** If the ratio is r (width divided by height), then the new height is the new width divided by r, and the new width is the new height times r. A 4000 by 3000 photo is 4:3, so at 1600 wide it is 1600 / 1.333 = 1200 high. Change only one side and the picture is squashed or stretched.

**Fitting one shape inside another.** When the picture is wider than the screen, it fills the width and leaves bars at the top and bottom: a **letterbox**. When it is taller, it fills the height and leaves bars at the sides: a **pillarbox**. The size of each bar is half the leftover space.

## How to use it

1. Type the width and height of your picture to see its ratio and the closest common one.
2. Tap a ratio chip, or type your own, in the resize box. Type a new width or a new height and the other side fills in.
3. For bars, type the screen size and the picture's ratio. The drawing and numbers show the bars.
4. Round to whole pixels, and to an even number if your video editor asks for it.

## A worked example

You have a film at 2.39:1 and a 1920 by 1080 screen. The film is wider than the screen (2.39 against 1.78), so it fills the width: 1920 wide and 1920 / 2.39 = 803 pixels high. The leftover is 1080 - 803.3 = 276.7 pixels, so each bar is about 138 pixels, a little over 12 percent of the screen height at the top and again at the bottom.

A 4:3 picture goes the other way. On the same screen it fills the height, so it is 1080 high and 1440 wide, with bars of 240 pixels on each side. A vertical phone video at 9:16 is only 608 pixels wide, with bars of about 656 pixels on each side. It uses just 32 percent of the width.

## Checked with the tools

Every number above comes from the tool's own code (`src/lib/everyday/aspect-ratio-calculator.ts`) in Node: `simplify()` (1920 and 1080 give 16:9), `nearestCommon()` (1366 by 768 gives 16:9), `heightFor()` (1600 wide at 4:3 is 1200) and `fit()` for the bars. The chart runs `fit()` for picture ratios from 1:1 to 2.6:1 on a 1920 by 1080 screen and plots how much of the screen the picture fills.

<!-- fig:fill -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="A 16:9 picture fills 100 % of a 16:9 screen. A 4:3 picture fills 75.9 % near 1.35, a 2.39:1 film 74 % and a 9:16 phone video 32 %." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of a 1920 x 1080 screen a picture fills</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of a 1920 x 1080 screen a picture fills</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="193.6" y2="193.6" style="stroke:var(--line)"/><text x="52" y="197.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="112.8" y2="112.8" style="stroke:var(--line)"/><text x="52" y="116.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="174.2" x2="174.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="174.2" y="251" text-anchor="middle" style="fill:var(--muted)">1.0</text><line x1="290.4" x2="290.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="290.4" y="251" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="406.6" x2="406.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="406.6" y="251" text-anchor="middle" style="fill:var(--muted)">2.0</text><line x1="522.8" x2="522.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="522.8" y="251" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Picture ratio (width / height)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Screen filled (%)</text><line x1="354.9" x2="354.9" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="358.9" y="44" text-anchor="start" style="fill:var(--muted)">16:9 fills all</text><line x1="497.2" x2="497.2" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="501.2" y="44" text-anchor="start" style="fill:var(--muted)">2.39:1</text><path d="M58 177.2L116.1 148.8L174.2 120.3L185.8 114.6L197.4 109L209 103.3L220.7 97.6L232.3 92L243.9 86.3L255.5 80.7L267.1 74.8L278.8 69.2L290.4 63.5L302 57.9L313.6 52.2L325.2 46.5L336.9 40.9L348.5 35.2L360.1 34.4L371.7 39.9L383.3 44.9L395 49.8L406.6 54.4L418.2 58.9L429.8 62.9L441.4 66.9L453 70.8L464.7 74.4L476.3 77.9L487.9 81.1L499.5 84.3L511.1 87.3L522.8 90.4L534.4 93.2L546 95.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>How much of a 1920 x 1080 screen a picture covers for each picture ratio, from fit() in the calculator. The curve peaks at 100 percent at 16:9 (1.78): wider pictures get letterbox bars, narrower ones get pillarbox bars.</figcaption></figure>
<!-- /fig:fill -->

## Where it is used

- **Photography and print.** 3:2 photos do not fit 5 by 7 inch frames without cropping.
- **Video.** Choosing an export size, and deciding between cropping and bars.
- **Web design.** Reserving space for images and embedded video so a page does not jump.
- **Social posts.** Each platform prefers a few shapes, so a post often needs a crop.

## Common mistakes

- **Changing only the width.** The picture gets stretched. Type the new width and let the height follow.
- **Mixing up 16:9 and 9:16.** They are the same shape turned on its side.
- **Rounding too early.** Keep decimals in the working and round the final pixels.
- **Odd pixel counts for video.** Many video formats need even sizes.
- **Calling 2.39:1 "21:9".** Close, but 21:9 is 2.33, so the bars differ a little.

## Questions people ask

**Is it better to crop or to add bars?** Cropping fills the screen but loses the edges; bars keep everything. A tall subject close to the edge is a good reason for bars.

**Why do some TVs stretch pictures?** A "zoom" or "stretch" mode scales one direction more than the other to avoid bars. It makes people look wider than they are.

**Can an aspect ratio be a decimal?** Yes. 1.85:1 and 2.39:1 are cinema shapes written that way.
