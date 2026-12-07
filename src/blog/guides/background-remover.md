---
title: "How background removal works without AI: colour distance and flood fill explained"
seoTitle: "How background removal works without AI"
summary: "How a simple colour method finds and clears a plain background, what the tolerance number measures, why a soft edge helps, and when to touch up by hand."
tools: [background-remover, passport-photo, signature-maker, image-resizer]
updated: 2026-12-07
sources:
  - "Fibub's own method: the background colour is the median of the edge pixels, pixels within a straight-line RGB colour distance are cleared by a flood fill from the edges, and the cut is softened with a repeated box blur. No machine-learning model is used."
---

Taking the background off a photo sounds like a job for artificial intelligence, but when the background is plain (a white sheet, a grey wall, a sheet of paper) a few lines of arithmetic do it well and run instantly on any phone. This article explains that arithmetic: how the background colour is found, what "tolerance" means as a number, and why the method stops at the edge of your subject. It is for sellers photographing products, students cleaning up diagrams, and anyone tidying a logo or signature. For official photo sizes afterwards, see [[passport-photo]]; for a signature, [[signature-maker]] can draw a clean one from scratch; and to shrink the result, use [[image-resizer]].

## What it is

Every pixel has three numbers, red, green and blue, each from 0 to 255. Two colours are close when these numbers are close. The method measures that with ordinary straight-line distance:

**distance = √((R₁ − R₂)² + (G₁ − G₂)² + (B₁ − B₂)²)**

The largest possible distance, from black (0, 0, 0) to white (255, 255, 255), is about 441. **Tolerance** is a percentage of that: tolerance 20 means "remove pixels within 0.20 × 441 ≈ 88 colour steps of the background".

Three ideas make it work:

- **Background colour from the edges.** Every pixel along the four borders is collected, and the middle value (the median) of each channel is taken. A median ignores a few odd pixels, such as a corner of the subject touching the edge.
- **Flood fill from the edges.** Clearing starts at the border and spreads only to neighbouring pixels (left, right, up, down) that are close enough. So a white label on a red mug is safe even though it is white: the fill can only reach it by crossing the red.
- **Soft edge.** The keep-or-remove map is blurred a little, so the cut fades over a few pixels instead of stepping, which hides jagged edges.

Your own brush marks are applied last: **Keep** always keeps and **Erase** always removes, whatever the colour says.

## How to use it

1. Open the background remover and choose a photo; very large ones are scaled to 2,400 pixels on the long side.
2. Check the background colour it found. If the edges are uneven, press Pick colour and tap a typical background spot.
3. Move Tolerance up until the background clears but the subject stays whole.
4. Add a little Soft edge to smooth the outline.
5. Paint with the Keep brush or Erase brush to fix what the colours got wrong; Clear marks starts the hand fixes again.
6. Under Put behind it, choose see-through, white or a colour, then download the PNG.

## A worked example

We made a 200 × 150 pixel test photo: a light grey background (235, 235, 235), a red mug (180, 40, 40) of 60 × 80 px, a white label (250, 250, 250) on the mug, and a grey shadow (205, 205, 205) under it. That is 30,000 pixels in all.

- The edges are all background, so the median edge colour is **(235, 235, 235)**.
- Shadow distance: √(3 × 30²) ≈ **52**, which is 52 ÷ 4.41 ≈ **11.8%**.
- Mug distance: √(55² + 195² + 195²) ≈ **281**, or **63.8%**.
- Label distance: √(3 × 15²) ≈ **26**, only **5.9%**, yet it sits inside the mug.

What happens as tolerance rises:

- **Tolerance 5 or 10:** 23,800 pixels cleared (79.3%). The shadow stays.
- **Tolerance 12 to 63:** 25,200 cleared (84.0%): background and shadow gone, mug and label kept. This is the safe range.
- **Tolerance 64 or more:** all 30,000 cleared. The mug now counts as "close", and once the fill crosses it, the label goes too.

With Soft edge at 2 px, the mug's left edge fades over about six pixels (opacity 0, 18, 52, 102, 154, 204, 238, 255 out of 255), instead of jumping from clear to solid.

## Checked with the tools

The test photo was built pixel by pixel in Node and passed through the tool's own code (`src/lib/image/bgremove.ts`): `edgeColour()` returned (235, 235, 235), `floodBackground()` gave the cleared counts above at each tolerance, and `makeAlpha()` with a 2 px soft edge gave the fade values listed.

The first chart runs the same photo through every tolerance from 0 to 100; the second shows the opacity across one row of the mug's left edge.

<!-- fig:tolerance -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="Below tolerance 12 about 79 percent of the photo is cleared; from 12 to 63 it is 84 percent; from 64 everything is cleared." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much of the test photo is cleared</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much of the test photo is cleared</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--line)"/><text x="52" y="208" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="146.7" y2="146.7" style="stroke:var(--line)"/><text x="52" y="150.7" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="89.3" y2="89.3" style="stroke:var(--line)"/><text x="52" y="93.3" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="204" y2="208" style="stroke:var(--muted)"/><text x="58" y="221" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="204" y2="208" style="stroke:var(--muted)"/><text x="155.6" y="221" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="204" y2="208" style="stroke:var(--muted)"/><text x="253.2" y="221" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="204" y2="208" style="stroke:var(--muted)"/><text x="350.8" y="221" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="204" y2="208" style="stroke:var(--muted)"/><text x="448.4" y="221" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="204" y2="208" style="stroke:var(--muted)"/><text x="546" y="221" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">Tolerance (%)</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pixels cleared (%)</text><line x1="116.6" x2="116.6" y1="32" y2="204" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="120.6" y="44" text-anchor="start" style="fill:var(--muted)">shadow goes</text><line x1="370.3" x2="370.3" y1="32" y2="204" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="366.3" y="44" text-anchor="end" style="fill:var(--muted)">mug goes</text><path d="M58 150.5L62.9 150.5L67.8 150.5L72.6 150.5L77.5 150.5L82.4 150.5L87.3 150.5L92.2 150.5L97 150.5L101.9 150.5L106.8 150.5L111.7 150.5L116.6 123.7L121.4 123.7L126.3 123.7L131.2 123.7L136.1 123.7L141 123.7L145.8 123.7L150.7 123.7L155.6 123.7L160.5 123.7L165.4 123.7L170.2 123.7L175.1 123.7L180 123.7L184.9 123.7L189.8 123.7L194.6 123.7L199.5 123.7L204.4 123.7L209.3 123.7L214.2 123.7L219 123.7L223.9 123.7L228.8 123.7L233.7 123.7L238.6 123.7L243.4 123.7L248.3 123.7L253.2 123.7L258.1 123.7L263 123.7L267.8 123.7L272.7 123.7L277.6 123.7L282.5 123.7L287.4 123.7L292.2 123.7L297.1 123.7L302 123.7L306.9 123.7L311.8 123.7L316.6 123.7L321.5 123.7L326.4 123.7L331.3 123.7L336.2 123.7L341 123.7L345.9 123.7L350.8 123.7L355.7 123.7L360.6 123.7L365.4 123.7L370.3 32L375.2 32L380.1 32L385 32L389.8 32L394.7 32L399.6 32L404.5 32L409.4 32L414.2 32L419.1 32L424 32L428.9 32L433.8 32L438.6 32L443.5 32L448.4 32L453.3 32L458.2 32L463 32L467.9 32L472.8 32L477.7 32L482.6 32L487.4 32L492.3 32L497.2 32L502.1 32L507 32L511.8 32L516.7 32L521.6 32L526.5 32L531.4 32L536.2 32L541.1 32L546 32" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The test photo run through floodBackground() at every tolerance from 0 to 100. The two steps are the shadow (distance 11.8 %) and the mug (63.8 %); the label goes with the mug.</figcaption></figure>
<!-- /fig:tolerance -->

<!-- fig:edge -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="With no soft edge the opacity jumps from 0 to 255 at the mug edge; with a 2 pixel soft edge it rises over about six pixels." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The mug’s left edge, hard and soft</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The mug’s left edge, hard and soft</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178.8" y2="178.8" style="stroke:var(--line)"/><text x="52" y="182.8" text-anchor="end" style="fill:var(--muted)">64</text><line x1="58" x2="546" y1="135.7" y2="135.7" style="stroke:var(--line)"/><text x="52" y="139.7" text-anchor="end" style="fill:var(--muted)">128</text><line x1="58" x2="546" y1="92.5" y2="92.5" style="stroke:var(--line)"/><text x="52" y="96.5" text-anchor="end" style="fill:var(--muted)">192</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">255</text><line x1="58" x2="58" y1="222" y2="226" style="stroke:var(--muted)"/><text x="58" y="239" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="180" x2="180" y1="222" y2="226" style="stroke:var(--muted)"/><text x="180" y="239" text-anchor="middle" style="fill:var(--muted)">65</text><line x1="302" x2="302" y1="222" y2="226" style="stroke:var(--muted)"/><text x="302" y="239" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="424" x2="424" y1="222" y2="226" style="stroke:var(--muted)"/><text x="424" y="239" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="546" x2="546" y1="222" y2="226" style="stroke:var(--muted)"/><text x="546" y="239" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Pixel column</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Opacity (0 to 255)</text><line x1="302" x2="302" y1="50" y2="222" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="62" text-anchor="start" style="fill:var(--muted)">mug starts</text><path d="M58 222L82.4 222L106.8 222L131.2 222L155.6 222L180 222L204.4 222L228.8 222L253.2 222L277.6 222L302 50L326.4 50L350.8 50L375.2 50L399.6 50L424 50L448.4 50L472.8 50L497.2 50L521.6 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 222L82.4 222L106.8 222L131.2 222L155.6 222L180 222L204.4 222L228.8 209.9L253.2 186.9L277.6 153.2L302 118.1L326.4 84.4L350.8 61.5L375.2 50L399.6 50L424 50L448.4 50L472.8 50L497.2 50L521.6 50L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Soft edge 0</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">Soft edge 2 px</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Opacity along one row across the mug's left edge, from makeAlpha() with soft edge 0 and 2 px.</figcaption></figure>
<!-- /fig:edge -->

## Where it is used

- **Online shops.** Products shot on a white sweep, saved on pure white or see-through for listings.
- **Documents.** Signatures, stamps and seals photographed on paper, turned into clean overlays.
- **Logos and diagrams.** A logo saved on white becomes a see-through PNG for slides or a website.
- **Science and school.** Specimens or apparatus shot on a plain card, cut out for a report.

## Common mistakes

- **Busy backgrounds.** Patterned walls or outdoor scenes have many colours; a single background colour cannot describe them. Reshoot on a plain sheet if you can.
- **Subject the same colour as the background.** A white cup on a white table leaks. Lower the tolerance and paint the cup back with Keep.
- **Uneven light.** A dark corner is far from the median colour and stays. Pick colour in that corner, or erase it by hand.
- **Saving as JPG.** JPG cannot hold transparency. Keep the PNG, or choose a solid colour behind.

## Questions people ask

**Why not use an AI model?** A model is a large download and guesses at shapes. For plain backgrounds, colour distance is faster, works offline and never invents edges.

**Why does a halo remain around the subject?** Edge pixels mix both colours. A slightly higher tolerance or soft edge usually clears it.

**Does a shadow count as background?** Only if its colour is within tolerance and it touches cleared pixels.
