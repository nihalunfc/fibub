---
title: "How should gloves fit? Sizes 6 to 11 and the hand measurements behind them"
seoTitle: "How gloves should fit: sizes, hand width and length"
summary: "Why glove sizes run 6 to 11, what the two hand measurements mean, how to choose between sizes, and how work, ski and golf gloves should fit."
tools: [glove-size, ring-size, clothing-size-converter, helmet-size]
updated: 2026-12-08
sources:
  - "Hand sizes 6 to 11 with hand circumference and length: the scale in EN 420 / ISO 21420. Values are from memory of that standard, not re-opened on 2026-12-08; makers differ, so check the maker's own chart and the official source."
  - "Work, ski and golf notes: common maker fitting advice, not a standard."
---

A glove that does not fit is worse than no glove: tight ones numb the fingers and loose ones slip, snag and fold at the tips. This guide explains how glove sizes are built so you can read any chart. For a quick answer use the [[glove-size]] tool, for your finger size there is the [[ring-size]] tool, and the [[clothing-size-converter]] helps with the rest of the wardrobe.

## What it is

Glove sizes come from two hand measurements. The first, and the most important, is the **width**: the distance round the palm at the knuckles with the thumb left out. The second is the **length**, from the crease at the wrist to the tip of the middle finger.

The common numeric scale (6 to 11, used for many work and safety gloves) matches the width in inches almost exactly. A hand that measures 8 inches round is a size 8, and 9 inches is a size 9. That is why the scale is easy to remember. In letters, 6 is XS, 7 is S, 8 is M, 9 is L, 10 is XL and 11 is XXL. In centimetres the nominal widths are about 15.2, 17.8, 20.3, 22.9, 25.4 and 27.9 cm, and the nominal lengths are about 16.0, 17.1, 18.2, 19.2, 20.4 and 21.5 cm.

Why measure length at all? Two hands can have the same width and different finger length. If the length points to a bigger size than the width, the larger glove is the safer choice, because fingertips that press on the end of the glove soon feel cold or tired.

Between sizes you choose by the job. Snug suits grip and feel: golf, driving, light work. A little room suits warmth, since trapped air is what keeps a hand warm.

## How to use it

1. Use your larger hand, usually the one you write with.
2. Wrap a soft tape (or a strip of paper you then mark) round the knuckles, thumb out, flat against the skin but not tight.
3. Measure from the wrist crease to the tip of the middle finger for the length.
4. Type both numbers in the tool and pick what the gloves are for.
5. Compare with the maker's chart, and try the glove on if you can.

## A worked example

A hand measures 8.6 inches round and 7.5 inches long. The width in millimetres is 8.6 x 25.4 = 218 mm. The nearest nominal widths are 203 mm (size 8, 15 mm away) and 229 mm (size 9, 11 mm away), so the width says 9. The length is 190.5 mm, and the nearest nominal length is 192 mm (size 9). Both agree on size 9 (L). Because the width is between the sizes, the tool notes that the larger glove gives a looser fit and the smaller a snug one.

## Checked with the tools

The chart was made with `gloveSize()` in `src/lib/everyday/glove-size.ts`, the same function the page uses. It returned size 9 for the example above and size 8 for 203 mm. The chart steps through hand widths from 5.5 to 11.5 inches. One line is the size from the width alone and the other adds a long hand (215 mm, the size 11 length): the second line jumps up wherever the length points to a bigger size.

<!-- fig:steps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Size follows hand width in inches (8.0 in is size 8), and a long hand raises the size up to 11 in the second line." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Glove size from hand width, with and without a long hand</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Glove size from hand width, with and without a long hand</text><line x1="58" x2="546" y1="240.3" y2="240.3" style="stroke:var(--line)"/><text x="52" y="244.3" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="176.9" y2="176.9" style="stroke:var(--line)"/><text x="52" y="180.9" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">12</text><line x1="98.7" x2="98.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="98.7" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="261.3" x2="261.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="261.3" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="342.7" x2="342.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="342.7" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="505.3" x2="505.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="505.3" y="289" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Round the hand at the knuckles (in)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Glove size</text><path d="M58 240.3L62.1 240.3L66.1 240.3L70.2 240.3L74.3 240.3L78.3 240.3L82.4 240.3L86.5 240.3L90.5 240.3L94.6 240.3L98.7 240.3L102.7 240.3L106.8 240.3L110.9 240.3L114.9 240.3L119 240.3L123.1 240.3L127.1 240.3L131.2 240.3L135.3 240.3L139.3 208.6L143.4 208.6L147.5 208.6L151.5 208.6L155.6 208.6L159.7 208.6L163.7 208.6L167.8 208.6L171.9 208.6L175.9 208.6L180 208.6L184.1 208.6L188.1 208.6L192.2 208.6L196.3 208.6L200.3 208.6L204.4 208.6L208.5 208.6L212.5 208.6L216.6 208.6L220.7 176.9L224.7 176.9L228.8 176.9L232.9 176.9L236.9 176.9L241 176.9L245.1 176.9L249.1 176.9L253.2 176.9L257.3 176.9L261.3 176.9L265.4 176.9L269.5 176.9L273.5 176.9L277.6 176.9L281.7 176.9L285.7 176.9L289.8 176.9L293.9 176.9L297.9 176.9L302 176.9L306.1 145.1L310.1 145.1L314.2 145.1L318.3 145.1L322.3 145.1L326.4 145.1L330.5 145.1L334.5 145.1L338.6 145.1L342.7 145.1L346.7 145.1L350.8 145.1L354.9 145.1L358.9 145.1L363 145.1L367.1 145.1L371.1 145.1L375.2 145.1L379.3 145.1L383.3 145.1L387.4 113.4L391.5 113.4L395.5 113.4L399.6 113.4L403.7 113.4L407.7 113.4L411.8 113.4L415.9 113.4L419.9 113.4L424 113.4L428.1 113.4L432.1 113.4L436.2 113.4L440.3 113.4L444.3 113.4L448.4 113.4L452.5 113.4L456.5 113.4L460.6 113.4L464.7 81.7L468.7 81.7L472.8 81.7L476.9 81.7L480.9 81.7L485 81.7L489.1 81.7L493.1 81.7L497.2 81.7L501.3 81.7L505.3 81.7L509.4 81.7L513.5 81.7L517.5 81.7L521.6 81.7L525.7 81.7L529.7 81.7L533.8 81.7L537.9 81.7L541.9 81.7L546 81.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 81.7L62.1 81.7L66.1 81.7L70.2 81.7L74.3 81.7L78.3 81.7L82.4 81.7L86.5 81.7L90.5 81.7L94.6 81.7L98.7 81.7L102.7 81.7L106.8 81.7L110.9 81.7L114.9 81.7L119 81.7L123.1 81.7L127.1 81.7L131.2 81.7L135.3 81.7L139.3 81.7L143.4 81.7L147.5 81.7L151.5 81.7L155.6 81.7L159.7 81.7L163.7 81.7L167.8 81.7L171.9 81.7L175.9 81.7L180 81.7L184.1 81.7L188.1 81.7L192.2 81.7L196.3 81.7L200.3 81.7L204.4 81.7L208.5 81.7L212.5 81.7L216.6 81.7L220.7 81.7L224.7 81.7L228.8 81.7L232.9 81.7L236.9 81.7L241 81.7L245.1 81.7L249.1 81.7L253.2 81.7L257.3 81.7L261.3 81.7L265.4 81.7L269.5 81.7L273.5 81.7L277.6 81.7L281.7 81.7L285.7 81.7L289.8 81.7L293.9 81.7L297.9 81.7L302 81.7L306.1 81.7L310.1 81.7L314.2 81.7L318.3 81.7L322.3 81.7L326.4 81.7L330.5 81.7L334.5 81.7L338.6 81.7L342.7 81.7L346.7 81.7L350.8 81.7L354.9 81.7L358.9 81.7L363 81.7L367.1 81.7L371.1 81.7L375.2 81.7L379.3 81.7L383.3 81.7L387.4 81.7L391.5 81.7L395.5 81.7L399.6 81.7L403.7 81.7L407.7 81.7L411.8 81.7L415.9 81.7L419.9 81.7L424 81.7L428.1 81.7L432.1 81.7L436.2 81.7L440.3 81.7L444.3 81.7L448.4 81.7L452.5 81.7L456.5 81.7L460.6 81.7L464.7 81.7L468.7 81.7L472.8 81.7L476.9 81.7L480.9 81.7L485 81.7L489.1 81.7L493.1 81.7L497.2 81.7L501.3 81.7L505.3 81.7L509.4 81.7L513.5 81.7L517.5 81.7L521.6 81.7L525.7 81.7L529.7 81.7L533.8 81.7L537.9 81.7L541.9 81.7L546 81.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Width alone</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">Width with a 215 mm (size 11) hand length</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From gloveSize() in the glove size tool's code. The size steps up every inch of hand width; the second line shows a hand with long fingers, where the length decides the size until the width catches up.</figcaption></figure>
<!-- /fig:steps -->

## Where it is used

- **Work and safety gloves**, where the numeric scale is standard and snug fit gives better grip and fewer snagged fingertips.
- **Ski and snow gloves**, where many people go up a size to fit a liner.
- **Golf**, where leather gloves are worn close as a second skin.
- **Cycling and gardening**, where fingertip seams cause blisters if the glove is short.
- **Gift buying**, where a measured size is better than a guess.

## Common mistakes

- **Including the thumb in the width.** Measure the palm only, thumb left out.
- **Pulling the tape tight.** It should lie flat with no squeezing, or you will pick a size too small.
- **Using one brand's size everywhere.** Makers differ by half a size, so check each chart.
- **Ignoring the length.** Long fingers push the tips of a glove that fits across the palm.
- **Wearing thin liners when you tested.** Try ski gloves with the liner you will use.

## Questions people ask

**Do men and women need different gloves?** Women's gloves are usually cut narrower with shorter fingers. Use the measurements, not the label.

**Do leather gloves stretch?** A little with wear, which is why golf gloves are bought tight.

**How do I size a child's glove?** Measure the same way and use the maker's age-based chart; children's hands grow quickly, so allow a little room.
