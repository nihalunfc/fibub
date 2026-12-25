---
title: "How a pixel becomes a colour code, and what a photo palette really shows"
seoTitle: "How a pixel becomes a colour code (HEX, RGB, HSL)"
summary: "How red, green and blue values turn into HEX and HSL, why a palette from a photo blends colours, and why your screen may show a photo's colour differently."
tools: [image-colour-picker, colour-converter, photo-palette, contrast-checker]
updated: 2026-12-06
sources:
  - "HEX, RGB and HSL notation: CSS Color Module Level 4 (W3C), w3.org/TR/css-color-4, checked 2026-12-08."
  - "Palette: median cut colour quantisation (Heckbert, 1982), as described on Wikipedia's Median cut page, en.wikipedia.org/wiki/Median_cut, checked 2026-12-08. Colours come from the picture's pixels as your browser draws them; screens, colour profiles and photo edits can change how a colour looks."
---

Every spot on a screen photo is stored as three numbers, and the codes designers paste into a stylesheet are just those numbers written another way. This guide explains how the codes work, what the palette under a photo is doing, and why two apps can disagree about "the same" colour. It is for web designers, students, crafters matching paint, and anyone building a theme from a picture. Once you have a code, [[colour-converter]] changes its format, [[photo-palette]] gives a palette alone, and the [[contrast-checker]] tells you whether text will be readable on it.

## What it is

A screen pixel mixes red, green and blue light. Each of the three is a number from 0 to 255, so there are 256 x 256 x 256, about 16.8 million, possible colours.

- **RGB** writes the three numbers: rgb(46, 139, 87).
- **HEX** writes the same three numbers in base 16, two digits each. 46 is 2E, 139 is 8B and 87 is 57, so the code is #2E8B57.
- **HSL** describes the colour the way people think of it. **Hue** is the angle on a colour wheel from 0 to 359 (0 is red, 120 green, 240 blue). **Saturation** is how strong the colour is, and **lightness** runs from black at 0% to white at 100%.

A **palette** answers a different question: which few colours stand for the whole picture? The picker uses **median cut**. It puts every pixel in one group, finds the colour channel (red, green or blue) with the widest spread, sorts the pixels by it, and cuts the group in two at the middle. It repeats on the group that is still the most spread out until it has the number of groups you asked for, then shows the average colour of each group and its share of the picture.

## How to use it

1. Press **Choose a photo**, or **Try an example** to practise.
2. Tap or click a spot. A ring marks it and its codes appear.
3. Set **Sample size** to 3 or 5 pixels if the spot is grainy, so a small square is averaged.
4. Press Copy next to the HEX, RGB or HSL code. Your last 12 picks stay in a row to tap again.
5. Choose how many palette colours you want, from 3 to 10, and tap a swatch to copy its HEX code.

## A worked example

You tap a green leaf and read rgb(46, 139, 87).

- **HEX:** 46 = 2E, 139 = 8B, 87 = 57, so **#2E8B57**.
- **HSL:** green is the largest value, so the hue sits in the green zone: **hsl(146, 50%, 36%)**.
- **Text colour:** white text suits it, because the colour is fairly dark (its brightness is about 0.2126 x 46 + 0.7152 x 139 + 0.0722 x 87, which is 115, under 140).

Now a made-up example for the palette: a picture that is 75% blue (#1E90FF) and 25% white. Ask for two colours and you do not get 75% and 25%. The cut is at the middle pixel, so one group is half the picture and pure blue, and the other group is the remaining blue plus all the white, which averages to a pale blue, #8FC8FF, also 50%. A palette is a summary, so ask for enough colours to separate the ones you care about.

## Checked with the tools

The leaf codes were run through the picker's own code (`src/lib/everyday/image-colour-picker.ts`): `toHex()`, `toRgbText()` and `toHslText()` gave #2E8B57, rgb(46, 139, 87) and hsl(146, 50%, 36%), `textOn()` chose white, and `medianCut()` gave #1E90FF at 50% and #8FC8FF at 50% for the 75/25 picture.

For the chart I built a made-up 60 by 40 picture (sky gradient, green hill, orange sun, a little random noise) and ran `medianCut()` for 1 to 10 colours (the page offers 3 to 10; the code accepts fewer). The error is the average distance from each pixel to the nearest palette colour. One colour leaves a large error, two or three remove most of it, and after about six the line goes flat, because what is left is the random noise I added.

<!-- fig:palette -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="For a made-up picture, one colour leaves an average error of 104.5 RGB steps; ten colours bring it down to 19.3." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How close a palette gets to the picture</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How close a palette gets to the picture</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.1" y2="188.1" style="stroke:var(--line)"/><text x="52" y="192.1" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="142.2" y2="142.2" style="stroke:var(--line)"/><text x="52" y="146.2" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="96.3" y2="96.3" style="stroke:var(--line)"/><text x="52" y="100.3" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="50.4" y2="50.4" style="stroke:var(--line)"/><text x="52" y="54.4" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="112.2" x2="112.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="112.2" y="251" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="166.4" x2="166.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="166.4" y="251" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="220.7" x2="220.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="220.7" y="251" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="274.9" x2="274.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="274.9" y="251" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="329.1" x2="329.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="329.1" y="251" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="383.3" x2="383.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="383.3" y="251" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="437.6" x2="437.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="437.6" y="251" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="491.8" x2="491.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="491.8" y="251" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Colours asked for in the palette</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Average colour error (0 to 441)</text><path d="M58 42.1L112.2 149.9L166.4 167L220.7 187L274.9 193L329.1 198.4L383.3 198.4L437.6 198.4L491.8 198.6L546 198.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="42.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="112.2" cy="149.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="166.4" cy="167" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="220.7" cy="187" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="274.9" cy="193" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="329.1" cy="198.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="383.3" cy="198.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="437.6" cy="198.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="491.8" cy="198.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="198.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. medianCut() run on a made-up 60 by 40 picture (sky, hill, sun, light noise) for 1 to 10 colours. The error is the average straight-line distance in red, green, blue steps from each pixel to the nearest palette colour.</figcaption></figure>
<!-- /fig:palette -->

## Where it is used

- **Web and app design.** Pull brand or accent colours from a product photo, then check contrast.
- **Crafts and decorating.** Match yarn, paint or fabric to a picture, remembering that screens differ from real materials.
- **Teaching.** Show how pictures are made of numbers, or how a few colours can summarise an image.
- **Accessibility.** Test whether two picked colours are far enough apart for text and background.

## Common mistakes

- **Trusting one pixel.** Photos have grain. Sample 3 or 5 pixels for a steadier colour.
- **Expecting paint-shop accuracy.** Lighting, camera and colour profiles change what a photo records. Use the code as a starting point.
- **Asking for too few palette colours.** Two colours blend. Use 5 or more for a varied picture.
- **Mixing up HEX and RGB order.** Both go red, green, blue. #2E8B57 is not the same as #572E8B.

## Questions people ask

**Why does a code look different in another app?** Apps can apply colour profiles, which map the numbers to the screen differently. The picker reads the pixel values your browser gives it.

**What is the difference between HSL and HSV?** Both use hue. HSL's lightness runs from black through the pure colour to white, while HSV's value only runs from black to the pure colour. fibub shows HSL, as CSS does.

**Can I get a colour name?** Not from the codes alone. A code is exact; names are loose, so use the code in anything that has to match.
