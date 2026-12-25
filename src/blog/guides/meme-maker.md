---
title: "Why meme text has a black outline, and how the words are fitted to the picture"
seoTitle: "Why meme text has an outline, and how it is fitted"
summary: "Why white letters with a dark outline read on any photo, how meme text is wrapped and shrunk to fit, how tall a caption bar is, and how to use pictures fairly."
tools: [meme-maker, image-resizer, photo-watermark, image-splitter]
updated: 2026-12-06
sources:
  - "Text is drawn with your device's own bold fonts (Impact where it exists, otherwise Arial Black or Arial). fibub includes no meme templates, because most well-known meme pictures are copyrighted. Use your own photos or pictures you have the right to use."
---

Text on a photo is a small design problem: the words must be readable over a busy background, big enough to read on a phone, and never run off the edge. This article explains how the fibub meme maker solves it: the outline trick, how long text is wrapped and shrunk, and how a caption bar is sized. To make the finished file smaller before you send it, use the [[image-resizer]]; to put your name across a photo, add a [[photo-watermark]]; and to cut one tall picture into squares, try the [[image-splitter]].

## What it is

There are two common layouts.

**Text on the picture.** Bold white capital letters with a black outline sit at the top and the bottom. The outline is what makes it work. White letters alone vanish over a bright sky, black ones over a shadow. A white letter with a dark edge has strong contrast against both, so it reads wherever it lands. The outline thickness is a share of the letter height: at the default 12 %, a letter 96 pixels tall gets an outline about 11.5 pixels wide.

**Caption bar.** Plain text sits on a white bar added above the picture, so the photo itself is not covered. The saved picture grows taller by the height of the bar.

Fitting the words takes three numbers:

- **Letter height** starts as a share of the picture's width (the Text size setting, 9 % by default, anything from 3 % to 30 %).
- **Text width** is the picture's width minus a margin of 3 % on each side. Words are placed one by one; when the next word would cross the margin, a new line starts. A single word too long for one line is split.
- **Height limit.** Top text and bottom text may each fill up to 34 % of the picture's height, with each line taking 1.1 times the letter height. A caption bar may grow to 60 % of the picture's height. If the lines do not fit, the letters shrink one pixel at a time and the words are wrapped again, down to a smallest size of 8 pixels.

Very large photos are scaled to 2,400 pixels on the longer side.

## How to use it

1. Press **Choose your own picture** and pick a photo from your device. Nothing is uploaded.
2. Choose a **Style**: text on the picture (top and bottom) or a caption bar above it.
3. Type the **Top text** and **Bottom text**, or the **Caption**. Press Enter for a line break where you want one.
4. Set the **Text size**, **Text colour**, **Outline colour** and **Outline thickness**, or the **Bar colour** for a caption. Untick **Capital letters** for normal case.
5. Check the preview and the saved size printed under it.
6. Pick PNG or JPG under **Save as** and press **Download**.

## A worked example

A photo 1,200 pixels wide and 900 tall, with the text size set to 8 %:

- Letters start **96 px** tall (8 % of 1,200). The margin is 36 px on each side, so each line may be **1,128 px** wide.
- Top text may use up to **306 px** of height (34 % of 900). Two lines need 2 × 96 × 1.1 = 211.2 px, which fits. Three lines would need 316.8 px, too much, so the letters shrink to **92 px**: 3 × 92 × 1.1 = 303.6 px fits, while 93 px would need 306.9 px.
- In caption-bar style, a one-line caption makes a bar 96 × 1.2 + 36 × 1.4 = 165.6, rounded to **166 px**, so the saved picture is **1,200 × 1,066 px**. Two lines make a 281 px bar, three lines 396 px.
- A 4,000 × 3,000 phone photo is first scaled to **2,400 × 1,800 px**.

How many words fit on one line depends on the font your device has, so the same text can wrap a little differently on a phone and a laptop.

## Checked with the tools

The letter sizes above come from `fitText()` in `src/lib/image/frame.ts`, the function the page calls, run in Node with the page's own limits. The bar height formula is copied from `render()` in `src/tools/meme-maker/Tool.astro`, as is the 34 % and 60 % height limits. Each line holds one short word, so only the number of lines matters. Top or bottom text keeps full-size letters for one or two lines and then shrinks quickly; a caption bar has more room and keeps 96 px letters up to four lines.

<!-- fig:lines -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Top or bottom text keeps 96 px letters for 1 or 2 lines, then shrinks (92 px at 3 lines, 46 px at 6). The caption bar keeps 96 px up to 4 lines." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Letter height on a 1200 x 900 photo, text size 8 %</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Letter height on a 1200 x 900 photo, text size 8 %</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.6" y2="195.6" style="stroke:var(--line)"/><text x="52" y="199.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="159.2" y2="159.2" style="stroke:var(--line)"/><text x="52" y="163.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="122.8" y2="122.8" style="stroke:var(--line)"/><text x="52" y="126.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="86.4" y2="86.4" style="stroke:var(--line)"/><text x="52" y="90.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="127.7" x2="127.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="127.7" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="197.4" x2="197.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="197.4" y="249" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="267.1" x2="267.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="267.1" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="336.9" x2="336.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="336.9" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="406.6" x2="406.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="406.6" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="476.3" x2="476.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="476.3" y="249" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Lines of text</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Letter height (px)</text><path d="M58 57.3L127.7 57.3L197.4 64.6L267.1 106.4L336.9 131.9L406.6 148.3L476.3 161L546 170.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 57.3L127.7 57.3L197.4 57.3L267.1 57.3L336.9 62.7L406.6 90L476.3 110.1L546 126.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Top or bottom text</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="229.6" y="40" style="fill:var(--muted)">Caption bar</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Letter height the tool chooses as text grows, from fitText() with the page's own limits: top or bottom text may fill 34 % of the picture height, a caption bar 60 %.</figcaption></figure>
<!-- /fig:lines -->

## Where it is used

- **Classrooms.** A captioned picture is a quick quiz prompt or a talking point at the start of a lesson.
- **Workplace chats.** Teams share captioned screenshots to announce a fix or a release.
- **Social posts for small businesses.** A caption bar keeps a product photo clear while adding a line of text.

## Common mistakes

- **Too many words.** Past two lines, top text shrinks fast. Cut words rather than letting the letters get small.
- **Removing the outline on a busy photo.** Set the outline to 0 only on a plain, dark or light background.
- **Using a picture you do not own.** Famous meme pictures, film stills and other people's photos usually belong to someone. Use your own, or one you have permission for.

## Questions people ask

**Why are classic memes in capital letters?** Capitals are all the same height and have simple shapes, so they read well at a glance and the outline sits evenly around them.

**Why does my picture come out bigger with a caption?** The bar is added above the photo rather than covering it, so the height grows by the bar.

**Can someone see the photo I used?** No. Your own browser opens and draws it; nothing is sent anywhere.
