---
name: Screenshot stitcher
num: 4662
shelf: everyday
code: T2362
section: images-icons
title: "Screenshot stitcher: join phone screenshots into one long image, free"
summary: "Join several scrolling phone screenshots into one tall picture. It finds the overlaps itself, keeps the bars once, and lets you nudge each join. Nothing is uploaded."
status: live
ads: false
order: 4662
icon: sliders
works: offline
updated: 2026-12-19
related: [screenshot-framer, image-markup, image-resizer, image-splitter]
sources:
  - "Row matching is fibub's own: each screenshot is reduced to a brightness signature per row and the overlap with the smallest difference is chosen. No outside rules or data are used."
flow:
  - { icon: image, label: "Add shots" }
  - { icon: search, label: "Find overlap" }
  - { icon: sliders, label: "Nudge" }
  - { icon: download, label: "Download" }
---

## What it does

A long web page, chat, receipt or settings list does not fit on one phone screen, so you scroll and take several screenshots. The screenshot stitcher joins them into one tall picture. It looks for the rows where each screenshot repeats the end of the one before, cuts the repeat out, and keeps the status bar and bottom bar only once. Paid apps and "scrolling screenshot" features do the same; here it works on any screenshots you already have, from any phone.

Matching is by pixel rows, done in your browser, and nothing is uploaded. When the match is not certain the tool tells you, and you can nudge the overlap yourself. Afterwards, frame the picture with the [[screenshot-framer]], mark it up in [[image-markup]], or shrink it in the [[image-resizer]].

## How to use it

1. Press **Choose screenshots** and pick them all. Pick them in order, top of the page first; reorder with the arrows if needed.
2. The tool finds the fixed bars at the top and bottom and the overlap at each join. The long picture is shown on the left; blue lines mark the joins.
3. If a join says **No clear overlap found**, nudge it with the − and + buttons, or type the number of rows.
4. Choose a format and press **Download the long picture**.

## What each setting does

- **Top bar rows / Bottom bar rows**: how many rows at the top and bottom are the same in every screenshot (clock and battery, header, tab bar). They are kept once. Set both to 0 for screenshots with no bars.
- **Overlap rows**: how much of the next screenshot repeats the end of the previous one. More rows removes more of the next screenshot.
- **Find them again**: runs the bar detection again after you reorder or remove screenshots.
- **Format**: PNG keeps text crisp, JPG is smaller for photo-heavy pages.

## Worked example

Three screenshots are each 130 rows tall. They share a 10-row top bar and an 8-row bottom bar, and each repeats 40 rows of the previous one. The first is kept down to the bottom bar (122 rows), the second adds 130 - 8 - 50 = 72 new rows, and the third adds 130 - 50 = 80 rows including its bottom bar: 274 rows in total, with the bars shown once. The sample button builds a similar page for you to try: three 640-row screenshots overlapping by 172 rows join into a 1400-row picture.

## FAQs

**Why could it not find an overlap?** Plain pages (all white) have nothing to match, and screenshots taken without any overlap cannot be matched. Take the next screenshot after scrolling less than a full screen.

**Do the screenshots need the same width?** They should come from the same phone. If widths differ, the picture is made as wide as the widest one.

**How tall can the result be?** About 32,000 pixels. Browsers cannot save much taller pictures; split a very long page into two.

**Are my screenshots uploaded?** No. Passwords, chats and bank pages stay on your device.
