---
name: JPEG compression
num: 4396
shelf: science
code: T2096
section: computer-science
title: "JPEG compression: see the 8x8 blocks, DCT and quantisation that shrink a photo (free)"
summary: "See how JPEG shrinks a picture: 8 by 8 blocks, the 64 DCT patterns, the quality-scaled quantisation table, zigzag runs of zeros, colour subsampling, size against quality, and why low quality shows blocks and ringing."
seoTitle: "How JPEG compression works: DCT and quantisation demo"
status: live
ads: false
order: 4396
icon: image
works: offline
updated: 2026-12-08
related: [image-fourier, dithering, entropy-calculator, huffman-coding, fourier-visualiser, raster-graphics]
sources:
  - "G. Wallace, The JPEG still picture compression standard, Communications of the ACM 34(4), 1991; ITU-T T.81 / ISO 10918-1 (the standard luminance and chrominance tables of Annex K)."
  - "Quality scaling: the Independent JPEG Group library (libjpeg), the quality slider used by most encoders. Colour conversion: the JFIF file format (BT.601 YCbCr)."
  - "The 8 by 8 worked block (DC value -415.4 before quantising, -26 after) is the standard textbook example, reproduced in the checks. Test pictures are drawn on the page; an image you open never leaves your device."
  - "Sizes are an entropy estimate of the coded coefficients (each symbol costs its own information, as an ideal Huffman code would), without headers or restart markers, so a real file differs a little."
flow:
  - { icon: image, label: "Pick picture" }
  - { icon: sliders, label: "Set quality" }
  - { icon: search, label: "Inspect" }
  - { icon: check, label: "Compare" }
---

## What it does

A JPEG file is a photo with the parts your eye barely notices thrown away. This tool lets you watch each step. The picture is cut into 8 by 8 blocks. Each block is rewritten as 64 numbers, one for each of 64 wave patterns (the discrete cosine transform, DCT): the first is the block's average brightness, the rest are finer and finer stripes and checks. Then each number is divided by an entry of the **quantisation table** and rounded. Fine detail gets big divisors and usually becomes zero. The numbers are read in a zigzag from the top-left so the zeros bunch into one long run at the end, which is cheap to store. The **quality** slider scales the table (the Independent JPEG Group formula that most encoders use). Colour is first changed to brightness (Y) plus two colour-difference channels (Cb, Cr), and the colour channels can be stored at half width and height (4:2:0), because eyes are much less sharp for colour than for brightness.

Pick a drawn picture or open your own (it stays on your device). Drag the split bar between original and JPEG, switch to the difference or to the Y, Cb and Cr channels, and tap any square to see its 64 numbers, the quantiser, what is kept and the zigzag. For the transform behind it, see [[image-fourier]]; for how the numbers are then packed, see [[huffman-coding]] and [[entropy-calculator]]; for another way of cutting pictures down, see [[dithering]].

## How to use it

1. Choose a picture and move the quality slider. The size, the ratio to raw 24-bit pixels, the PSNR (higher means closer to the original) and the share of coefficients kept update at once.
2. Tap the picture to select a block, then look under "Inside one block": the original and decoded pixels, the 64 patterns (ringed ones are the ones still in use) and a table you can switch between DCT values, the quantiser, the kept numbers and the zigzag.
3. The size-against-quality chart shows the whole trade-off for this picture; the orange dot is where you are.
4. Press "Save 10 times" to see what repeated saving does.

## What each setting does

- **JPEG quality 1 to 100**: scales the quantisation table. Quality 50 is the standard table, 100 divides by 1 everywhere, 10 multiplies every divisor by 5.
- **4:2:0 colour subsampling**: stores Cb and Cr on a grid half as wide and half as tall. It removes about half of the data before any quantising.
- **Views**: Difference shows the error multiplied by 5. Y, Cb and Cr show the three channels as grey pictures.

## Worked example

The photo-like scene at quality 75: about 2.0 KB for 128 by 128 pixels, 1.0 bit per pixel, 23.8 times smaller than raw, PSNR 33.7 dB. At quality 10 it is 0.34 KB (140 times smaller) but PSNR falls to 27.5 dB and the blocks show. At 95 it is 4.8 KB, 37.1 dB. The sharp-text picture at the same quality 75 takes 4.2 KB (more than twice as much) and reaches only 29.8 dB. The textbook 8 by 8 block gives a DC value of -415.4 before quantising and -26 after dividing by 16, which the checks reproduce. Saving the photo at quality 50 ten times with the blocks lined up stays at 32.08 dB; shifting it a few pixels before each save drops it to 28.6 dB.

## What it cannot do

It follows baseline JPEG's main steps but is not a file encoder: no files are written, the sizes are estimates and progressive, arithmetic-coded and lossless JPEG are not covered. Opened images are shrunk to at most 160 pixels on the long side. Chroma is upsampled by repeating samples, simpler than many decoders.

## FAQs

**Why does low quality show squares?** Each block is coded alone. When most coefficients are dropped, two neighbouring blocks end up with different averages and the edge between them becomes visible.

**What is the ringing around sharp edges?** A hard edge needs many high-frequency patterns. With those quantised away, the rest overshoot and ripple (the Gibbs effect). Try the edge example in difference view.

**Why is JPEG bad for text and logos?** They are all edges with large flat areas, which JPEG handles worse than smooth photos; PNG or GIF store them exactly and often smaller.

**Why does saving again hurt?** Each save quantises again. If the blocks line up, the numbers land on the same values and little changes; if you crop or resize first, new blocks are quantised and the errors add up.
