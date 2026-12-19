---
name: Retro effects
num: 4660
shelf: everyday
code: T2360
section: images-icons
title: "Retro photo effects: duotone, halftone, VHS, glitch and grain, free"
summary: "Give photos a duotone, newspaper halftone, risograph, film grain, VHS, glitch, pixelate or vignette look. Live preview, your own colours, no watermark, nothing uploaded."
status: live
ads: false
order: 4660
icon: sliders
works: offline
updated: 2026-12-19
related: [photo-editor, photo-lut, image-to-ascii, photo-to-sketch]
sources:
  - "Effects are standard image-processing techniques written by fibub: luminance mapping (duotone), rotated-grid dot screens (halftone), multiplicative ink layers (risograph), seeded noise, row displacement and channel offsets. Luminance uses the Rec. 709 weights."
flow:
  - { icon: image, label: "Add photo" }
  - { icon: sliders, label: "Pick effect" }
  - { icon: eye, label: "Tune" }
  - { icon: download, label: "Download" }
---

## What it does

Retro effects gives a photo the look of print, tape and old film: a two-colour **duotone**, newspaper **halftone** dots, a two-ink **risograph** print, fine **film grain**, a worn **VHS** frame, a **glitch** with split colours, chunky **pixelate** and a dark-corner **vignette**. These are the effects creators reach for in paid editors and apps to make covers, posters and story frames stand out.

Every effect is worked out from the pixels in your browser. Random parts such as grain and glitch use a seed, so the preview, the download and the next day's version are identical until you press **Shuffle**. Nothing is uploaded and nothing is added to your picture. Colour the picture first with [[photo-lut]] or the [[photo-editor]], and see [[photo-to-sketch]] for line-drawing looks.

## How to use it

1. **Choose a photo** (or try the sample picture).
2. Tap an effect. The picture changes straight away.
3. Move the slider for how strong, how big or how worn the effect is.
4. For duotone, halftone and risograph, pick your two colours.
5. For grain, riso, VHS and glitch, **Shuffle** gives a different random pattern.
6. Hold **Hold to see the original** to compare, then **Download photo**.

## What each effect does

- **Duotone**: turns the picture into shades between two colours: dark parts take colour 1, light parts take colour 2.
- **Halftone**: draws dots on a 45 degree grid, bigger where the picture is darker, like a newspaper. Colour 1 is the ink and colour 2 the paper.
- **Risograph**: two layers of ink slightly out of line with each other, on warm paper. The slider sets how far they slip.
- **Film grain**: noise strongest in the mid tones, like fast film.
- **VHS tape**: colour bleed, wobbling rows, scan lines and noise. The slider is how worn the tape is.
- **Glitch**: red and blue shifted apart plus sideways slips of rows.
- **Pixelate**: replaces each square block with its average colour. Block size is in pixels of the preview and scales up when you save a bigger photo.
- **Vignette**: darkens towards the corners.

## Worked example

Take a plain grey ramp from black to white and apply **Duotone** with dark navy (#000080) and yellow (#ffff00) at 100%: the black end becomes navy (0, 0, 128), the middle becomes olive (about 128, 128, 64) and the white end becomes pure yellow (255, 255, 0). **Pixelate** at 8 pixels on a 32-pixel wide picture gives exactly 4 blocks across.

## FAQs

**Will the saved file look like the preview?** Yes. Sizes of dots and blocks scale with the picture, and random effects use the same seed. Fine detail is of course sharper in the big file.

**Why is the saved picture limited to 4000 pixels?** Effects like halftone and VHS are heavy, and larger pictures can run a phone out of memory. 4000 pixels on the long side is plenty for Instagram, TikTok covers and posters up to A4.

**Can I stack effects?** Yes: download the result and open it again with another effect.

**Is my photo sent anywhere?** No. It works offline once the page has loaded.
