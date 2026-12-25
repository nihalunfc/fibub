---
title: "Image signature vs digital signature: what a signature PNG can and cannot do"
seoTitle: "Image signature vs digital signature: the difference"
summary: "How a picture of your signature differs from a cryptographic digital signature, how a drawing becomes a clean see-through file, and how to keep it safe."
tools: [signature-maker, sign-pdf, background-remover, watermark-pdf]
updated: 2026-12-07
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

The chart below uses the same sizes to show how sharp each PNG prints at widths from 20 to 70 mm. Normal stays above 300 pixels per inch up to about 46 mm wide, and Large stays well above it at any signature size.

<!-- fig:ppi -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Arjun's signature printed 50 mm wide has about 140 pixels per inch from the Small PNG, 280 from Normal and 561 from Large." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How sharp the signature prints</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How sharp the signature prints</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="171.3" y2="171.3" style="stroke:var(--line)"/><text x="52" y="175.3" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="110.7" y2="110.7" style="stroke:var(--line)"/><text x="52" y="114.7" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="155.6" x2="155.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="155.6" y="249" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="253.2" x2="253.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="253.2" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="350.8" y="249" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="448.4" x2="448.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="448.4" y="249" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Printed width (mm)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pixels per inch</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="190.6" text-anchor="end" style="fill:var(--muted)">300 ppi, sharp on paper</text><path d="M58 61.9L77.5 77.3L97 90.3L116.6 101.1L136.1 110.5L155.6 118.6L175.1 125.7L194.6 131.9L214.2 137.5L233.7 142.5L253.2 146.9L272.7 150.9L292.2 154.7L311.8 158L331.3 161.1L350.8 163.9L370.3 166.6L389.8 169L409.4 171.2L428.9 173.4L448.4 175.3L467.9 177.2L487.4 178.9L507 180.4L526.5 182L546 183.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 146.9L77.5 154.7L97 161.1L116.6 166.6L136.1 171.2L155.6 175.3L175.1 178.9L194.6 182L214.2 184.8L233.7 187.2L253.2 189.4L272.7 191.5L292.2 193.3L311.8 195L331.3 196.6L350.8 198L370.3 199.2L389.8 200.5L409.4 201.7L428.9 202.6L448.4 203.6L467.9 204.6L487.4 205.4L507 206.3L526.5 207L546 207.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 189.4L77.5 193.3L97 196.6L116.6 199.2L136.1 201.7L155.6 203.6L175.1 205.4L194.6 207L214.2 208.3L233.7 209.7L253.2 210.8L272.7 211.7L292.2 212.7L311.8 213.6L331.3 214.3L350.8 215L370.3 215.6L389.8 216.2L409.4 216.8L428.9 217.3L448.4 217.8L467.9 218.3L487.4 218.7L507 219.1L526.5 219.5L546 219.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Large (4×)</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Normal (2×)</text><line x1="261.2" x2="273.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text x="277.2" y="40" style="fill:var(--muted)">Small (1×)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Pixels per inch for Arjun's signature (276, 552 or 1,104 px wide) printed from 20 to 70 mm wide. Sizes from the tool's bounds() and the page's own PNG size rule, copied from Tool.astro.</figcaption></figure>
<!-- /fig:ppi -->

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
