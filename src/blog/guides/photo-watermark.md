---
title: "Do photo watermarks stop copying? Where to put one, how big and how faint"
seoTitle: "Do photo watermarks stop copying? Placement explained"
summary: "What a visible watermark can and cannot do, why size is set as a share of the photo, and how corner, centre and tiled marks compare, with real pixel numbers."
tools: [photo-watermark, watermark-pdf, image-resizer, collage-maker]
updated: 2026-12-05
sources:
  - "Fibub's own drawing code using the browser's canvas. The mark is drawn into a copy of each photo; originals are never changed."
  - "A visible watermark discourages casual copying and shows who made a picture. It cannot stop someone who is determined to crop or edit it out. Check your local copyright rules if you need legal protection."
---

A watermark is a name, a line such as "© 2026 Mira Photo" or a small logo printed over a picture so anyone who sees a copy knows where it came from. This article is for photographers, small sellers, estate agents and anyone who posts their own pictures: it explains what a mark really protects, why its size is measured against the photo, and how to choose between a corner mark and a repeated pattern. Marking a contract or a report instead? Use [[watermark-pdf]]; to shrink the marked photos before sending, [[image-resizer]]; and to put several marked pictures on one page, [[collage-maker]].

## What it is

A visible watermark is just more pixels drawn on top of the photo. It credits you when a picture is shared without your name, makes a lazy copy look second-hand, and reminds a buyer that a proof is not the finished file. It cannot lock a picture: anyone with an editing app can crop out a corner mark or paint over a faint one. So the question is how much effort you force on a copier, against how much the mark spoils the picture for honest viewers.

Four settings decide that balance:

- **Size as a share of width.** Mark width = photo width × size %, so it stays in proportion on a 600 or a 6,000 pixel photo. A logo's height follows its own shape; for text, the font is chosen so the words come out close to that width.
- **Margin as a share of the short side.** Distance from the edge = margin % × the shorter side, so a portrait and a landscape photo get the same visible gap.
- **Opacity.** At 100% the mark covers what is behind it; at 50% each pixel is half mark, half photo.
- **Tiling.** Copies are laid in rows, each shifted half a step like bricks, across a square as wide as the photo's diagonal, so the pattern still covers every corner after the layer is turned.

## How to use it

1. Open the photo watermark page and drop in one photo or a whole batch from a shoot.
2. Choose Text and type your line, then pick a font and colour, or choose Logo or picture and pick a PNG with a see-through background.
3. Set Size, Opacity and Turn while watching the preview, which uses the first photo.
4. Pick one of the nine spots and the distance from the edge, or tick Repeat across the whole photo and set the space between copies.
5. Press Add to all photos, then save each file or the single ZIP when there are several.

## A worked example

Mira sells prints and marks her proofs with a logo file 600 by 200 pixels (3 to 1). She uses size 25%, a 3% margin and the bottom-right spot.

- **Landscape photo, 4,000 × 3,000 px.** The logo is 4,000 × 0.25 = **1,000 px** wide and 1,000 ÷ 3 ≈ **333 px** tall. The margin is 3% of 3,000 = **90 px**. Its top-left corner lands at x = 4,000 − 1,000 − 90 = **2,910 px** and y = 3,000 − 333.33 − 90 ≈ **2,577 px**.
- **Portrait photo, 3,000 × 4,000 px.** Now the width is 3,000, so the logo is **750 × 250 px**, and the margin is still 90 px (3% of the short side, 3,000). Its corner sits at **(2,160, 3,660)**. Both marks fill a quarter of the width and sit the same 90 px from the edges, so the set looks consistent.

For her web gallery she switches to tiling at 20% spacing. The gap is 20% of the logo's longer side (200 px), so copies are 1,200 px apart across and 533 px apart down. To cover the photo's 5,000 px diagonal the page lays **117 copies** (9 across × 13 rows), many of them off the edge, so turning the layer by 30° leaves no bare corner.

## Checked with the tools

The positions and the tile count above come from the tool's own placement code (`src/lib/web/watermark.ts`) run in Node: `anchor()` gave (2,910, 2,576.67) for the landscape photo and (2,160, 3,660) for the portrait one, `tileCentres()` returned 117 centres for a 1,000 × 333 mark with a 200 px gap, and `safeName()` turned "IMG 2041.jpg" into "IMG_2041-watermarked.jpg" (a second file with the same name gets "-2"). The same functions draw the preview and the saved files.

## Where it is used

- **Photography proofs.** A tiled, faint mark lets a client choose shots without getting a clean print-ready file.
- **Online selling.** Product and property photos are often copied into fake listings; a shop name in the corner makes a copied listing easy to report.
- **Social posts and portfolios.** A small corner credit travels with the image when it is reposted.

## Common mistakes

- **Marking the only copy.** Always keep the unmarked originals; a watermark cannot be lifted off cleanly later.
- **A corner mark on an important photo.** A corner is the easiest thing to crop. If copying worries you, tile it or move it nearer the subject.
- **Too solid.** At 100% opacity a mark spoils the picture for everyone. Start around 40 to 60% and check on a phone screen.
- **Expecting legal protection.** In many countries you own the copyright in your photo with or without a mark. The mark helps prove it is yours; check your local rules for anything more.

## Questions people ask

**Does a watermark lower photo quality?** Only where it is drawn, though saving as JPG compresses the whole file again.

**Text or logo?** Text is quicker and always sharp. A logo looks more professional and is the same on every device, because it does not depend on the fonts installed.

**Can software remove watermarks?** Yes, especially small corner marks over plain backgrounds. Marks over detailed parts of the picture, or repeated patterns, take far more work to remove.
