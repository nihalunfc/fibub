---
title: "Blur, pixelate or black box: which really hides a face or plate?"
seoTitle: "Blur vs pixelate vs black box: which hides details?"
summary: "How blur and pixelation remove detail, why a weak blur can leave text readable, what EXIF location data is, and when only a solid black box is safe enough."
tools: [blur-faces, metadata-cleaner, redact-pdf, image-resizer]
updated: 2026-12-06
sources:
  - "Standard image arithmetic (box blur, block averaging). The blur radius and square size come from the tool's own formulas in src/lib/image/redact.ts. No outside rates."
---

Blur, pixelate and a solid box remove very different amounts of information from a photo. This article explains what each does to the pixels, how much detail survives at each strength, and which to choose for faces, plates and text. It is for parents posting school photos, people selling a car online, and anyone sharing a street picture. To strip the hidden location from a photo without touching the picture, use the [[metadata-cleaner]]; for a PDF rather than a photo, the [[redact-pdf]] tool; and to make the result small enough to send, the [[image-resizer]].

## What it is

**Blur** replaces each pixel with the average of its neighbours within a distance called the **radius**. The tool runs a box average three times across and three times down, which is a close match for the smooth Gaussian blur in photo editors. Fine detail goes first; broad shapes and colours last.

**Pixelate** cuts the region into squares and paints each square with its average colour. A plate 300 pixels wide in 18-pixel squares becomes 17 flat blocks across. Anything smaller than a square is gone, but the pattern of light and dark blocks remains.

**Black box** sets every pixel in the region to black. Nothing of the original is left to recover.

In this tool the strength (1 to 100) is turned into a size that grows with the shorter side of your box, called **m** here:

- blur radius = 1 + strength/100 × 0.25 × m
- square size = 2 + strength/100 × 0.3 × m

So a small box and a large box both end up equally hidden at the same strength.

**EXIF** is hidden text inside a photo file: the camera model, the date and often the GPS position where it was taken. The saved copy here is drawn fresh from the canvas, so it carries none of it.

## How to use it

1. Choose or drop a photo. Pictures over 4,096 pixels on the long side are scaled down to that size.
2. Drag across each face, plate or line of text to draw a box. Draw as many as you need.
3. Choose **Blur**, **Pixelate** or **Black box**.
4. Move the **Strength** slider; the effect updates when you let go.
5. Use **Remove last**, or the button for a single box, to take boxes away.
6. Pick JPG or PNG under **Save as** and press **Download**.

## A worked example

You are selling a car and have a photo 3,000 × 2,000 pixels. The number plate fills a box 300 × 90 pixels, and a passer-by's face a box 200 × 240 pixels. Strength is left at 60.

- **Plate, blur.** The shorter side is 90 px, so the radius is 1 + 0.6 × 0.25 × 90 = 14.5, rounded to **15 px**. Each pixel becomes an average over a 31-pixel-wide window, three times over.
- **Plate, pixelate.** Square size = 2 + 0.6 × 0.3 × 90 = 18.2, rounded to **18 px**. That is 300 / 18 = 16.7, so **17 squares across** and 90 / 18 = **5 squares down**. Plate letters about 60 px tall become 3 or 4 blocks high: not readable.
- **Face, blur.** The shorter side is 200 px, so the radius is 1 + 0.6 × 0.25 × 200 = **31 px**.
- **Face, pixelate.** Square size = 2 + 0.6 × 0.3 × 200 = **38 px**, giving 6 squares across and 7 down.

For the plate, a black box is still better: it leaves no pattern at all.

## Checked with the tools

A script (`scripts/blog-figures/blur-faces-guide.mjs`) feeds a test pattern through the tool's own `applyBox()` from `src/lib/image/redact.ts`: a 300 × 90 px box of black and white stripes 9 px wide, about the stroke width of plate letters at that size. After each strength it measures the gap between the lightest and darkest pixel along the middle row. It also printed the 15 px radius and 18 px squares above.

<!-- fig:contrast -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 258" role="img" aria-label="On a 300 by 90 pixel box of 9 pixel stripes, blur leaves full contrast at strength 1 and 2, about a third at 15, and almost none from 20 up; the black box leaves none." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Blur: how much of a 9 px stripe pattern survives</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Blur: how much of a 9 px stripe pattern survives</text><line x1="58" x2="546" y1="212" y2="212" style="stroke:var(--line)"/><text x="52" y="216" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179.6" y2="179.6" style="stroke:var(--line)"/><text x="52" y="183.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="147.2" y2="147.2" style="stroke:var(--line)"/><text x="52" y="151.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="114.8" y2="114.8" style="stroke:var(--line)"/><text x="52" y="118.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="82.4" y2="82.4" style="stroke:var(--line)"/><text x="52" y="86.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="151.7" x2="151.7" y1="212" y2="216" style="stroke:var(--muted)"/><text x="151.7" y="229" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="250.2" x2="250.2" y1="212" y2="216" style="stroke:var(--muted)"/><text x="250.2" y="229" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="348.8" x2="348.8" y1="212" y2="216" style="stroke:var(--muted)"/><text x="348.8" y="229" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="447.4" x2="447.4" y1="212" y2="216" style="stroke:var(--muted)"/><text x="447.4" y="229" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="212" y2="216" style="stroke:var(--muted)"/><text x="546" y="229" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="212" y2="212" style="stroke:var(--muted)"/><text x="302" y="250" text-anchor="middle" style="fill:var(--ink)">Strength setting</text><text transform="translate(14 131) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Contrast left (%)</text><path d="M58 50L62.9 50L67.9 70.3L77.7 70.3L87.6 116.1L102.4 116.1L127 156.8L151.7 203.7L176.3 210.1L200.9 211.4L250.2 211.4L299.5 210.1L348.8 211.4L398.1 211.4L447.4 211.4L496.7 211.4L546 211.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 212L546 212" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Blur</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">Black box</text><text class="fibub-mark" x="546" y="250" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Black and white stripes 9 px wide in a 300 x 90 px box, run through the tool's applyBox() at each strength. Contrast is the gap between the lightest and darkest pixel along the middle row. A synthetic test pattern, not a real plate.</figcaption></figure>
<!-- /fig:contrast -->

At strength 1 and 2 the radius is only 1 pixel and the stripes stay at full contrast. By strength 15 about a third is left, and from about 25 up less than 2% remains. The default of 60 leaves well under 1% for strokes this thin. Thicker shapes need a larger radius, so a big face in a small box is the case to watch.

<!-- fig:squares -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 258" role="img" aria-label="At strength 1 the plate is 150 squares across and 45 down, at 60 it is 17 across and 5 down, at 100 it is 11 across and 4 down." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pixelate: squares left on a 300 x 90 px plate</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pixelate: squares left on a 300 x 90 px plate</text><line x1="58" x2="546" y1="212" y2="212" style="stroke:var(--line)"/><text x="52" y="216" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="161.4" y2="161.4" style="stroke:var(--line)"/><text x="52" y="165.4" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="110.8" y2="110.8" style="stroke:var(--line)"/><text x="52" y="114.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="60.1" y2="60.1" style="stroke:var(--line)"/><text x="52" y="64.1" text-anchor="end" style="fill:var(--muted)">150</text><line x1="151.7" x2="151.7" y1="212" y2="216" style="stroke:var(--muted)"/><text x="151.7" y="229" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="250.2" x2="250.2" y1="212" y2="216" style="stroke:var(--muted)"/><text x="250.2" y="229" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="348.8" x2="348.8" y1="212" y2="216" style="stroke:var(--muted)"/><text x="348.8" y="229" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="447.4" x2="447.4" y1="212" y2="216" style="stroke:var(--muted)"/><text x="447.4" y="229" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="212" y2="216" style="stroke:var(--muted)"/><text x="546" y="229" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="212" y2="212" style="stroke:var(--muted)"/><text x="302" y="250" text-anchor="middle" style="fill:var(--ink)">Strength setting</text><text transform="translate(14 131) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Squares</text><path d="M58 60.1L62.9 110.8L67.9 110.8L77.7 110.8L87.6 136.1L102.4 151.3L127 161.4L151.7 168.5L176.3 177.6L200.9 181.6L250.2 187.7L299.5 192.8L348.8 194.8L398.1 196.8L447.4 198.8L496.7 199.9L546 200.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 166.4L62.9 181.6L67.9 181.6L77.7 181.6L87.6 188.7L102.4 193.8L127 196.8L151.7 198.8L176.3 201.9L200.9 202.9L250.2 204.9L299.5 205.9L348.8 206.9L398.1 206.9L447.4 208L496.7 208L546 208" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Across</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">Down</text><text class="fibub-mark" x="546" y="250" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The square size pixelate() uses for a 300 x 90 px box at each strength, as squares across and down. Fewer squares means less detail left.</figcaption></figure>
<!-- /fig:squares -->

## Where it is used

- **Selling online.** Car listings often hide the plate; house listings hide the street number and neighbours' cars.
- **School and club photos.** Parents and teachers hide other children's faces before sharing.
- **Journalism and research.** Bystanders in street photos and participants in field studies are often anonymised this way.

## Common mistakes

- **Trusting a light blur on text.** A small radius keeps the outline of large letters. Push the strength up until you cannot guess a single character, or use the black box.
- **Hiding the face but not the clues.** A name badge, school logo, house number or reflection in a window can identify someone just as well.
- **Boxes that are too tight.** Leave a margin round each face or plate, so ears, hair and the plate's edge do not give the shape away.
- **Forgetting the original file.** The tool never changes your original. Share the new download, not the photo from your camera roll.

## Questions people ask

**Can software un-blur a photo?** A strong blur throws away fine detail, and no tool can bring back what is gone. With a weak blur or large pixel squares over printed text, a computer can sometimes guess the words by trying every possible text and comparing. That is why the black box is advised for text.

**PNG or JPG?** JPG is smaller and fine for sharing; PNG keeps every pixel exactly.
