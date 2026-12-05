---
title: "Image signature vs digital signature: what a signature PNG can and cannot do"
seoTitle: "Image signature vs digital signature: the difference"
summary: "How a picture of your signature differs from a cryptographic digital signature, how a drawing becomes a clean see-through file, and how to keep it safe."
tools: [signature-maker, sign-pdf, background-remover, watermark-pdf]
updated: 2026-12-05
sources:
  - "Fibub's own drawing code. Strokes are smoothed with quadratic curves through the midpoints of the points you draw; the PNG is trimmed to the ink with 6 px of space around it."
  - "Whether an electronic or image signature is legally accepted depends on the document and the country. Check the official source or the party asking for it."
---

People say "e-signature" for two very different things: a picture of your handwriting placed on a document, and a cryptographic digital signature that proves a file has not changed. This guide explains both, then how a signature you draw with a finger becomes a crisp file with a see-through background. It is for anyone signing forms, letters or invoices from a phone or laptop. To place the finished signature on a document, open [[sign-pdf]]; to clean up a photo of a signature on paper instead, try [[background-remover]]; and to stamp a name across pages, use [[watermark-pdf]].

## What it is

An **image signature** is a small picture, usually a PNG, of your name written by hand. It shows intent in the same way ink on paper does, and many everyday forms accept it. But it proves nothing about the file itself: anyone who has the picture can paste it anywhere.

A **digital signature** is maths, not a picture. Software takes a fingerprint (hash) of the document and locks it with a private key that only the signer holds. Change one comma and the check fails. Banks, courts and governments often ask for this kind, through a certificate or an approved signing service. The two can appear together: a signing service may show your handwriting picture while the real proof sits in the file's code.

To turn a drawing into a clean picture, three steps matter:

- **Thinning.** Your finger sends many points per second. Points closer than 1.5 px to the last one kept are dropped, so a slow, shaky stroke does not become lumpy.
- **Smoothing.** Instead of joining points with straight lines, the line runs through the **midpoint** of each pair of neighbours, using the point itself as the pull (a quadratic curve). Points (0, 0), (10, 10), (20, 0), (30, 10) become a curve through (15, 5) and (25, 5) that never shows a sharp corner.
- **Trimming.** The picture is cut to the box around the ink, widened by half the pen width so the round ends are not clipped, plus 6 px of clear space on each side. Everything outside the ink stays transparent.

## How to use it

1. Open the signature maker and choose Draw, or Type if you prefer a font.
2. Sign on the pad with a finger, stylus or mouse; set the pen width, and use Undo or Clear to fix it. For Type, enter your name and pick a style, size and slant.
3. Choose an ink colour. Black or dark blue looks most like real ink.
4. Pick the PNG size (Small, Normal or Large), and read the pixel size under the preview.
5. Download the see-through PNG for documents, or the SVG for a drawing you want to scale.

## A worked example

Arjun signs with two strokes and a 4 px pen. His first stroke runs through points from (40, 120) up to (70, 60), down to (100, 130) and up to (160, 80); the second goes from (180, 110) over (240, 70) to (300, 125). All values are in screen pixels.

- Leftmost point 40, rightmost 300; with half the pen (2 px) on each side the ink box is **264 px** wide, from x = 38 to 302.
- Highest point 60, lowest 130; the box is **74 px** tall, from y = 58 to 132.
- Adding 6 px on every side gives the Small (1×) PNG: **276 × 86 px**. Normal (2×) is **552 × 172 px**, and Large (4×) is **1,104 × 344 px**.

If he prints the Large PNG 50 mm wide on a letter, that is 1,104 pixels across 1.97 inches, about **560 pixels per inch**: sharper than most printers need. The Normal size at the same width gives about 280 pixels per inch, still fine for paper.

## Checked with the tools

We ran Arjun's strokes through the tool's own functions (`src/lib/web/signature.ts`) in Node. `bounds()` returned x 38, y 58, width 264, height 74, and the page's own size rule (ink box plus 6 px, times the scale, rounded up) gave 276 × 86, 552 × 172 and 1,104 × 344. `smoothPath()` on the four test points returned `M0 0Q10 10 15 5Q20 0 25 5L30 10`, the midpoint curve described above.

## Where it is used

- **Everyday forms.** Rental applications, school permission slips and delivery notes that accept a signed PDF.
- **Invoices and letters.** Freelancers add a signature under their name in a word processor.
- **Approvals inside a team.** A signed scan for records where no legal proof is needed.
- **Teaching.** The thinning and midpoint curve are a gentle first look at how drawing apps smooth handwriting.

## Common mistakes

- **Treating the PNG as proof.** It is a picture. For contracts that matter, ask what method the other side requires.
- **Leaving the file lying around.** Store it like a key, not in a shared folder or an email to everyone.
- **Using a typed SVG on another computer.** A typed SVG names a font; another device may swap it. Use the PNG to be sure it looks the same.
- **A white box behind the signature.** Save as PNG, not JPG: JPG has no transparency and covers the line below.
- **Signing too small.** A tiny pad signature gets blurry when enlarged. Sign across most of the pad, or choose Large.

## Questions people ask

**Is a typed name a valid signature?** In many places a typed name can show agreement for everyday matters, but rules differ by country and document. Check with whoever asked.

**Why does my drawn signature look smoother than I drew it?** The midpoint curves round off the corners between sampled points. The shape is yours; only the jitter is gone.

**Can I sign on a phone?** Yes. Turning the phone sideways gives a wider pad and a more natural signature.
