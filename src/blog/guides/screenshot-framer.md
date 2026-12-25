---
title: "Why framed screenshots look polished: padding, shadows and fitting a fixed size"
seoTitle: "Why framed screenshots look polished: padding and size"
summary: "How padding, a plain background, rounded corners and a soft shadow make a screenshot read clearly, and how a 1200 x 630 or square size shrinks it to fit."
tools: [screenshot-framer, image-resizer, image-splitter, photo-watermark]
updated: 2026-12-06
sources:
  - "Output size presets are common sizes: 1200 x 630 (link-preview image), 1920 x 1080 and 1280 x 720 (16:9), 1080 x 1080 and 1080 x 1350 (social posts). Frames are fibub's own plain drawings and copy no brand's design."
---

A raw screenshot in a slide or post often looks unfinished: a white app window on a white page seems to have no edge. Framing fixes that with space, a plain background, a soft shadow and a size that fits. This article explains why each works and what happens when the picture must fit a fixed size. If the screenshot is too big to start with, shrink it with the [[image-resizer]]; to cut a long scrolling capture into parts, use the [[image-splitter]]; to stamp your name on the result, try [[photo-watermark]].

## What it is

**Padding** is empty space around the screenshot, like the mount around a framed print: the eye needs a margin to see where a picture ends. It is measured in pixels of the final image.

**A background colour** fills the padding. A light tint separates a white window from a white page; a dark one suits dark-mode screenshots.

**A shadow** fakes a little depth: a soft, dark copy of the shape, blurred and pushed down. The framer offers Subtle (24 px blur, 10 px down, 18% black) and Stronger (48 px blur, 20 px down, 28% black). It is never a coloured glow.

**A frame** tells the viewer what they are looking at: a browser frame adds a 36 px bar on top, a phone frame a 16 px dark border all round.

**Fitting a fixed size** is where the maths comes in. For an exact size such as 1200 x 630, the framer builds the framed block (screenshot, frame and caption) at full size, then uses one scale for both directions:

scale = smaller of (W − 2 × padding) ÷ block width and (H − 2 × padding) ÷ block height

where W and H are the output size. The smaller ratio keeps the shape and makes the whole block fit; the block is centred, so spare space shows as extra background on two sides.

## How to use it

1. Choose a screenshot (PNG, JPG or WebP). Nothing is uploaded.
2. Set the **Padding** and pick a **Background colour** or one of the round swatches.
3. Choose a **Frame**, the **Corner radius**, a **Border** and its colour, and a **Shadow**.
4. Type a **Caption** if you want one, with its size and colour.
5. Pick an **Output size**. The line under the preview gives the final size and, for a preset, the percent the picture is shown at.
6. Press **Download PNG**, or **Copy picture** to paste it straight into a document or chat.

## A worked example

A laptop screenshot is **1440 x 900 px**. You add the browser frame and **64 px** of padding.

- The framed block is 1440 px wide and 900 + 36 = **936 px** tall.
- With "Same size", the PNG is 1440 + 2 × 64 = **1568 px** wide and 936 + 128 = **1064 px** tall, and the picture is at 100%.
- With **1200 x 630**, the space inside the padding is 1200 − 128 = 1072 px wide and 630 − 128 = 502 px tall. The ratios are 1072 ÷ 1440 = 0.744 and 502 ÷ 936 = 0.536, so the scale is **0.536, about 54%**. The block becomes about 772 x 502 px and sits 214 px in from each side.
- Add a 28 px caption: its band is 28 × 2.2 = 62 px, so the block is 998 px tall and the scale drops to 502 ÷ 998 = **0.503, about 50%**.
- With **1080 x 1080**, width is now the tighter side: 952 ÷ 1440 = **0.661, about 66%**, and the block is centred with extra background above and below.

## Checked with the tools

The chart was made by `scripts/blog-figures/screenshot-framer-guide.mjs`, which imports the framer's own layout function (`frameLayout` in `src/lib/image/frame.ts`) and runs the 1440 x 900 browser-framed example through it at paddings from 0 to 150 px for three presets. The tool gave the same numbers as the hand working above: 53.6% at 1200 x 630, 50.3% with the caption and 66.1% at 1080 x 1080.

Two things show up. First, a wide screenshot in a 1200 x 630 card is limited by height, so each extra 10 px of padding costs it about 2 points of scale. Second, the 1920 x 1080 line goes above 100% at small paddings: the framer enlarges the picture to fill the space, which can make small text look soft. If that matters, pick "Same size" or add padding until the line drops below 100%.

<!-- fig:scale -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="With 64 px padding and a browser frame the screenshot is shown at 53.6% in 1200 x 630, 66.1% in 1080 x 1080 and 101.7% in 1920 x 1080." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How big a 1440 x 900 screenshot ends up</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How big a 1440 x 900 screenshot ends up</text><line x1="58" x2="546" y1="207.1" y2="207.1" style="stroke:var(--line)"/><text x="52" y="211.1" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="163.5" y2="163.5" style="stroke:var(--line)"/><text x="52" y="167.5" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="119.8" y2="119.8" style="stroke:var(--line)"/><text x="52" y="123.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="76.2" y2="76.2" style="stroke:var(--line)"/><text x="52" y="80.2" text-anchor="end" style="fill:var(--muted)">125</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="139.3" y="259" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="220.7" x2="220.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="220.7" y="259" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="464.7" x2="464.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="464.7" y="259" text-anchor="middle" style="fill:var(--muted)">125</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Padding (px)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Picture shown at (%)</text><line x1="58" x2="546" y1="119.8" y2="119.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="114.8" text-anchor="end" style="fill:var(--muted)">full size</text><line x1="266.2" x2="266.2" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="270.2" y="62" text-anchor="start" style="fill:var(--muted)">64 px</text><path d="M58 92.9L74.3 94.9L90.5 96.8L106.8 98.5L123.1 100.4L139.3 102.4L155.6 104.1L171.9 106L188.1 107.9L204.4 109.7L220.7 111.6L236.9 113.5L253.2 115.3L269.5 117.2L285.7 119.1L302 120.9L318.3 122.8L334.5 124.7L350.8 126.5L367.1 128.4L383.3 130.3L399.6 132.2L415.9 134L432.1 135.9L448.4 137.8L464.7 139.5L480.9 141.5L497.2 143.4L513.5 145.1L529.7 147L546 149" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 163.5L74.3 164.7L90.5 165.9L106.8 167.1L123.1 168.3L139.3 169.6L155.6 170.8L171.9 172L188.1 173.2L204.4 174.3L220.7 175.5L236.9 176.7L253.2 177.9L269.5 179.2L285.7 180.4L302 181.6L318.3 182.8L334.5 184.1L350.8 185.3L367.1 186.5L383.3 187.7L399.6 188.9L415.9 190.2L432.1 191.4L448.4 192.6L464.7 193.8L480.9 195L497.2 196.1L513.5 197.3L529.7 198.5L546 199.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 176.9L74.3 178.8L90.5 180.6L106.8 182.5L123.1 184.4L139.3 186.1L155.6 188.1L171.9 190L188.1 191.7L204.4 193.7L220.7 195.6L236.9 197.3L253.2 199.2L269.5 201.2L285.7 202.9L302 204.8L318.3 206.7L334.5 208.7L350.8 210.4L367.1 212.3L383.3 214.2L399.6 216L415.9 217.9L432.1 219.8L448.4 221.6L464.7 223.5L480.9 225.4L497.2 227.2L513.5 229.1L529.7 231L546 232.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">1920 x 1080</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">1080 x 1080</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="284.4" y="40" style="fill:var(--muted)">1200 x 630</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The scale the framer uses for a 1440 x 900 screenshot in a browser frame, for paddings from 0 to 150 px in three output sizes, worked out with its own layout function. Above the dashed 100% line the picture is enlarged.</figcaption></figure>
<!-- /fig:scale -->

## Where it is used

- **Help pages and manuals**: framed steps stand out from the text around them, and a browser frame shows "this is the website".
- **Slides**: a 1920 x 1080 output drops into a 16:9 slide with no cropping.
- **Link previews**: a 1200 x 630 image is the usual size for the picture shown when a page is shared.
- **App store and portfolio pages**: the phone frame turns a mobile screenshot into a tidy product shot.

## Common mistakes

- **Too much padding in a small preset.** In a 1200 x 630 card, 150 px of padding leaves the screenshot at about 35%, too small to read. Check the percent under the preview.
- **A background the same colour as the app.** A white window on white loses its edge. Use a tint or a shadow.
- **Strong shadow on a dark background.** Black shadow on near-black is invisible. Use a border instead.
- **Cramming a tall phone screenshot into a wide card.** It ends up tiny. Use the portrait 1080 x 1350 size or crop first.

## Questions people ask

**Why not stretch the screenshot to fill the card?** Stretching changes the shape, so text and circles look squashed. One scale for both directions keeps it true.

**What corner radius looks right?** Something close to the app's own corners. Between 8 and 16 px suits most desktop windows; phone frames use at least 28 px.
