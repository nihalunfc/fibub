---
name: Image Fourier
num: 4211
shelf: science
code: T1911
section: applied-mathematics
title: "Image Fourier transform: see the spectrum of a picture and filter it"
seoTitle: "2D Fourier transform of an image: free online tool"
summary: "Take the 2D Fourier transform of a picture, paint out parts of its spectrum to blur, sharpen or remove stripes, swap magnitude and phase, and see ringing, aliasing and JPEG blocks. Your picture never leaves your device."
status: live
ads: false
order: 4211
icon: sliders
works: offline
updated: 2026-12-08
related: [fourier-visualiser, image-deconvolution, image-resizer, eulers-formula, transform-visualiser, dithering, jpeg-compression]
sources:
  - "2D discrete Fourier transform, shift, rotation and aliasing: Gonzalez, R. C. and Woods, R. E., Digital Image Processing (Pearson), chapter 4; Oppenheim, A. V. and Lim, J. S. (1981), The importance of phase in signals, Proceedings of the IEEE 69, 529-541."
  - "JPEG: ITU-T T.81 (1992), Annex K for the luminance quantisation table; the quality-to-table scaling follows the Independent JPEG Group library (libjpeg). Wallace, G. K. (1992), The JPEG still picture compression standard, IEEE Trans. Consumer Electronics 38."
  - "Gibbs phenomenon: the overshoot of a partial Fourier sum at a jump tends to about 8.95% of the jump (Wilbraham 1848, Gibbs 1899)."
  - "Checked in tests/eqviz2/image-fourier.mjs: an impulse has a flat spectrum, a cosine of 5 cycles gives two spikes of size N squared over 2, Parseval, the round trip, the shift theorem (phase changes, magnitude does not), a quarter turn turning the spectrum, symmetric masks keeping the picture real, the Gibbs overshoot 0.0895, aliasing of 100 cycles to 28, the orthonormal DCT (flat block of 10 gives DC 80), the standard JPEG table at quality 50, 10, 90 and 100, and the zigzag order. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Pick picture" }
  - { icon: curve, label: "See spectrum" }
  - { icon: chart, label: "Paint mask" }
  - { icon: check, label: "See result" }
---

## What it does

A picture is a grid of brightness values. The **two-dimensional Fourier transform** rewrites it as a sum of waves: every pair of numbers (u, v) says how much of a stripe pattern with u cycles across and v cycles down the picture contains, and how far that stripe is shifted. Smooth, large shapes live near the centre of the spectrum; fine detail and sharp edges live far out. Because the rewriting is exact and reversible, you can edit the spectrum and turn it back into a picture.

Choose a picture (stripes, grid, circle, checkerboard, text, a photo-like noise pattern, or your own) and see its magnitude (on a log scale, so faint detail shows) and its phase (a colour wheel). Then paint on the spectrum: low-pass blurs, high-pass keeps edges, a band keeps one scale of detail, and a notch removes stripes, with the rebuilt picture updating live. A second card swaps the magnitude of one picture with the phase of another, a third shows how stripes too fine for a smaller picture fold back as false ones (moiré), and a fourth runs the JPEG idea on 8×8 blocks with a quality slider. To see the one-dimensional version first, open [[fourier-visualiser]]; to undo a blur, see [[image-deconvolution]]; to change the size of a picture before you analyse it, use [[image-resizer]].

## How to use it

1. Pick a picture or open your own. It is converted to grey, cropped to a square and resized to 128, 256 or 512 pixels. It never leaves your device.
2. Read the spectrum: the centre is the average brightness. Tap it to read the frequency under your finger.
3. Paint on the spectrum with the brush (Remove or Restore), or press Low-pass, High-pass, Band or "Remove stripes automatically". The rebuilt picture on the right changes as you go.
4. Open "Move, turn or zoom the picture" to see how the spectrum responds.
5. Scroll down for the phase swap, the aliasing demo and the JPEG blocks.

## What each setting does

- **Radius**: the cut-off for low-pass and high-pass, in pixels from the centre (counted on a 256-pixel picture). **Outer radius** is the edge of the band. **Soft edge** fades the cut over that many pixels either side; 0 is a brick wall.
- **Brush**: Remove sets a disc of the spectrum to zero, Restore puts it back. Each stroke also acts on the mirror spot, because a real picture's spectrum mirrors through the centre.
- **Turn, Zoom, Slide**: sliding wraps round the edges and changes only the phase; turning turns the spectrum by the same angle; zooming in shrinks the spectrum.
- **Fade the edges (Hann window)**: the transform treats the picture as a tile that repeats. The seam makes a bright cross; fading to grey at the edges removes it.
- **Quality** (JPEG): scales the standard table; low quality divides high frequencies by large numbers so they round to zero.

## Worked example

Pick "Remove stripes with a notch". The picture is a noisy photo-like pattern with 24 stripes across, amplitude about 28 grey levels. In the spectrum those stripes are two bright spots at 24 cycles left and right of the centre. The automatic notch paints out exactly those two spots, and in the rebuilt picture the 24-cycle stripe amplitude falls from 28 to below 0.1, while 99.9% of the spectrum is untouched.

Then try "Broken: moiré from shrinking". A picture with 100 stripes across 256 pixels, kept at every 2nd pixel, has only 128 pixels left and can hold at most 64 cycles. The 100 cycles fold back to 128 − 100 = 28 false cycles. Keeping every 8th pixel gives 100 mod 32 = 4. Cutting the fine detail in the spectrum first leaves a flat grey picture, which is the honest answer.

## When it breaks

- **Ringing (Gibbs)**: a brick-wall low-pass turns a clean edge into ripples that overshoot by about 9% of the jump, however wide the pass band. A soft edge trades some sharpness for far less ringing.
- **The bright cross** is not in the scene: it comes from the seam where the picture's left edge would meet its right edge.
- **Aliasing** (moiré) when shrinking without filtering, as above.
- **JPEG at low quality** shows 8×8 tiles, because every block is coded separately.
- Only square, grey pictures, and no colour channels; the cut-offs are discs, not the shapes a camera sensor would use.

## FAQs

**Why is the spectrum so bright in the middle?** The average brightness is the largest single number, and most pictures are mostly smooth. The log scale lets the weaker detail show.

**Does phase matter?** More than magnitude for what a picture looks like: swap them and the result follows the phase. Magnitude says how much of each stripe, phase says where.

**Is my photo uploaded?** No. It is read in the page, nothing is sent anywhere, and the tool works offline. Ads are off on this page.
