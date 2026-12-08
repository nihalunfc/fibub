---
name: Colour palette generator
num: 3700
shelf: everyday
code: T1570
section: web-colours
title: "Colour palette generator: make a colour palette online"
summary: "Make a set of five matching colours in one press. Lock the ones you like, check text contrast, and copy CSS variables, Tailwind JSON or a HEX list. Nothing is uploaded."
status: live
ads: false
order: 3700
icon: sliders
works: offline
updated: 2026-12-08
related: [colour-converter, contrast-checker, css-generator]
sources:
  - "OKLCH and OKLab colour space: Bjorn Ottosson, A perceptual color space for image processing (2020), checked 2026-12-07. Contrast ratio and relative luminance: W3C Web Content Accessibility Guidelines 2.2, success criterion 1.4.3 (checked 2026-12-07). The palette rules are fibub's own and are a starting point, not a design law."
flow:
  - { icon: sliders, label: "Pick rule" }
  - { icon: play, label: "Generate" }
  - { icon: copy, label: "Export" }
---

## What it does

This tool makes a set of five colours that look good together. Press the space bar (or the Generate button) and you get a new palette. Each swatch shows its HEX code and how readable white or black text is on it, using the WCAG contrast ratio. Colours are built in OKLCH, a colour space where equal steps look equally different to the eye, so the results feel even rather than muddy.

Lock the swatches you like and keep generating; the others change while the locked ones stay. You can also type a HEX code or use the colour picker to change a swatch by hand. When you are happy, copy CSS variables, a Tailwind-style JSON block or a plain HEX list, save a PNG strip, or copy a link that holds just the colours. To convert a colour into other formats use [[colour-converter]], to test a pair in detail use [[contrast-checker]], and to turn colours into gradients and shadows use [[css-generator]].

## How to use it

1. Pick a rule from the list, or leave it on Random.
2. Press the space bar or Generate until something catches your eye.
3. Lock the swatches you want to keep. The rule then builds new colours around the first locked one.
4. Edit any swatch by typing a HEX code or using its colour picker.
5. Check the contrast lines under each swatch, then export.

## What each setting does

- **Random, pleasing**: spreads hues by the golden angle with similar softness, so the five colours differ but belong together.
- **Analogous**: neighbouring hues, about 28 degrees apart. Calm and safe.
- **Complementary**: colours on opposite sides of the colour wheel. Strong contrast.
- **Triadic**: three hues spaced a third of the wheel apart, with small variations.
- **Monochrome**: one hue from dark to light.
- **Pastel**: light, soft colours with low chroma.
- **Earthy**: browns, olives, ochres and muted greens.
- **Lock**: keeps a swatch when you generate again.
- **Contrast lines**: ratio of white text and black text on the swatch with the WCAG level: AA needs 4.5, AAA needs 7, and 3 is enough for large text only.
- **Share link**: the colours are written after the # in the address, for example `#264653-2a9d8f-e9c46a`. Nothing is sent to a server.

## Worked example

Take the palette #264653, #2a9d8f, #e9c46a, #f4a261, #e76f51. White text on the dark blue-green #264653 has a ratio of 10.08:1, which passes AAA. On the yellow #e9c46a white is only 1.67:1, so black (12.57:1) is the right choice. Exported as CSS variables the first line is `--color-1: #264653;`. The Tailwind JSON puts the lightest colour (#e9c46a) at 100 and the darkest at 900.

## FAQs

**Why do some colours look a little less bright than I expected?** Very bright colours do not exist in every lightness. If a colour is outside what a screen can show, the tool lowers its chroma until it fits, rather than giving a wrong colour.

**Can I get the same palette again?** Yes. Copy the share link, or read the HEX codes from the address bar. Opening a link with colours in it shows that palette.

**Does it follow accessibility rules?** It shows the WCAG contrast of white and black text on each colour. Real designs also need the right pairs for body text, buttons and borders, so check the official source for what your project must meet.

**Are my colours stored anywhere?** No. They exist only on this page and in the address if you share it.
