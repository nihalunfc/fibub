---
name: Placeholder image
num: 3542
shelf: everyday
code: T1442
section: images-icons
title: "Placeholder image maker: any size, colours and text"
summary: "Make a plain placeholder image of any size with your own colours and text, then download it as PNG, JPG, WebP or SVG or copy it as a data URI. Includes social post and banner sizes."
seoTitle: "Placeholder image generator: any size, free download"
status: live
ads: false
order: 3542
icon: image
works: offline
updated: 2026-12-07
related: [image-resizer, favicon-maker, photo-palette, background-remover]
sources:
  - "Preset sizes are the commonly published pixel sizes for each social network and ad format (for example 1080 by 1080 for Instagram square posts and 728 by 90 for the IAB leaderboard). Networks change their sizes, so check the official source before you design the final artwork (checked 2026-12-07)."
  - "Data URI format: RFC 2397. SVG 1.1 and the HTML canvas export formats (PNG, JPEG, WebP) as supported by your browser."
flow:
  - { icon: ruler, label: "Size" }
  - { icon: pencil, label: "Colours" }
  - { icon: download, label: "Download" }
---

## What it does

A placeholder image is a plain box that holds a space in a design until the real picture arrives. This tool makes one at any size you type, with a background colour, a text colour and a label. If you leave the text empty it shows the size, such as 800 x 600, which helps everyone see what is missing.

You can download it as PNG, JPG, WebP or SVG, or copy it as a data URI to paste straight into HTML or CSS. Everything is drawn on your device and nothing is uploaded. When the real photo arrives, resize it with [[image-resizer]], pull its colours with [[photo-palette]], or make a site icon with [[favicon-maker]].

## How to use it

1. Type a width and height in pixels, or pick a preset such as Instagram square or Leaderboard ad.
2. Choose the background and text colours. Type a hex code like #cccccc or use the colour box.
3. Leave the text as it is for the size label, or type your own. Use a new line for two lines.
4. Keep the font size on Auto, or untick it and set your own.
5. Pick a file type and press Download, or press Copy data URI.

## What each setting does

- **Width and height**: pixels, from 1 up to 8000. Larger sizes are not offered so your browser does not run out of memory.
- **Text**: what is written in the middle. Empty means the size, for example 800 x 600.
- **Font size**: Auto fits the text inside the box. Untick it to choose your own size in pixels.
- **File type**: PNG is sharp and lossless. JPG and WebP are smaller files. SVG is a tiny file that scales to any size.
- **Data URI**: the whole image as a line of text. It is an SVG, so it stays small, and works in an img tag or a CSS background.

## Worked example

Leave the defaults: 800 by 600, text empty. The picture says 800 x 600 and Auto picks a font of 128 pixels, because the nine characters fill about 84 percent of the width. Change the size to 728 by 90 for a leaderboard ad and the font drops to 52 pixels, because the height is now the limit.

## FAQs

**What size is best for a placeholder?** The size the final picture will have, so the layout shows the real proportions. Use a preset if you are not sure.

**Why is the text hard to read?** The two colours are too close. The tool shows the contrast ratio and warns you below 3 to 1.

**Can I use these images in a product?** Yes. They are plain colour boxes made on your device, so there is nothing to credit.

**Why does my JPG have no transparency?** JPG cannot hold transparency, so the background colour fills the whole picture.
