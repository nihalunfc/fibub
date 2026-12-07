---
title: "Do photo watermarks stop copying? Where to put one, how big and how faint"
seoTitle: "Do photo watermarks stop copying? Placement explained"
summary: "What a visible watermark can and cannot do, why size is set as a share of the photo, and how corner, centre and tiled marks compare, with real pixel numbers."
tools: [photo-watermark, watermark-pdf, image-resizer, collage-maker]
updated: 2026-12-07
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

The chart runs `tileCentres()` for the landscape photo at every logo size from 3% to 90%. The size and gap rules are copied from the page's drawing code, which lives in the tool's page file rather than the library.

<!-- fig:tiles -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="With a 3 to 1 logo and a 20% gap, the tool lays 3237 copies at size 3%, 117 at 25% and 35 at 90%. A 60% gap lays 63 at 25%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Copies laid when tiling a 4,000 x 3,000 px photo</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Copies laid when tiling a 4,000 x 3,000 px photo</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="171.3" y2="171.3" style="stroke:var(--line)"/><text x="52" y="175.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">1000</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">10000</text><line x1="153.4" x2="153.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="153.4" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="265.5" x2="265.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="265.5" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="377.7" x2="377.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="377.7" y="249" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="489.9" x2="489.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="489.9" y="249" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Logo size (% of photo width)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Copies drawn (log scale)</text><path d="M58 79.7L63.6 93L69.2 104.3L74.8 113.4L80.4 120L86 125.9L91.7 130.8L97.3 134.5L102.9 140.3L108.5 142.5L114.1 142.5L119.7 149.3L125.3 151.9L130.9 151.9L136.5 154.8L142.1 160.1L147.7 160.1L153.4 163.4L159 163.4L164.6 163.4L170.2 163.4L175.8 167.2L181.4 167.2L187 167.2L192.6 173.8L198.2 173.8L203.8 173.8L209.4 178.2L215.1 178.2L220.7 178.2L226.3 178.2L231.9 178.2L237.5 178.2L243.1 178.2L248.7 178.2L254.3 178.2L259.9 178.2L265.5 183.5L271.1 183.5L276.8 183.5L282.4 183.5L288 183.5L293.6 183.5L299.2 183.5L304.8 183.5L310.4 183.5L316 183.5L321.6 183.5L327.2 183.5L332.9 183.5L338.5 192.4L344.1 192.4L349.7 192.4L355.3 192.4L360.9 192.4L366.5 192.4L372.1 199L377.7 199L383.3 199L388.9 199L394.6 199L400.2 199L405.8 199L411.4 199L417 199L422.6 199L428.2 199L433.8 199L439.4 199L445 199L450.6 199L456.3 199L461.9 199L467.5 199L473.1 199L478.7 199L484.3 199L489.9 199L495.5 199L501.1 199L506.7 199L512.3 199L518 199L523.6 199L529.2 199L534.8 199L540.4 199L546 199" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 99.7L63.6 114.9L69.2 124.6L74.8 131.2L80.4 138.7L86 144.9L91.7 147.5L97.3 154.8L102.9 154.8L108.5 158.1L114.1 158.1L119.7 167.2L125.3 167.2L130.9 167.2L136.5 171.6L142.1 171.6L147.7 171.6L153.4 178.2L159 178.2L164.6 178.2L170.2 183.5L175.8 183.5L181.4 183.5L187 183.5L192.6 183.5L198.2 183.5L203.8 183.5L209.4 183.5L215.1 183.5L220.7 183.5L226.3 183.5L231.9 190.1L237.5 190.1L243.1 190.1L248.7 190.1L254.3 190.1L259.9 190.1L265.5 199L271.1 199L276.8 199L282.4 199L288 199L293.6 199L299.2 199L304.8 199L310.4 199L316 199L321.6 199L327.2 199L332.9 199L338.5 199L344.1 199L349.7 199L355.3 199L360.9 199L366.5 199L372.1 199L377.7 199L383.3 199L388.9 199L394.6 199L400.2 199L405.8 199L411.4 199L417 207.9L422.6 207.9L428.2 207.9L433.8 207.9L439.4 207.9L445 207.9L450.6 207.9L456.3 207.9L461.9 207.9L467.5 207.9L473.1 207.9L478.7 207.9L484.3 207.9L489.9 207.9L495.5 207.9L501.1 207.9L506.7 207.9L512.3 207.9L518 207.9L523.6 207.9L529.2 207.9L534.8 207.9L540.4 207.9L546 207.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Gap 20%</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="150.4" y="40" style="fill:var(--muted)">Gap 60%</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>How many copies of a 600 x 200 px logo the tool's tileCentres() lays over a 4,000 x 3,000 px photo, by logo size, at gaps of 20% and 60%. Copies that fall off the edge are counted, because they are what fill the corners when the layer is turned.</figcaption></figure>
<!-- /fig:tiles -->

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
