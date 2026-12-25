---
title: "How wide should a picture mat border be?"
summary: "How to choose mat borders, why framers make the bottom a little wider, what overlap is, and how to work out the window for any print and frame size."
tools: [picture-frame-mat, hang-picture-mirror, aspect-ratio-calculator, ratio-calculator]
updated: 2026-12-08
sources:
  - "Standard arithmetic only. The 1/4 in (6 mm) overlap and a slightly wider bottom border are common framing practice, not a standard; no outside rates or rules."
---

A mat is the card that sits between a picture and its frame. A good one makes the picture look calm and well placed; a badly cut one looks off even when no one can say why. This guide explains how mat borders are decided. To fit a print to another shape use the [[aspect-ratio-calculator]] or the [[ratio-calculator]], and once it is framed, the [[hang-picture-mirror]] tool helps you place it on the wall.

## What it is

Think of the mat as a rectangle of board with a window cut in it. You know the frame size (the glass and mat board size) and the print size. Two things set the window:

- **Overlap**: the mat covers a little of every print edge so the print cannot fall through. A common amount is 1/4 inch (6 mm).
- **Window** = print size - 2 × overlap, for width and height.

What is left of the frame is the border. Sides = (frame width - window width) ÷ 2. For the vertical space, top + bottom = frame height - window height. With an **even** mat each is half. In a **bottom-weighted** mat the bottom is a bit wider, because the eye reads a picture as sitting lower than it is if the borders are equal.

Why bother with a mat at all? It keeps the print off the glass, where damp can make it stick, and the extra space gives the eye a rest between a busy picture and a busy frame. Wider mats make a small picture feel important; narrow ones suit large, bold work. Many framers use a border of at least one and a half to two inches on small prints, but the size is a matter of taste, so treat any number you read, including these, as a starting point. Double mats (a thin second colour showing inside the first) follow the same sums, one window inside the other.

## How to use it

1. Measure the frame's glass, or pick a standard frame size.
2. Measure the print, not the picture inside it.
3. Choose an overlap, usually 1/4 inch.
4. Choose even or bottom-weighted and, if weighted, how much wider the bottom is.
5. Mark the window on the back of the mat board: a border from each edge, then cut with a mat cutter.
6. Tape the print to the back with the same overlap hidden on every side.

## A worked example

An 8 × 10 inch print in an 11 × 14 inch frame with 1/4 inch overlap. Window = 7.5 × 9.5 inches. Sides = (11 - 7.5) ÷ 2 = 1.75 inches. Top + bottom = 14 - 9.5 = 4.5 inches. Even: 2.25 inches each. Bottom-weighted by 10%: top = 4.5 ÷ 2.1 = 2.14 inches, bottom = 2.36 inches, a difference of only 0.2 inches.

## Checked with the tools

The chart is made by `mat()` in `src/lib/everyday/picture-frame-mat.ts`, the tool's own code, for 4:5 prints from 5 to 10 inches wide in an 11 × 14 inch frame, with 1/4 inch overlap and a bottom 10% wider than the top. At 8 inches wide the sides are 1.75, the top 2.14 and the bottom 2.36 inches. As the print grows, every border shrinks, and the top and bottom stay a constant 10% apart.

<!-- fig:borders -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="For an 8 x 10 in print the sides are 1.75 in, the top 2.143 in and the bottom 2.357 in." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Borders in an 11 x 14 in frame as the print grows (4:5 prints)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Borders in an 11 x 14 in frame as the print grows (4:5 prints)</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">5"</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">6"</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">7"</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">8"</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">9"</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10"</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Print width (inches)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Border (inches)</text><path d="M58 124.2L106.8 134.8L155.6 145.4L204.4 156L253.2 166.6L302 177.2L350.8 187.8L399.6 198.4L448.4 209L497.2 219.6L546 230.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 95.4L106.8 108L155.6 120.7L204.4 133.3L253.2 145.9L302 158.5L350.8 171.1L399.6 183.8L448.4 196.4L497.2 209L546 221.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 78.8L106.8 92.7L155.6 106.5L204.4 120.4L253.2 134.3L302 148.2L350.8 162.1L399.6 175.9L448.4 189.8L497.2 203.7L546 217.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Sides</text><line x1="120" x2="132" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="136" y="40" style="fill:var(--muted)">Top</text><line x1="167.6" x2="179.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="183.6" y="40" style="fill:var(--muted)">Bottom (10% wider)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From mat() in the picture frame mat code, with 1/4 in overlap and the bottom 10% wider than the top. The bottom is always a little above the top, and all borders shrink as the print fills the frame.</figcaption></figure>
<!-- /fig:borders -->

## Where it is used

- **Photos and prints** at home, in standard sizes such as 8 × 10 or 11 × 14.
- **Art fairs and galleries**, where mats make small works look larger.
- **Certificates and diplomas**, where wide borders feel formal.
- **Children's art and school work**, framed to keep.
- **Cutting your own mats**, where the marks save wasted board.

## Common mistakes

- **Measuring the frame's outside.** Use the glass size.
- **Forgetting overlap.** Without it the window is the print's size and the print falls through.
- **Making borders too thin.** Borders narrower than about 1.5 inches in a large frame look cramped.
- **Equal borders when the frame will hang high.** Add a little to the bottom.
- **Mixing units.** Keep everything in inches or in centimetres.

## Questions people ask

**How big should the border be?** Bigger prints can take wider borders, but there is no rule: try the sums and pick what looks balanced.

**Is bottom-weighting required?** No. It is a framing habit; choose even if you prefer it.

**Can the print be smaller than the window?** No. The window must be smaller than the print so the mat can hold it.
