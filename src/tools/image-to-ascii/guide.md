---
name: Image to ASCII
num: 3722
shelf: documents
code: T1592
section: images-scans
title: "Image to ASCII: turn a picture into ASCII text art"
summary: "Turn any picture into ASCII text art. Choose the width and characters, copy the text or save it as a .txt or PNG. Your picture never leaves your device."
status: live
ads: false
order: 3722
icon: image
works: offline
updated: 2026-12-08
related: [photo-editor, fancy-text, collage-maker]
sources:
  - "Brightness uses the Rec. 709 luma weights (0.2126 R, 0.7152 G, 0.0722 B). Checked 2026-12-07."
  - "The 70-character ramp is the well-known grey-scale ramp published by Paul Bourke. Checked 2026-12-07."
flow:
  - { icon: image, label: "Pick picture" }
  - { icon: sliders, label: "Set width" }
  - { icon: copy, label: "Copy" }
  - { icon: download, label: "Save" }
---

## What it does

Image to ASCII turns a picture into text art made of letters, numbers and symbols. Dark parts of the picture get heavy characters such as @ and light parts get light ones such as a dot or a space. You choose how wide the art is, which characters it uses, and whether it should be coloured.

Your picture is processed on your own device. It is never uploaded, and the page works offline once it has loaded. Crop or brighten the picture first in [[photo-editor]], turn it into a drawing with [[photo-to-sketch]], or decorate the text afterwards with [[fancy-text]].

## How to use it

1. Choose a picture.
2. Set the width in characters (20 to 300). Start around 100.
3. Pick a character set. Try Detailed for photos and Simple for logos.
4. Adjust contrast. Tick Invert if you plan to show light letters on a dark background.
5. Press Copy text, Download .txt or Download PNG.

## What each setting does

- **Width in characters**: how many characters across. More means more detail.
- **Characters to use**: Simple has 10 characters, Detailed has 70, Blocks uses the four shades of block characters, Binary uses 1 and 0, and Custom lets you type your own, darkest first.
- **Contrast**: pushes light and dark further apart so the picture stands out.
- **Character shape**: letters are about twice as tall as wide, so the tool uses half as many lines as columns (0.50) to keep the picture from looking stretched.
- **Invert**: swaps light and dark.
- **Colour**: shows each character in the colour of the picture. The PNG keeps the colours too. Copied and .txt text is always plain.

## Worked example

Take a plain black picture that is twice as wide as it is tall. At 100 characters wide, the height is 100 x 0.5 x 0.5 = 25 lines, and every character is the densest one, @. A plain white picture gives only spaces. Tick Invert and the black picture gives spaces instead.

## FAQs

**Why does the text look squashed or stretched?** The text only looks right in a monospace font, where every character has the same width. Paste it into a code block, a notepad or a chat app that supports monospace.

**Is my picture uploaded?** No. Everything runs in your browser.

**Which characters should I choose?** Detailed gives the smoothest shading. Blocks look good on a phone. Simple works well for logos and drawings.

**Why is my art huge when I paste it?** Wide art needs a wide space. Lower the width to 60 to 80 characters for messages and social posts.

**Can I use a custom set?** Yes. Choose Custom and type characters from darkest to lightest, such as #*+:. followed by a space.
