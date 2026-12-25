---
name: Carousel maker
num: 4655
shelf: everyday
code: T2355
section: creator-images
title: "Carousel maker: make swipe slides for Instagram and LinkedIn"
summary: "Turn a list of points into matching slides, or cut one wide picture into seamless swipe slides. Download a ZIP of PNGs or a PDF for LinkedIn. Free, no sign-up, nothing uploaded."
status: live
ads: false
order: 4655
icon: image
works: offline
updated: 2026-12-19
related: [post-designer, image-splitter, image-resizer, collage-maker, feed-grid-planner]
sources:
  - "Slide sizes 1080 x 1350 (4:5), 1080 x 1080 and 1080 x 1920 are the sizes commonly published for Instagram; LinkedIn document posts are uploaded as a PDF. The 20-slide warning follows Instagram's carousel limit as widely reported. fibub could not open the official help pages while building this page, so none of these limits is confirmed against an official page today: check the official source (Instagram and LinkedIn help centres) before relying on them (checked 2026-12-19). PDF pages are 0.75 points per pixel (1080 px = 810 pt). PDFs are written with pdf-lib and ZIPs with fflate."
flow:
  - { icon: pencil, label: "Add text" }
  - { icon: sliders, label: "Pick a look" }
  - { icon: eye, label: "Preview" }
  - { icon: zip, label: "ZIP or PDF" }
---

## What it does

A carousel is a post people swipe through, and it is one of the best ways to teach something on Instagram or LinkedIn. This tool makes one in two ways. **Text slides** turns a simple list into matching slides with a cover, a title and short text on each, an arrow to swipe, your handle and slide numbers. **Split a wide picture** cuts one long design or panorama into equal slides with no gap, so the picture runs on as people swipe.

You get a ZIP of PNG slides for Instagram, or one PDF where each page is a slide, which is how LinkedIn takes a document post. Nothing is uploaded and there is no watermark. For a fully custom slide, design it in the [[post-designer]], then split a larger image with the [[image-splitter]] or shrink files with the [[image-resizer]].

## How to use it

1. For text slides, type one slide per line as `Title | text`, or separate slides with a blank line. The first slide is the cover.
2. Choose a **Look**, **Font**, accent colour, your handle and whether to show numbers.
3. Choose the **Slide size**: 4:5 portrait (1080 × 1350) is the tallest normal Instagram size.
4. Swipe through the preview strip, then press **Download PNG slides (ZIP)** or **Download PDF**.
5. For a panorama, switch to **Split a wide picture**, choose the image, and adjust **Number of slides**.

## What each setting does

- **Number of slides**: the picture is scaled to the slide height and cut into this many equal pieces. If it is not the exact shape, the sides (or the top and bottom) are trimmed evenly; the page tells you when it fits exactly.
- **Look** and **Accent colour**: background, text colour and the colour of the cover bar and arrow.
- **Slide numbers**: show 1 / 5 in a corner.

## Worked example

A picture 3,240 × 1,350 pixels is exactly three 4:5 slides side by side (3 × 1,080 = 3,240, height 1,350). Cut into 3, the slides start at x = 0, 1,080 and 2,160, so they join perfectly. A 4,000-pixel-wide picture of the same height is trimmed 380 pixels at each side first. Saved as a PDF, each slide becomes an 810 × 1012.5 point page (the page's own checks confirm both).

## FAQs

**How many slides can I have?** The page warns above 20 because that is the number Instagram is reported to allow. Check the official source for the current limit.

**Which format for LinkedIn?** Use the PDF. For Instagram use the ZIP and upload the PNGs in order.

**Can I edit one slide after?** Change the text and download again. For one-off edits, open a slide in the post designer.

**Are my pictures uploaded?** No. Everything happens in your browser.
